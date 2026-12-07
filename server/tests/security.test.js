import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import app from '../src/app.js';
import { env } from '../src/config/env.js';
import { connectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';

const CSRF = ['X-Requested-With', 'CampusFixAI'];
const stamp = Date.now();
const password = 'Test12345';
const FAKE_ID = '000000000000000000000000';

let agentAdmin;

const cleanup = () => User.deleteMany({ email: /^hard\./ });

beforeAll(async () => {
  await connectDB();
  await User.init();
  await cleanup();
  const admin = await User.create({
    name: 'Hard Admin',
    email: `hard.${stamp}.admin@example.com`,
    passwordHash: await bcrypt.hash(password, 4),
    role: 'admin',
  });
  agentAdmin = request.agent(app).set(...CSRF);
  const res = await agentAdmin.post('/api/auth/login').send({ email: admin.email, password });
  expect(res.status).toBe(200);
});

afterAll(async () => {
  await cleanup();
  await mongoose.disconnect();
});

describe('test safety', () => {
  it('runs against the separate test database', () => {
    expect(mongoose.connection.name).toBe('campusfix_test');
  });
});

describe('headers and CORS', () => {
  it('sends security headers and hides the framework name', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.data.database).toBe('connected');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    
  });

  it('tells browsers and CDNs not to cache API responses', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('allows the real frontend origin with credentials', async () => {
    const res = await request(app).get('/api/health').set('Origin', env.CLIENT_URL);
    expect(res.headers['access-control-allow-origin']).toBe(env.CLIENT_URL);
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('never allows a foreign origin', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'http://evil.example');
    const allowed = res.headers['access-control-allow-origin'];
    expect(allowed).not.toBe('http://evil.example');
    expect(allowed).not.toBe('*');
  });
});

describe('malformed and hostile input', () => {
  it('rejects invalid JSON with 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set(...CSRF)
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('rejects an oversized body with 413', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set(...CSRF)
      .send({ email: 'a@b.co', password: 'x'.repeat(20000) });
    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('rejects a NoSQL-style login body', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set(...CSRF)
      .send({ email: { $gt: '' }, password: 'whatever1' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects a password that is too long for bcrypt in bytes', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set(...CSRF)
      .send({
        name: 'Emoji User',
        email: `hard.${stamp}.emoji@example.com`,
        password: '😀'.repeat(20) + 'a1',
      });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('answers an unknown route with the standard 404', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('password storage', () => {
  it('stores only a bcrypt hash', async () => {
    const email = `hard.${stamp}.hash@example.com`;
    const res = await request(app)
      .post('/api/auth/register')
      .set(...CSRF)
      .send({ name: 'Hash Check', email, password });
    expect(res.status).toBe(201);

    const stored = await User.findOne({ email }).select('+passwordHash');
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$12\$/);
    expect(stored.passwordHash).not.toContain(password);
  });
});

describe('admin routes reject unsafe parameters', () => {
  it.each(['page=0', 'page=abc', 'limit=-5', 'limit=51'])('rejects ?%s', async (query) => {
    const res = await agentAdmin.get(`/api/admin/complaints?${query}`);
    expect(res.status).toBe(400);
  });

  it('never fails with a server error on an operator-style query key', async () => {
    const res = await agentAdmin.get('/api/admin/complaints?status%5B%24ne%5D=Open');
    expect([200, 400]).toContain(res.status);
  });

  it('rejects a malformed complaint id', async () => {
    const res = await agentAdmin.patch('/api/admin/complaints/not-an-id/status').send({ status: 'Assigned' });
    expect(res.status).toBe(400);
  });

  it('rejects a malformed or object-shaped assignee id', async () => {
    const bad = await agentAdmin.patch(`/api/admin/complaints/${FAKE_ID}/assign`).send({ assigneeId: 'x' });
    expect(bad.status).toBe(400);
    const object = await agentAdmin
      .patch(`/api/admin/complaints/${FAKE_ID}/assign`)
      .send({ assigneeId: { $ne: null } });
    expect(object.status).toBe(400);
  });
});

// Keep this last: it switches the limiter on for one test
describe('rate limiting', () => {
  it('blocks repeated failed logins with 429', async () => {
    env.NODE_ENV = 'production'; // the limiters are switched off only in "test" mode
    try {
      let last;
      for (let i = 0; i < 25; i++) {
        last = await request(app)
          .post('/api/auth/login')
          .set(...CSRF)
          .send({}); // fails fast with 400, and failed requests count
        if (last.status === 429) break;
      }
      expect(last.status).toBe(429);
      expect(last.body.error.code).toBe('RATE_LIMITED');
    } finally {
      env.NODE_ENV = 'test';
    }
  });
});