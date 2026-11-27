import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const envModule = new URL('../src/config/env.js', import.meta.url).href;
const goodUri = 'mongodb://localhost:27017/example';
const goodSecret = 'a'.repeat(32);

// Runs env.js in a separate process inside an empty folder, so no .env file is found
function loadEnvWith(overrides) {
  const cwd = mkdtempSync(join(tmpdir(), 'campusfix-env-'));
  const childEnv = { ...process.env };
  for (const key of ['MONGODB_URI', 'JWT_SECRET', 'JWT_EXPIRES_IN', 'CLIENT_URL', 'PORT']) {
    delete childEnv[key];
  }
  Object.assign(childEnv, overrides);
  try {
    return spawnSync(
      process.execPath,
      ['--input-type=module', '-e', `await import(${JSON.stringify(envModule)})`],
      { cwd, env: childEnv, encoding: 'utf8', timeout: 20000 }
    );
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

describe('environment validation', () => {
  it('starts when everything required is present', () => {
    const r = loadEnvWith({ MONGODB_URI: goodUri, JWT_SECRET: goodSecret });
    expect(r.status).toBe(0);
  });

  it('stops and names the missing database setting', () => {
    const r = loadEnvWith({ JWT_SECRET: goodSecret });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('MONGODB_URI');
  });

  it('rejects a short JWT secret without printing it', () => {
    const r = loadEnvWith({ MONGODB_URI: goodUri, JWT_SECRET: 'tiny-secret-xyz' });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('JWT_SECRET');
    expect(r.stdout + r.stderr).not.toContain('tiny-secret-xyz');
  });

  it('rejects a badly formatted token lifetime', () => {
    const r = loadEnvWith({ MONGODB_URI: goodUri, JWT_SECRET: goodSecret, JWT_EXPIRES_IN: '7 days' });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('JWT_EXPIRES_IN');
  });
});