import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from '../src/config/env.js';
import { createApp } from '../src/app.js';
import { authenticate, authorize, scopeToWard } from '../src/middleware/auth.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { AuditLog, Panchayat, Permission, Role, User, Ward } from '../src/models/index.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';
import { REFRESH_COOKIE_NAME } from '../src/utils/jwt.js';

let mongod;
let app;
let gp;
let ward1;
let ward2;

function extractRefreshCookie(res) {
  const cookies = res.headers['set-cookie'] || [];
  const raw = cookies.find((c) => c.startsWith(`${REFRESH_COOKIE_NAME}=`));
  return raw ? raw.split(';')[0] : null;
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_auth_test' });
  await Promise.all([
    Panchayat.init(),
    Permission.init(),
    Role.init(),
    User.init(),
    Ward.init(),
    AuditLog.init(),
  ]);

  for (const perm of PERMISSIONS) {
    await Permission.updateOne({ key: perm.key }, { $setOnInsert: perm }, { upsert: true });
  }
  for (const role of ROLES) {
    await Role.updateOne({ key: role.key }, { $setOnInsert: role }, { upsert: true });
  }

  gp = await Panchayat.create({
    slug: 'salugu',
    name: { en: 'Salugu GP' },
    mandal: { en: 'Paderu' },
    district: { en: 'ASR' },
  });

  ward1 = await Ward.create({ panchayatId: gp._id, wardNumber: 1, name: { en: 'Ward 1' } });
  ward2 = await Ward.create({ panchayatId: gp._id, wardNumber: 2, name: { en: 'Ward 2' } });

  app = createApp();
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Phase 4 — Auth, Rotating Refresh, RBAC, Ward Scope & DPDP', () => {
  let citizenAccessToken;
  let citizenRefreshCookie;
  let activeAccessToken;

  it('rejects registration without DPDP privacy consent or with privileged role injection', async () => {
    const noConsent = await request(app).post('/api/v1/auth/register').send({
      fullName: 'No Consent User',
      email: 'noconsent@example.com',
      password: 'Password123',
      privacyAccepted: false,
    });
    expect(noConsent.status).toBe(400);

    const escalationAttempt = await request(app).post('/api/v1/auth/register').send({
      fullName: 'Bad Actor',
      email: 'attacker@example.com',
      password: 'Password123',
      privacyAccepted: true,
      role: 'super_admin',
    });
    expect(escalationAttempt.status).toBe(400);
    expect(escalationAttempt.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('registers a citizen account, forces citizen role, sets HttpOnly cookie, hides secrets', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      fullName: 'Test Citizen',
      email: 'citizen1@example.com',
      password: 'Password123',
      preferredLang: 'te',
      privacyAccepted: true,
      emailUpdates: false,
    });
    expect(res.status).toBe(201);
    expect(res.body.data.user.role.key).toBe('citizen');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.user.refreshTokenHash).toBeUndefined();
    expect(res.body.data.accessToken).toBeTruthy();

    const setCookieHeader = (res.headers['set-cookie'] || []).join(';');
    expect(setCookieHeader).toContain('HttpOnly');

    citizenAccessToken = res.body.data.accessToken;
    citizenRefreshCookie = extractRefreshCookie(res);
    expect(citizenRefreshCookie).toBeTruthy();
  });

  it('rejects duplicate email registration with 409', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      fullName: 'Duplicate',
      email: 'citizen1@example.com',
      password: 'Password123',
      privacyAccepted: true,
    });
    expect(res.status).toBe(409);
  });

  it('rejects wrong password login with 401 and strips NoSQL operators', async () => {
    const badPass = await request(app).post('/api/v1/auth/login').send({
      email: 'citizen1@example.com',
      password: 'WrongPassword1',
    });
    expect(badPass.status).toBe(401);

    const nosqlAttempt = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: { $ne: '' },
        password: 'Password123',
      });
    expect(nosqlAttempt.status).toBe(400);
  });

  it('protects /auth/me and returns profile with valid access token', async () => {
    const unauth = await request(app).get('/api/v1/auth/me');
    expect(unauth.status).toBe(401);

    const ok = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${citizenAccessToken}`);
    expect(ok.status).toBe(200);
    expect(ok.body.data.user.email).toBe('citizen1@example.com');
  });

  it('rotates refresh token and rejects reuse of the old revoked refresh cookie', async () => {
    const firstRefresh = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', citizenRefreshCookie);
    expect(firstRefresh.status).toBe(200);
    const newCookie = extractRefreshCookie(firstRefresh);
    expect(newCookie).toBeTruthy();

    // Replay old cookie -> must fail with 401
    const replay = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', citizenRefreshCookie);
    expect(replay.status).toBe(401);
  });

  it('logs in cleanly, updates allowed preferences, and blocks invalid fields', async () => {
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'citizen1@example.com',
      password: 'Password123',
    });
    expect(loginRes.status).toBe(200);
    const token = loginRes.body.data.accessToken;

    const patchOk = await request(app)
      .patch('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ preferredLang: 'en', emailUpdates: true });
    expect(patchOk.status).toBe(200);
    expect(patchOk.body.data.user.preferredLang).toBe('en');
    expect(patchOk.body.data.user.consent.emailUpdates).toBe(true);

    const patchRole = await request(app)
      .patch('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'super_admin' });
    expect(patchRole.status).toBe(400);
  });

  it('enforces RBAC authorize() and Ward Rep cross-ward scopeToWard() isolation', async () => {
    const wardRole = await Role.findOne({ key: 'ward_representative' });
    const wardRep = await User.create({
      fullName: 'Ward 1 Rep',
      email: 'ward1rep@example.com',
      passwordHash: await bcrypt.hash('Password123', 10),
      roleId: wardRole._id,
      panchayatId: gp._id,
      assignedWardIds: [ward1._id],
      status: 'active',
    });

    const wardLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'ward1rep@example.com',
      password: 'Password123',
    });
    const wardToken = wardLogin.body.data.accessToken;

    const mini = express();
    mini.use(express.json());
    mini.get('/test/admin-only', authenticate, authorize('roles:manage'), (_req, res) =>
      res.json({ ok: true })
    );
    mini.get(
      '/test/wards/:wardId/queue',
      authenticate,
      authorize('grievances:read_ward'),
      scopeToWard((req) => req.params.wardId),
      (_req, res) => res.json({ ok: true, wardId: wardRep.assignedWardIds[0] })
    );
    mini.use(errorHandler);

    // Ward rep cannot hit Super Admin endpoint
    const deniedAdmin = await request(mini)
      .get('/test/admin-only')
      .set('Authorization', `Bearer ${wardToken}`);
    expect(deniedAdmin.status).toBe(403);

    // Ward rep CAN access own ward 1
    const ownWard = await request(mini)
      .get(`/test/wards/${ward1._id}/queue`)
      .set('Authorization', `Bearer ${wardToken}`);
    expect(ownWard.status).toBe(200);

    // Ward rep CANNOT access ward 2
    const otherWard = await request(mini)
      .get(`/test/wards/${ward2._id}/queue`)
      .set('Authorization', `Bearer ${wardToken}`);
    expect(otherWard.status).toBe(403);
    expect(otherWard.body.error.code).toBe('CROSS_WARD_FORBIDDEN');
  });

  it('rejects expired access token and wrong token type with 401', async () => {
    const user = await User.findOne({ email: 'citizen1@example.com' }).lean();
    const expiredAccess = jwt.sign(
      { sub: String(user._id), role: 'citizen', type: 'access' },
      env.JWT_SECRET,
      { expiresIn: -10 }
    );
    const expiredRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${expiredAccess}`);
    expect(expiredRes.status).toBe(401);
    expect(expiredRes.body.error.code).toBe('INVALID_TOKEN');

    const refreshAsAccess = jwt.sign(
      { sub: String(user._id), type: 'refresh', jti: 'wrong-use' },
      env.JWT_SECRET,
      { expiresIn: '5m' }
    );
    const wrongTypeRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${refreshAsAccess}`);
    expect(wrongTypeRes.status).toBe(401);
  });

  it('revokes session on logout and rejects refresh afterwards', async () => {
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'citizen1@example.com',
      password: 'Password123',
    });
    expect(loginRes.status).toBe(200);
    activeAccessToken = loginRes.body.data.accessToken;
    const refreshCookie = extractRefreshCookie(loginRes);

    const logoutRes = await request(app).post('/api/v1/auth/logout').set('Cookie', refreshCookie);
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.data.loggedOut).toBe(true);

    const afterLogout = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', refreshCookie);
    expect(afterLogout.status).toBe(401);
  });

  it('anonymizes account via DPDP DELETE /auth/me and blocks subsequent login', async () => {
    const delRes = await request(app)
      .delete('/api/v1/auth/me')
      .set('Authorization', `Bearer ${activeAccessToken}`);
    expect(delRes.status).toBe(200);

    const retryLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'citizen1@example.com',
      password: 'Password123',
    });
    expect(retryLogin.status).toBe(401);

    const audits = await AuditLog.countDocuments({ action: 'auth.account_deleted_dpdp' });
    expect(audits).toBe(1);
  });
});
