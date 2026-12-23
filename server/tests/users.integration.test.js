import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { AuditLog, Panchayat, Permission, Role, User, Ward } from '../src/models/index.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';
import { requestPasswordReset } from '../src/modules/auth/auth.service.js';
import { hashValue } from '../src/utils/trackingCode.js';
import { signAccessToken, signRefreshToken } from '../src/utils/jwt.js';

let mongod;
let app;
let gp;
let ward1;
let superAdmin;
let panchayatAdmin;
let citizen;
let superAdminToken;
let panchayatAdminToken;
let citizenToken;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_users_test' });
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

  const [superRole, adminRole, citizenRole] = await Promise.all([
    Role.findOne({ key: 'super_admin' }),
    Role.findOne({ key: 'panchayat_admin' }),
    Role.findOne({ key: 'citizen' }),
  ]);

  const pwHash = await bcrypt.hash('Password123', 10);

  superAdmin = await User.create({
    fullName: 'Super Admin Test',
    email: 'super@example.com',
    passwordHash: pwHash,
    roleId: superRole._id,
    panchayatId: gp._id,
  });
  panchayatAdmin = await User.create({
    fullName: 'Panchayat Admin Test',
    email: 'admin@example.com',
    passwordHash: pwHash,
    roleId: adminRole._id,
    panchayatId: gp._id,
  });
  citizen = await User.create({
    fullName: 'Citizen Test',
    email: 'citizen@example.com',
    passwordHash: pwHash,
    roleId: citizenRole._id,
    panchayatId: gp._id,
  });

  superAdminToken = signAccessToken({ userId: String(superAdmin._id), roleKey: 'super_admin' });
  panchayatAdminToken = signAccessToken({
    userId: String(panchayatAdmin._id),
    roleKey: 'panchayat_admin',
  });
  citizenToken = signAccessToken({ userId: String(citizen._id), roleKey: 'citizen' });

  app = createApp();
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Phase 6 — Admin User/Role Governance, Last Super Admin Guard & Password Reset', () => {
  it('blocks unauthenticated and citizen access to /api/v1/users', async () => {
    expect((await request(app).get('/api/v1/users')).status).toBe(401);
    expect(
      (await request(app).get('/api/v1/users').set('Authorization', `Bearer ${citizenToken}`))
        .status
    ).toBe(403);
    expect(
      (
        await request(app)
          .patch(`/api/v1/users/${citizen._id}/status`)
          .set('Authorization', `Bearer ${citizenToken}`)
          .send({ status: 'suspended' })
      ).status
    ).toBe(403);
  });

  it('allows panchayat_admin to list users & roles, but denies role changes (403)', async () => {
    const listRes = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${panchayatAdminToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBeGreaterThanOrEqual(3);
    expect(listRes.body.data[0].passwordHash).toBeUndefined();

    const rolesRes = await request(app)
      .get('/api/v1/users/roles')
      .set('Authorization', `Bearer ${panchayatAdminToken}`);
    expect(rolesRes.status).toBe(200);
    expect(rolesRes.body.data).toHaveLength(12);

    const deniedRole = await request(app)
      .patch(`/api/v1/users/${citizen._id}/role`)
      .set('Authorization', `Bearer ${panchayatAdminToken}`)
      .send({ roleKey: 'super_admin' });
    expect(deniedRole.status).toBe(403);
  });

  it('blocks self-suspension and protects the last active super_admin from suspend or demote', async () => {
    const selfSuspend = await request(app)
      .patch(`/api/v1/users/${superAdmin._id}/status`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ status: 'suspended' });
    expect(selfSuspend.status).toBe(400);

    const adminSuspendsLastSuper = await request(app)
      .patch(`/api/v1/users/${superAdmin._id}/status`)
      .set('Authorization', `Bearer ${panchayatAdminToken}`)
      .send({ status: 'suspended' });
    expect(adminSuspendsLastSuper.status).toBe(409);
    expect(adminSuspendsLastSuper.body.error.code).toBe('LAST_SUPER_ADMIN');

    const demoteLastSuper = await request(app)
      .patch(`/api/v1/users/${superAdmin._id}/role`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ roleKey: 'citizen' });
    expect(demoteLastSuper.status).toBe(409);
    expect(demoteLastSuper.body.error.code).toBe('LAST_SUPER_ADMIN');
  });

  it('suspends and reactivates citizen, revoking active refresh token and writing AuditLog', async () => {
    const refresh = signRefreshToken({ userId: String(citizen._id), jti: 'cit-1' });
    await User.updateOne({ _id: citizen._id }, { $set: { refreshTokenHash: hashValue(refresh) } });

    const suspendRes = await request(app)
      .patch(`/api/v1/users/${citizen._id}/status`)
      .set('Authorization', `Bearer ${panchayatAdminToken}`)
      .send({ status: 'suspended', reason: 'Security review' });
    expect(suspendRes.status).toBe(200);
    expect(suspendRes.body.data.user.status).toBe('suspended');

    const afterSuspend = await User.findById(citizen._id).select('+refreshTokenHash').lean();
    expect(afterSuspend.refreshTokenHash).toBeNull();

    const reactivateRes = await request(app)
      .patch(`/api/v1/users/${citizen._id}/status`)
      .set('Authorization', `Bearer ${panchayatAdminToken}`)
      .send({ status: 'active', reason: 'Review passed' });
    expect(reactivateRes.status).toBe(200);

    const auditCount = await AuditLog.countDocuments({ action: 'admin.user_status_changed' });
    expect(auditCount).toBe(2);
  });

  it('allows super_admin to assign ward_representative with valid ward and rejects fake ward IDs', async () => {
    const badWard = await request(app)
      .patch(`/api/v1/users/${citizen._id}/role`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ roleKey: 'ward_representative', assignedWardIds: ['507f1f77bcf86cd799439011'] });
    expect(badWard.status).toBe(400);

    const goodWard = await request(app)
      .patch(`/api/v1/users/${citizen._id}/role`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        roleKey: 'ward_representative',
        assignedWardIds: [String(ward1._id)],
        reason: 'Verified appointment',
      });
    expect(goodWard.status).toBe(200);
    expect(goodWard.body.data.user.role.key).toBe('ward_representative');
    expect(goodWard.body.data.user.assignedWardIds).toEqual([String(ward1._id)]);
  });

  it('handles forgot-password uniformly without enumeration and enforces single-use expiring token reset', async () => {
    const unknownRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'doesnotexist@example.com' });
    expect(unknownRes.status).toBe(200);
    expect(unknownRes.body.data.rawToken).toBeUndefined();

    // Generate reset token through internal service (never returned by HTTP route)
    const issued = await requestPasswordReset('citizen@example.com', null);
    expect(issued.issued).toBe(true);
    expect(issued.rawToken).toBeTruthy();

    // Invalid token rejected
    const invalidRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token: 'a'.repeat(32), newPassword: 'NewPassword99' });
    expect(invalidRes.status).toBe(400);

    // Valid token resets password cleanly
    const okRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token: issued.rawToken, newPassword: 'NewPassword99' });
    expect(okRes.status).toBe(200);

    // Reuse of same single-use token MUST fail
    const reuseRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token: issued.rawToken, newPassword: 'AnotherPassword99' });
    expect(reuseRes.status).toBe(400);

    // Expired token MUST fail
    const issued2 = await requestPasswordReset('citizen@example.com', null);
    await User.updateOne(
      { _id: citizen._id },
      { $set: { passwordResetExpiresAt: new Date(Date.now() - 60000) } }
    );
    const expiredRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token: issued2.rawToken, newPassword: 'ExpiredPassword99' });
    expect(expiredRes.status).toBe(400);

    // Verify old password fails & new password succeeds
    const oldLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'citizen@example.com', password: 'Password123' });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'citizen@example.com', password: 'NewPassword99' });
    expect(newLogin.status).toBe(200);
  });
});
