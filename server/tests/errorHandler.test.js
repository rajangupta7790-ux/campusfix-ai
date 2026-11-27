import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import mongoose from 'mongoose';
import { errorHandler, notFound } from '../src/middleware/errorHandler.js';
import { AppError } from '../src/utils/AppError.js';
import { Complaint } from '../src/models/Complaint.js';

function appThatThrows(error) {
  const app = express();
  app.get('/boom', () => {
    throw error;
  });
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

let errorSpy;
beforeEach(() => {
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {}); // keep test output clean
});
afterEach(() => errorSpy.mockRestore());

describe('central error handler', () => {
  it('hides the details of an unexpected error', async () => {
    const secretError = new Error('connect failed mongodb+srv://user:SuperSecret@cluster/db');
    const res = await request(appThatThrows(secretError)).get('/boom');
    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INTERNAL_ERROR');
    expect(res.body.error.message).toBe('Something went wrong');
    expect(JSON.stringify(res.body)).not.toContain('SuperSecret');
    expect(res.body.error.stack).toBeUndefined();
  });

  it('passes on deliberate errors with their status, code and details', async () => {
    const res = await request(
      appThatThrows(new AppError(409, 'CONFLICT', 'Changed by someone else', [{ field: 'x' }]))
    ).get('/boom');
    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: 'CONFLICT',
      message: 'Changed by someone else',
      details: [{ field: 'x' }],
    });
  });

  it('turns a database validation error into a 400 with field names', async () => {
    const validationError = await new Complaint({}).validate().catch((e) => e);
    const res = await request(appThatThrows(validationError)).get('/boom');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.map((d) => d.field)).toContain('title');
  });

  it('turns a duplicate key error into a 409', async () => {
    const res = await request(
      appThatThrows(Object.assign(new Error('E11000 duplicate key'), { code: 11000 }))
    ).get('/boom');
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE');
  });

  it('turns a bad id cast into a 400', async () => {
    const res = await request(
      appThatThrows(new mongoose.Error.CastError('ObjectId', 'abc', '_id'))
    ).get('/boom');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_ID');
  });

  it('answers unknown routes with the standard 404 shape', async () => {
    const res = await request(appThatThrows(new Error('x'))).get('/nothing-here');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Route not found' },
    });
  });
});