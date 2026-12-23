import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('SALUGU 360° API — Phase 2 Foundation', () => {
  it('GET /api/v1/health returns service health and safe database metadata', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.service).toBe('salugu360-api');
    expect(res.body.data.database).toHaveProperty('database', 'salugu360');
    expect(res.body.data.database).not.toHaveProperty('uri');
  });

  it('GET /api/v1/status returns non-sensitive runtime readiness summary', async () => {
    const res = await request(app).get('/api/v1/status');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.project).toBe('SALUGU 360°');
    expect(res.body.data.isIndependentInitiative).toBe(true);
    expect(res.body.data.readiness).toHaveProperty('api', true);
  });

  it('GET /api/v1/public/panchayat labels unverified placeholder data honestly', async () => {
    const res = await request(app).get('/api/v1/public/panchayat');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.officialGovtAffiliation).toBe(false);
    expect(res.body.data.verification.status).toBe('pending_verification');
    expect(res.body.data.demographics.totalPopulation).toBeNull();
  });

  it('returns standard 404 envelope for unknown API routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('ROUTE_NOT_FOUND');
  });
});
