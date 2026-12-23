import http from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { io as createClientSocket } from 'socket.io-client';
import { createApp } from '../src/app.js';
import { attachConnectSocket } from '../src/modules/connect/connect.socket.js';
import { Panchayat, Permission, Role, User } from '../src/models/index.js';
import { signAccessToken } from '../src/utils/jwt.js';

let mongod;
let httpServer;
let ioServer;
let baseUrl;
let app;
let citizenA;
let citizenB;
let moderator;
let tokenA;
let tokenB;
let tokenMod;

describe('Phase 21 — Community Media & Salugu Connect WebRTC Signaling', () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_phase21_test' });

    const gp = await Panchayat.create({
      slug: 'salugu-test',
      name: { en: 'Salugu', te: 'సలుగు' },
      mandal: { en: 'Paderu', te: 'పాడేరు' },
      district: { en: 'Alluri Sitharama Raju', te: 'అల్లూరి సీతారామరాజు' },
    });

    await Permission.insertMany([
      { key: 'media:manage', module: 'media', description: 'Manage and moderate media' },
    ]);

    const citizenRole = await Role.create({
      key: 'citizen',
      name: { en: 'Citizen', te: 'పౌరుడు' },
      permissions: [],
    });
    const modRole = await Role.create({
      key: 'content_manager',
      name: { en: 'Content Manager', te: 'కంటెంట్ మేనేజర్' },
      permissions: ['media:manage'],
    });

    citizenA = await User.create({
      fullName: 'Asha Citizen',
      email: 'asha.p21@example.test',
      passwordHash: '$2a$10$abcdefghijklmnopqrstuv',
      roleId: citizenRole._id,
      panchayatId: gp._id,
      status: 'active',
    });
    citizenB = await User.create({
      fullName: 'Ravi Citizen',
      email: 'ravi.p21@example.test',
      passwordHash: '$2a$10$abcdefghijklmnopqrstuv',
      roleId: citizenRole._id,
      panchayatId: gp._id,
      status: 'active',
    });
    moderator = await User.create({
      fullName: 'Mod Staff',
      email: 'mod.p21@example.test',
      passwordHash: '$2a$10$abcdefghijklmnopqrstuv',
      roleId: modRole._id,
      panchayatId: gp._id,
      status: 'active',
    });

    tokenA = signAccessToken({ userId: String(citizenA._id), roleKey: 'citizen' });
    tokenB = signAccessToken({ userId: String(citizenB._id), roleKey: 'citizen' });
    tokenMod = signAccessToken({ userId: String(moderator._id), roleKey: 'content_manager' });

    app = createApp();
    httpServer = http.createServer(app);
    ioServer = attachConnectSocket(httpServer);
    await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
    const addr = httpServer.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  }, 30000);

  afterAll(async () => {
    ioServer?.close();
    if (httpServer) await new Promise((resolve) => httpServer.close(resolve));
    await mongoose.disconnect();
    await mongod?.stop();
  });

  it('honestly reports Cloudinary unconfigured and returns 503 on signed upload attempt', async () => {
    const statusRes = await request(app).get('/api/v1/community-media/status');
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.storage.configured).toBe(false);
    expect(statusRes.body.data.categories).toHaveLength(9);

    const signRes = await request(app)
      .post('/api/v1/community-media/uploads/sign')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        mediaType: 'image',
        mimeType: 'image/jpeg',
        sizeBytes: 2048,
        category: 'village_memories',
      });
    expect(signRes.status).toBe(503);
    expect(signRes.body.error.code).toBe('STORAGE_NOT_CONFIGURED');
  });

  it('enforces consent, minor guardian safeguard, SSRF checks, moderation, likes, comments & owner isolation', async () => {
    // Missing identifiable-person consent
    const noConsent = await request(app)
      .post('/api/v1/community-media/posts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        mediaType: 'image',
        mediaUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
        storageKey: 'community/sample-1',
        mimeType: 'image/jpeg',
        sizeBytes: 5000,
        caption: { en: 'Sunrise', te: 'సూర్యోదయం' },
        category: 'village_memories',
        consent: {
          peopleConsentConfirmed: false,
          rightsConfirmed: true,
        },
      });
    expect(noConsent.status).toBe(400);
    expect(noConsent.body.error.code).toBe('CONSENT_REQUIRED');

    // Minor without guardian consent
    const noGuardian = await request(app)
      .post('/api/v1/community-media/posts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        mediaType: 'image',
        mediaUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
        storageKey: 'community/sample-2',
        mimeType: 'image/jpeg',
        sizeBytes: 5000,
        caption: { en: 'School event', te: 'పాఠశాల కార్యక్రమం' },
        category: 'education',
        consent: {
          peopleConsentConfirmed: true,
          involvesMinors: true,
          guardianConsentConfirmed: false,
          rightsConfirmed: true,
        },
      });
    expect(noGuardian.status).toBe(400);
    expect(noGuardian.body.error.code).toBe('GUARDIAN_CONSENT_REQUIRED');

    // Unsafe localhost SSRF URL rejected
    const ssrfRes = await request(app)
      .post('/api/v1/community-media/posts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        mediaType: 'image',
        mediaUrl: 'http://127.0.0.1/secret.jpg',
        storageKey: 'community/sample-3',
        mimeType: 'image/jpeg',
        sizeBytes: 5000,
        caption: { en: 'Bad url' },
        category: 'culture',
        consent: { peopleConsentConfirmed: true, rightsConfirmed: true },
      });
    expect(ssrfRes.status).toBe(400);

    // Valid post starts pending_review and is hidden from public gallery
    const createRes = await request(app)
      .post('/api/v1/community-media/posts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        mediaType: 'image',
        mediaUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
        storageKey: 'community/village_memories/ok-1',
        mimeType: 'image/jpeg',
        sizeBytes: 5000,
        caption: { en: 'Banyan shade', te: 'మర్రి చెట్టు నీడ' },
        category: 'village_memories',
        isAuthenticPhoto: true,
        consent: {
          peopleConsentConfirmed: true,
          rightsConfirmed: true,
          exifStrippedConfirmed: true,
        },
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.moderationStatus).toBe('pending_review');
    const postId = createRes.body.data.id;

    const beforeFeed = await request(app).get('/api/v1/community-media/posts');
    expect(beforeFeed.body.data.items.some((x) => x.id === postId)).toBe(false);

    // Cross-user delete forbidden
    const crossDel = await request(app)
      .delete(`/api/v1/community-media/posts/${postId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(crossDel.status).toBe(403);

    // Moderator approves -> appears publicly
    const modRes = await request(app)
      .patch(`/api/v1/community-media/moderation/posts/${postId}`)
      .set('Authorization', `Bearer ${tokenMod}`)
      .send({ status: 'approved', note: 'Consent verified.' });
    expect(modRes.status).toBe(200);
    expect(modRes.body.data.moderationStatus).toBe('approved');

    // Like, comment, report
    const likeRes = await request(app)
      .post(`/api/v1/community-media/posts/${postId}/like`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(likeRes.status).toBe(200);
    expect(likeRes.body.data.likesCount).toBe(1);

    const cmtRes = await request(app)
      .post(`/api/v1/community-media/posts/${postId}/comments`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ body: 'Beautiful memory!' });
    expect(cmtRes.status).toBe(201);

    const repRes = await request(app)
      .post(`/api/v1/community-media/posts/${postId}/report`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ reason: 'privacy_violation', details: 'Test report' });
    expect(repRes.status).toBe(201);
    expect(repRes.body.data.reported).toBe(true);
  });

  it('enforces honest STUN/TURN config, JWT socket auth, mutual blocks & relays real WebRTC offer/answer between 2 clients', async () => {
    const cfg = await request(app).get('/api/v1/connect/config');
    expect(cfg.status).toBe(200);
    expect(cfg.body.data.turnConfigured).toBe(false);
    expect(cfg.body.data.recordingEnabled).toBe(false);

    // Create authorized 1-to-1 room
    const roomRes = await request(app)
      .post('/api/v1/connect/rooms')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        type: 'one_to_one',
        title: 'Village Test Call',
        participantIds: [String(citizenB._id)],
      });
    expect(roomRes.status).toBe(201);
    expect(roomRes.body.data.recordingEnabled).toBe(false);
    const { roomCode } = roomRes.body.data;

    // Unauthenticated socket MUST be rejected
    await expect(
      new Promise((resolve, reject) => {
        const s = createClientSocket(baseUrl, { transports: ['websocket'], reconnection: false });
        s.on('connect', () => {
          s.disconnect();
          reject(new Error('Unauthenticated socket should not connect'));
        });
        s.on('connect_error', (err) => {
          s.disconnect();
          resolve(err.message);
        });
      })
    ).resolves.toBe('AUTH_REQUIRED');

    // Connect two authenticated Socket.IO clients and relay SDP offer/answer
    const sockA = createClientSocket(baseUrl, {
      transports: ['websocket'],
      auth: { token: tokenA },
    });
    const sockB = createClientSocket(baseUrl, {
      transports: ['websocket'],
      auth: { token: tokenB },
    });

    await Promise.all([
      new Promise((res) => sockA.on('connect', res)),
      new Promise((res) => sockB.on('connect', res)),
    ]);

    const joinA = await new Promise((res) => sockA.emit('room:join', { roomCode }, res));
    const joinB = await new Promise((res) => sockB.emit('room:join', { roomCode }, res));
    expect(joinA.ok).toBe(true);
    expect(joinB.ok).toBe(true);

    // Unauthorized non-member socket MUST be denied joining room
    const sockMod = createClientSocket(baseUrl, {
      transports: ['websocket'],
      auth: { token: tokenMod },
    });
    await new Promise((res) => sockMod.on('connect', res));
    const denyMod = await new Promise((res) => sockMod.emit('room:join', { roomCode }, res));
    expect(denyMod.ok).toBe(false);
    expect(denyMod.error).toBe('ROOM_FORBIDDEN');
    sockMod.disconnect();

    const offerPromise = new Promise((res) => sockB.on('webrtc:offer', res));
    sockA.emit('webrtc:offer', { roomCode, sdp: { type: 'offer', sdp: 'v=0 test-offer' } });
    const receivedOffer = await offerPromise;
    expect(receivedOffer.sdp.type).toBe('offer');

    const answerPromise = new Promise((res) => sockA.on('webrtc:answer', res));
    sockB.emit('webrtc:answer', { roomCode, sdp: { type: 'answer', sdp: 'v=0 test-answer' } });
    const receivedAnswer = await answerPromise;
    expect(receivedAnswer.sdp.type).toBe('answer');

    sockA.disconnect();
    sockB.disconnect();

    // Blocking stops future room creation between A and B
    const blk = await request(app)
      .post('/api/v1/connect/blocks')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ blockedUserId: String(citizenA._id), reason: 'Test block' });
    expect(blk.status).toBe(201);

    const blockedRoom = await request(app)
      .post('/api/v1/connect/rooms')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        type: 'one_to_one',
        title: 'Should Fail',
        participantIds: [String(citizenB._id)],
      });
    expect(blockedRoom.status).toBe(403);
    expect(blockedRoom.body.error.code).toBe('BLOCKED_PARTICIPANT');
  });
});
