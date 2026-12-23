import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import {
  AuditLog,
  CommunityProposal,
  GramSabhaMeeting,
  Panchayat,
  Permission,
  Resolution,
  Role,
  User,
} from '../src/models/index.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';
import { signAccessToken } from '../src/utils/jwt.js';

let mongod;
let app;
let officialToken;
let moderatorToken;
let citizenToken;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_governance_test' });
  await Promise.all([
    Panchayat.init(),
    Permission.init(),
    Role.init(),
    User.init(),
    GramSabhaMeeting.init(),
    Resolution.init(),
    CommunityProposal.init(),
    AuditLog.init(),
  ]);

  const gp = await Panchayat.create({
    slug: 'salugu',
    name: { en: 'Salugu GP' },
    mandal: { en: 'Paderu' },
    district: { en: 'ASR' },
  });

  for (const perm of PERMISSIONS) {
    await Permission.updateOne({ key: perm.key }, { $setOnInsert: perm }, { upsert: true });
  }
  for (const role of ROLES) {
    await Role.updateOne({ key: role.key }, { $setOnInsert: role }, { upsert: true });
  }

  const [offRole, modRole, citRole] = await Promise.all([
    Role.findOne({ key: 'panchayat_official' }),
    Role.findOne({ key: 'community_moderator' }),
    Role.findOne({ key: 'citizen' }),
  ]);

  const pwHash = await bcrypt.hash('Password123', 10);
  const off = await User.create({
    fullName: 'Panchayat Secretary',
    email: 'sec-gov@example.com',
    passwordHash: pwHash,
    roleId: offRole._id,
    panchayatId: gp._id,
  });
  const mod = await User.create({
    fullName: 'Community Moderator',
    email: 'mod-gov@example.com',
    passwordHash: pwHash,
    roleId: modRole._id,
    panchayatId: gp._id,
  });
  const cit = await User.create({
    fullName: 'Citizen Voter',
    email: 'cit-gov@example.com',
    passwordHash: pwHash,
    roleId: citRole._id,
    panchayatId: gp._id,
  });

  officialToken = signAccessToken({ userId: String(off._id), roleKey: 'panchayat_official' });
  moderatorToken = signAccessToken({ userId: String(mod._id), roleKey: 'community_moderator' });
  citizenToken = signAccessToken({ userId: String(cit._id), roleKey: 'citizen' });

  app = createApp();
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Phase 10 — Gram Sabha, Resolutions, Non-Binding Proposals & Governance Directory', () => {
  let meetingId;
  let proposalId;
  let proposalCode;

  it('serves honest governance directory (pending contacts), 12 GPDP priorities & social audit steps', async () => {
    const dir = await request(app).get('/api/v1/governance/directory');
    expect(dir.status).toBe(200);
    expect(dir.body.data).toHaveLength(9);
    const sarpanch = dir.body.data.find((d) => d.id === 'sarpanch');
    expect(sarpanch.contactStatus).toBe('pending_verification');
    expect(sarpanch.officialContact).toBeNull();

    const gpdp = await request(app).get('/api/v1/governance/gpdp-priorities');
    expect(gpdp.status).toBe(200);
    expect(gpdp.body.data).toHaveLength(12);

    const audit = await request(app).get('/api/v1/governance/social-audit');
    expect(audit.status).toBe(200);
    expect(audit.body.data).toHaveLength(4);
  });

  it('hides draft meetings publicly, enforces RBAC, versions updates, and publishes with resolutions', async () => {
    // Unauthorized & citizen blocked
    expect((await request(app).post('/api/v1/governance/meetings').send({})).status).toBe(401);
    expect(
      (
        await request(app)
          .post('/api/v1/governance/meetings')
          .set('Authorization', `Bearer ${citizenToken}`)
          .send({})
      ).status
    ).toBe(403);

    // Official creates draft meeting
    const created = await request(app)
      .post('/api/v1/governance/meetings')
      .set('Authorization', `Bearer ${officialToken}`)
      .send({
        meetingNumber: 'GS-2026-01',
        title: { en: 'Sample Ordinary Gram Sabha', te: 'నమూనా గ్రామ సభ' },
        meetingType: 'ordinary',
        financialYear: '2026-27',
        scheduledDate: '2026-12-30',
        timeLabel: '10:00 AM',
        venue: { en: 'GP Community Hall', te: 'గ్రామ పంచాయతీ భవనం' },
        agendaItems: [{ order: 1, title: { en: 'Drinking water review' } }],
      });
    expect(created.status).toBe(201);
    meetingId = created.body.data.id;

    // Draft MUST stay hidden from public endpoints
    expect((await request(app).get(`/api/v1/governance/meetings/${meetingId}`)).status).toBe(404);
    const pubList = await request(app).get('/api/v1/governance/meetings');
    expect(pubList.body.data).toHaveLength(0);

    // Partial PATCH preserves agendaItems & increments version
    const updated = await request(app)
      .patch(`/api/v1/governance/meetings/${meetingId}`)
      .set('Authorization', `Bearer ${officialToken}`)
      .send({ timeLabel: '10:30 AM', changeSummary: 'Time updated' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.version).toBe(2);
    expect(updated.body.data.agendaItems).toHaveLength(1);

    // Publish meeting & link published resolution
    const pub = await request(app)
      .post(`/api/v1/governance/meetings/${meetingId}/publish`)
      .set('Authorization', `Bearer ${officialToken}`);
    expect(pub.status).toBe(200);

    const resCreated = await request(app)
      .post('/api/v1/governance/resolutions')
      .set('Authorization', `Bearer ${officialToken}`)
      .send({
        meetingId,
        resolutionNumber: 'RES-2026-01',
        financialYear: '2026-27',
        category: 'water',
        title: { en: 'Handpump repair priority' },
        summary: { en: 'Prioritize broken handpump inspection.' },
        editorialStatus: 'published',
      });
    expect(resCreated.status).toBe(201);
    expect(resCreated.body.data.isOfficialDecision).toBe(false);

    const detail = await request(app).get(`/api/v1/governance/meetings/${meetingId}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.resolutions).toHaveLength(1);
  });

  it('enforces non-binding proposal guard, moderation visibility, tracking & RBAC review', async () => {
    // Reject missing privacy consent
    expect(
      (
        await request(app).post('/api/v1/governance/proposals').send({
          title: 'Repair hamlet road',
          description: 'Road stretch needs gravel repair before monsoon.',
          privacyAccepted: false,
        })
      ).status
    ).toBe(400);

    // Guest submits proposal
    const submitted = await request(app).post('/api/v1/governance/proposals').send({
      category: 'roads',
      proposalType: 'development_proposal',
      title: 'Repair hamlet approach road',
      description: 'Road stretch near primary school needs drainage and gravel.',
      privacyAccepted: true,
    });
    expect(submitted.status).toBe(201);
    expect(submitted.body.data.trackingCode).toMatch(/^PRP-\d{4}-\d{6}$/);
    expect(submitted.body.data.isBindingGramSabhaDecision).toBe(false);
    expect(submitted.body.data.moderationStatus).toBe('pending');
    let proposalPin;
    expect(submitted.body.data.lookupToken).toBeTruthy();
    proposalId = submitted.body.data.id;
    proposalCode = submitted.body.data.trackingCode;
    proposalPin = submitted.body.data.lookupToken;

    // Pending proposal NOT visible in public approved list
    expect((await request(app).get('/api/v1/governance/proposals')).body.data).toHaveLength(0);

    // Enumeration via bare GET rejected (404) & wrong PIN rejected (404)
    expect(
      (await request(app).get(`/api/v1/governance/proposals/track/${proposalCode}`)).status
    ).toBe(404);
    expect(
      (
        await request(app)
          .post('/api/v1/governance/proposals/track')
          .send({ trackingCode: proposalCode, lookupToken: 'WRONG_PIN_123' })
      ).status
    ).toBe(404);

    // Tracking with valid code + PIN succeeds with zero submitter PII
    const tracked = await request(app)
      .post('/api/v1/governance/proposals/track')
      .send({ trackingCode: proposalCode, lookupToken: proposalPin });
    expect(tracked.status).toBe(200);
    expect(tracked.body.data.submittedBy).toBeUndefined();
    expect(tracked.body.data.lookupTokenHash).toBeUndefined();

    // Citizen cannot moderate
    expect(
      (
        await request(app)
          .patch(`/api/v1/governance/proposals/${proposalId}/review`)
          .set('Authorization', `Bearer ${citizenToken}`)
          .send({ moderationStatus: 'approved' })
      ).status
    ).toBe(403);

    // Community moderator approves & responds
    const reviewed = await request(app)
      .patch(`/api/v1/governance/proposals/${proposalId}/review`)
      .set('Authorization', `Bearer ${moderatorToken}`)
      .send({
        moderationStatus: 'approved',
        status: 'forwarded_to_gpdp',
        responseText: 'Forwarded to annual GPDP priority wishlist for discussion.',
      });
    expect(reviewed.status).toBe(200);
    expect(reviewed.body.data.isBindingGramSabhaDecision).toBe(false);

    // Now visible publicly
    expect((await request(app).get('/api/v1/governance/proposals')).body.data).toHaveLength(1);

    // AuditLog entries recorded
    expect(
      await AuditLog.countDocuments({ resourceType: 'gram_sabha_meeting' })
    ).toBeGreaterThanOrEqual(3);
  });
});
