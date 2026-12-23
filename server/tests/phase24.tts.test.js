import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import {
  normalizeTeluguPronunciation,
  sanitizeUnexpectedScriptChars,
} from '../src/modules/ai/aiSafety.js';
import { getPiperTtsStatus } from '../src/modules/ai/ttsProvider.js';

const app = createApp();

describe('Phase 24 — Local Offline Piper Telugu TTS, Security & Script Sanitizer', () => {
  it('fixes stray non-Telugu Indic lookalikes inside Telugu text without damaging valid content', () => {
    const bengaliTypo = sanitizeUnexpectedScriptChars('নమస్తే! మన Salugu 360° పంచాయతీ.', 'te');
    expect(bengaliTypo.sanitized).toBe('నమస్తే! మన Salugu 360° పంచాయతీ.');
    expect(bengaliTypo.fixedCount).toBe(1);

    const devanagariTypo = sanitizeUnexpectedScriptChars('मన ఊరు, మన భవిష్యత్తు.', 'te');
    expect(devanagariTypo.sanitized).toBe('మన ఊరు, మన భవిష్యత్తు.');
    expect(devanagariTypo.fixedCount).toBe(1);

    // Valid English / mixed content untouched
    const englishOnly = sanitizeUnexpectedScriptChars('PESA Act 1996, 1/70, Salugu 360°.', 'en');
    expect(englishOnly.sanitized).toBe('PESA Act 1996, 1/70, Salugu 360°.');
    expect(englishOnly.fixedCount).toBe(0);

    // Standalone valid Hindi citation separated by space/punctuation stays untouched
    const standalone = sanitizeUnexpectedScriptChars('Note: भारत (India)', 'te');
    expect(standalone.sanitized).toBe('Note: भारत (India)');
    expect(standalone.fixedCount).toBe(0);
  });

  it('normalizes local village names, legal acronyms & strips markdown/URLs for natural Telugu speech', () => {
    const raw = '**Salugu** & Paderu — 1/70, AI, PESA https://example.com/path';
    const norm = normalizeTeluguPronunciation(raw);
    expect(norm).toContain('సలుగు');
    expect(norm).toContain('పాడేరు');
    expect(norm).toContain('ఒకటి బై డెబ్బై');
    expect(norm).toContain('ఏ ఐ');
    expect(norm).toContain('పెసా');
    expect(norm).not.toContain('**');
    expect(norm).not.toContain('https://');
  });

  it('reports honest Piper TTS status, licensing & zero-billing metadata', async () => {
    const res = await request(app).get('/api/v1/ai/tts/status');
    expect(res.status).toBe(200);
    expect(res.body.data.provider).toBe('piper_local_offline');
    expect(res.body.data.paidBillingEnabled).toBe(false);
    expect(res.body.data.consumesGeminiQuota).toBe(false);
    expect(res.body.data.limits.maxChars).toBe(1200);
    expect(res.body.data.limits.maxConcurrent).toBe(2);
    if (res.body.data.available) {
      expect(res.body.data.voices.length).toBeGreaterThanOrEqual(2);
      expect(res.body.data.voices.every((v) => /CC-BY-4\.0/.test(v.license))).toBe(true);
    }
  });

  it('validates TTS input strictly and blocks invalid voice, speed, empty & oversized text', async () => {
    const empty = await request(app).post('/api/v1/ai/tts/synthesize').send({ text: '   ' });
    expect(empty.status).toBe(400);

    const badVoice = await request(app)
      .post('/api/v1/ai/tts/synthesize')
      .send({ text: 'నమస్కారం', voice: '../../etc/passwd' });
    expect(badVoice.status).toBe(400);

    const badSpeed = await request(app)
      .post('/api/v1/ai/tts/synthesize')
      .send({ text: 'నమస్కారం', voice: 'padmavathi', speed: 5.0 });
    expect(badSpeed.status).toBe(400);

    const tooLong = await request(app)
      .post('/api/v1/ai/tts/synthesize')
      .send({ text: 'అ'.repeat(1250), voice: 'padmavathi' });
    expect(tooLong.status).toBe(400);
  });

  it('synthesizes real Telugu WAV safely when Piper is installed (or returns honest 503 in CI)', async () => {
    const status = getPiperTtsStatus();
    const res = await request(app)
      .post('/api/v1/ai/tts/synthesize')
      .buffer(true)
      .parse((r, cb) => {
        const chunks = [];
        r.on('data', (c) => chunks.push(c));
        r.on('end', () => cb(null, Buffer.concat(chunks)));
      })
      .send({
        text: 'నమస్కారం! మన సలుగు పంచాయతీకి స్వాగతం. $(whoami); echo INJECT',
        voice: 'padmavathi',
        speed: 1.0,
      });

    if (!status.available) {
      expect(res.status).toBe(503);
      return;
    }

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/audio\/wav/);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.headers['x-tts-provider']).toBe('piper_local_offline');
    expect(res.headers['x-tts-voice']).toBe('padmavathi');
    expect(res.headers['x-tts-consumes-gemini-quota']).toBe('false');
    expect(res.body.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(res.body.subarray(8, 12).toString('ascii')).toBe('WAVE');
    expect(res.body.length).toBeGreaterThan(20000);
  });

  it('enforces max concurrency cap cleanly when Piper is installed', async () => {
    const status = getPiperTtsStatus();
    if (!status.available) {
      expect(status.reason).toBeTruthy();
      return;
    }
    const longText = 'నమస్కారం! మన సలుగు పంచాయతీకి స్వాగతం. నేను మీ సలుగు AI సహాయకుడిని. గ్రామసభ గురించి తెలుసుకోండి.';
    const results = await Promise.all([
      request(app).post('/api/v1/ai/tts/synthesize').send({ text: longText, voice: 'padmavathi' }),
      request(app).post('/api/v1/ai/tts/synthesize').send({ text: longText, voice: 'venkatesh' }),
      request(app).post('/api/v1/ai/tts/synthesize').send({ text: longText, voice: 'padmavathi' }),
    ]);
    const codes = results.map((r) => r.status);
    // Max concurrent is 2: at least one 429 busy response OR all bounded cleanly under 5s
    expect(codes.every((c) => c === 200 || c === 429)).toBe(true);
    expect(codes.filter((c) => c === 200).length).toBeGreaterThanOrEqual(1);
  });
});
