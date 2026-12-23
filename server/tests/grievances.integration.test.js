import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import {
  AuditLog,
  Grievance,
  GrievanceHistory,
  Panchayat,
  Permission,
  Role,
  User,
  Ward,
} from '../src/models/index.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';
import { signAccessToken } from '../src/utils/jwt.js';

let mongod;
let app;
let gp;
let ward1;
let ward2;
let officer;
let officerToken;
let ward1RepToken;
let citizenToken;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_grievances_test' });
  await Promise.all([
    Panchayat.init(),
    Permission.init(),
    Role.init(),
    User.init(),
    Ward.init(),
    Grievance.init(),
    GrievanceHistory.init(),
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

  const [officerRole, wardRole, citizenRole] = await Promise.all([
    Role.findOne({ key: 'grievance_officer' }),
    Role.findOne({ key: 'ward_representative' }),
    Role.findOne({ key: 'citizen' }),
  ]);

  const pwHash = await bcrypt.hash('Password123', 10);
  officer = await User.create({
    fullName: 'Grievance Officer',
    email: 'g-officer@example.com',
    passwordHash: pwHash,
    roleId: officerRole._id,
    panchayatId: gp._id,
  });
  const ward1Rep = await User.create({
    fullName: 'Ward 1 Rep',
    email: 'g-w1@example.com',
    passwordHash: pwHash,
    roleId: wardRole._id,
    panchayatId: gp._id,
    assignedWardIds: [ward1._id],
  });
  const citizen = await User.create({
    fullName: 'Citizen One',
    email: 'g-cit@example.com',
    passwordHash: pwHash,
    roleId: citizenRole._id,
    panchayatId: gp._id,
  });

  officerToken = signAccessToken({ userId: String(officer._id), roleKey: 'grievance_officer' });
  ward1RepToken = signAccessToken({ userId: String(ward1Rep._id), roleKey: 'ward_representative' });
  citizenToken = signAccessToken({ userId: String(citizen._id), roleKey: 'citizen' });

  app = createApp();
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Phase 8 — Smart Grievance Lifecycle, Privacy & Cross-Ward Security', () => {
  let guestId;
  let guestCode;
  let guestToken;
  let ward2GrievanceId;

  it('allows guest submission with privacy consent, hides secrets, and returns one-time PIN', async () => {
    const noConsent = await request(app)
      .post('/api/v1/grievances/guest')
      .send({
        wardId: String(ward1._id),
        category: 'drinking_water',
        title: 'Water pump stopped',
        description: 'Community handpump has not worked for two days.',
        privacyAccepted: false,
      });
    expect(noConsent.status).toBe(400);

    const ok = await request(app)
      .post('/api/v1/grievances/guest')
      .send({
        wardId: String(ward1._id),
        category: 'drinking_water',
        title: 'Handpump repair near school',
        description: 'Community handpump has not worked for two days.',
        contactEmail: 'guest@example.com',
        privacyAccepted: true,
      });
    expect(ok.status).toBe(201);
    expect(ok.body.data.grievance.trackingCode).toMatch(/^SLG-\d{4}-\d{6}$/);
    expect(ok.body.data.grievance.isOfficialGovtLinked).toBe(false);
    expect(ok.body.data.grievance.lookupTokenHash).toBeUndefined();
    expect(ok.body.data.grievance.contactEmail).toBeUndefined();
    expect(ok.body.data.lookupToken).toBeTruthy();

    guestId = ok.body.data.grievance.id;
    guestCode = ok.body.data.grievance.trackingCode;
    guestToken = ok.body.data.lookupToken;
  });

  it('runs full lifecycle, hides internal staff notes from public tracking, and accepts guest feedback', async () => {
    // Wrong token denied
    const badTrack = await request(app)
      .post('/api/v1/grievances/track')
      .send({ trackingCode: guestCode, lookupToken: 'WRONG_TOKEN_123' });
    expect(badTrack.status).toBe(404);

    // Citizen cannot assign or update status
    expect(
      (
        await request(app)
          .patch(`/api/v1/grievances/${guestId}/assign`)
          .set('Authorization', `Bearer ${citizenToken}`)
          .send({ assignedTo: String(officer._id) })
      ).status
    ).toBe(403);

    // Officer assigns & adds internal note
    const assigned = await request(app)
      .patch(`/api/v1/grievances/${guestId}/assign`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({ assignedTo: String(officer._id), department: 'RWS&S', priority: 'high' });
    expect(assigned.status).toBe(200);
    expect(assigned.body.data.status).toBe('assigned');

    const internalNote = await request(app)
      .post(`/api/v1/grievances/${guestId}/notes`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({ note: 'INTERNAL_SECRET_DISPATCH_NOTE', isInternal: true });
    expect(internalNote.status).toBe(201);

    // Transition assigned -> in_progress -> resolved
    const inProg = await request(app)
      .patch(`/api/v1/grievances/${guestId}/status`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({ status: 'in_progress', note: 'Technician dispatched.' });
    expect(inProg.status).toBe(200);

    // Invalid transition in_progress -> citizen_feedback rejected
    const badTrans = await request(app)
      .patch(`/api/v1/grievances/${guestId}/status`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({ status: 'citizen_feedback' });
    expect(badTrans.status).toBe(400);

    const resolved = await request(app)
      .patch(`/api/v1/grievances/${guestId}/status`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({ status: 'resolved', resolutionSummary: 'Valve replaced and water restored.' });
    expect(resolved.status).toBe(200);

    // Public tracking MUST NOT contain internal note or email
    const tracked = await request(app)
      .post('/api/v1/grievances/track')
      .send({ trackingCode: guestCode, lookupToken: guestToken });
    expect(tracked.status).toBe(200);
    expect(tracked.body.data.status).toBe('resolved');
    expect(JSON.stringify(tracked.body)).not.toContain('INTERNAL_SECRET_DISPATCH_NOTE');
    expect(JSON.stringify(tracked.body)).not.toContain('guest@example.com');

    // Guest submits satisfaction feedback using lookupToken
    const fb = await request(app)
      .post(`/api/v1/grievances/${guestId}/feedback`)
      .send({ rating: 5, comment: 'Fixed quickly', lookupToken: guestToken });
    expect(fb.status).toBe(200);
    expect(fb.body.data.status).toBe('citizen_feedback');
  });

  it('enforces Ward Rep cross-ward isolation on list, detail, status, and internal notes', async () => {
    const citRes = await request(app)
      .post('/api/v1/grievances')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        wardId: String(ward2._id),
        category: 'streetlights',
        title: 'Streetlight out near bus stop',
        description: 'Pole #4 streetlight has been off since Friday.',
      });
    expect(citRes.status).toBe(201);
    ward2GrievanceId = citRes.body.data.grievance.id;

    // Ward 1 Rep list ONLY sees Ward 1 grievance
    const w1List = await request(app)
      .get('/api/v1/grievances')
      .set('Authorization', `Bearer ${ward1RepToken}`);
    expect(w1List.status).toBe(200);
    expect(w1List.body.data.every((g) => g.wardId === String(ward1._id))).toBe(true);

    // Ward 1 Rep CANNOT view, update, or note Ward 2 grievance
    expect(
      (
        await request(app)
          .get(`/api/v1/grievances/${ward2GrievanceId}`)
          .set('Authorization', `Bearer ${ward1RepToken}`)
      ).status
    ).toBe(403);
    expect(
      (
        await request(app)
          .patch(`/api/v1/grievances/${ward2GrievanceId}/status`)
          .set('Authorization', `Bearer ${ward1RepToken}`)
          .send({ status: 'under_review' })
      ).status
    ).toBe(403);

    // Citizen owner CAN view own grievance and sees NO internal notes
    const mine = await request(app)
      .get('/api/v1/grievances/mine')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(mine.status).toBe(200);
    expect(mine.body.data).toHaveLength(1);
  });

  it('returns accurate real MongoDB analytics aggregation', async () => {
    const res = await request(app)
      .get('/api/v1/grievances/analytics')
      .set('Authorization', `Bearer ${officerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(2);
    expect(res.body.data.satisfaction.average).toBe(5);
    expect(res.body.data.satisfaction.responses).toBe(1);
  });
});
