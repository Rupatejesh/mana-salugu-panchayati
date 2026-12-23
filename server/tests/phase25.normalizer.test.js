import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import {
  numberToTelugu,
  yearToTelugu,
  dateToTelugu,
  legalRefToTelugu,
  ordinalToTelugu,
} from '../src/modules/ai/teluguNumbers.js';
import {
  normalizeTeluguSpeechText,
  savePronunciationDictionary,
} from '../src/modules/ai/teluguSpeechNormalizer.js';
import { getPiperTtsStatus } from '../src/modules/ai/ttsProvider.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cases = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'pronunciationCases.json'), 'utf8')
);
const app = createApp();

describe('Voice Lab v5 — Telugu Speech Normalization Engine & 120 Test Cases', () => {
  it('contains at least 100 representative pronunciation test cases', () => {
    expect(cases.length).toBeGreaterThanOrEqual(100);
  });

  it('passes all 120 representative Telugu pronunciation normalization test cases', () => {
    const failures = [];
    for (const tc of cases) {
      const res = normalizeTeluguSpeechText(tc.input);
      // Never mutate original display text
      expect(res.originalText).toBe(tc.input);
      for (const expected of tc.expectContains) {
        if (!res.normalizedText.includes(expected)) {
          failures.push(`${tc.id} (${tc.input}): expected "${expected}" inside "${res.normalizedText}"`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('converts Indian numbers, years, dates, ordinals & legal refs accurately to Telugu words', () => {
    expect(numberToTelugu(0)).toBe('సున్నా');
    expect(numberToTelugu(18)).toBe('పద్దెనిమిది');
    expect(numberToTelugu(100)).toBe('వంద');
    expect(numberToTelugu(1500)).toBe('వెయ్యి ఐదు వందల'.replace('వందల', 'వందలు'));
    expect(numberToTelugu(100000)).toBe('ఒకటి లక్ష');
    expect(yearToTelugu(1970)).toBe('పందొమ్మిది వందల డెబ్బై');
    expect(yearToTelugu(2026)).toBe('రెండు వేల ఇరవై ఆరు');
    expect(dateToTelugu(23, 12, 2026)).toBe('ఇరవై మూడు డిసెంబర్ రెండు వేల ఇరవై ఆరు');
    expect(ordinalToTelugu(5)).toBe('ఐదవ');
    expect(legalRefToTelugu('244(1)')).toBe('రెండు వందల నలభై నాలుగు, ఉప విభాగం ఒకటి');
    expect(legalRefToTelugu('3(1)(a)')).toBe('మూడు, ఉప విభాగం ఒకటి, క్లాజ్ ఏ');
  });

  it('exposes /tts/dictionary and /tts/preview-normalization without mutating original text', async () => {
    const dictRes = await request(app).get('/api/v1/ai/tts/dictionary');
    expect(dictRes.status).toBe(200);
    expect(dictRes.body.data.totalEntries).toBeGreaterThanOrEqual(80);
    expect(dictRes.body.data.categories).toContain('laws');
    expect(dictRes.body.data.categories).toContain('difficult_telugu');

    const input = 'PESA Act, 1996 మరియు Regulation 1/70 — Salugu GP లో ₹1,500 సహాయం.';
    const prev = await request(app)
      .post('/api/v1/ai/tts/preview-normalization')
      .send({ text: input });
    expect(prev.status).toBe(200);
    expect(prev.body.data.originalText).toBe(input);
    expect(prev.body.data.normalizedText).toContain('పెసా');
    expect(prev.body.data.normalizedText).toContain('ఒకటి బై డెబ్బై');
    expect(prev.body.data.normalizedText).toContain('సలుగు');
    expect(prev.body.data.normalizedText).toContain('వెయ్యి ఐదు వందల రూపాయలు');
    expect(prev.body.data.changes.length).toBeGreaterThanOrEqual(4);
  });

  it('blocks dictionary editing in production environment', () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      expect(() => savePronunciationDictionary({ entries: [] })).toThrow(/production/i);
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
  });

  it('supports rawMode (before) vs normalized (after) headers on /tts/synthesize', async () => {
    if (!getPiperTtsStatus().available) return;
    const sample = 'PESA Act, 1996 మరియు Regulation 1/70 గురించి తెలుసుకోండి.';
    const beforeRes = await request(app)
      .post('/api/v1/ai/tts/synthesize')
      .send({ text: sample, voice: 'padmavathi', speed: 0.95, sentenceSilence: 0.35, rawMode: true });
    expect(beforeRes.status).toBe(200);
    expect(beforeRes.headers['x-tts-raw-mode']).toBe('true');
    expect(beforeRes.headers['x-tts-rules-applied']).toBe('0');

    const afterRes = await request(app)
      .post('/api/v1/ai/tts/synthesize')
      .send({ text: sample, voice: 'padmavathi', speed: 0.95, sentenceSilence: 0.35, rawMode: false });
    expect(afterRes.status).toBe(200);
    expect(afterRes.headers['x-tts-raw-mode']).toBe('false');
    expect(Number(afterRes.headers['x-tts-rules-applied'])).toBeGreaterThanOrEqual(3);
  }, 15000);
});
