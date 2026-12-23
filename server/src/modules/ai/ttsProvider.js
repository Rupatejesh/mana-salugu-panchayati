import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { normalizeTeluguSpeechText } from './teluguSpeechNormalizer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Isolated local TTS runtime (strictly Git-ignored; optional at runtime).
const TTS_RUNTIME_DIR = path.resolve(__dirname, '../../../tts-runtime');
const PIPER_BIN_DIR = path.join(TTS_RUNTIME_DIR, 'piper');
const PIPER_EXE =
  process.platform === 'win32'
    ? path.join(PIPER_BIN_DIR, 'piper.exe')
    : path.join(PIPER_BIN_DIR, 'piper');

export const PIPER_VOICES = Object.freeze({
  padmavathi: Object.freeze({
    id: 'padmavathi',
    label: { en: 'Padmavathi (Female · Telugu)', te: 'పద్మావతి (మహిళ · తెలుగు)' },
    gender: 'female',
    locale: 'te-IN',
    quality: 'medium',
    sampleRate: 22050,
    modelPath: path.join(
      TTS_RUNTIME_DIR,
      'models',
      'padmavathi',
      'te_IN-padmavathi-medium.onnx'
    ),
    configPath: path.join(
      TTS_RUNTIME_DIR,
      'models',
      'padmavathi',
      'te_IN-padmavathi-medium.onnx.json'
    ),
    license: 'Dataset/Model: IndicVoices-R (CC-BY-4.0); Piper Engine (2023.11.14-2): MIT; bundled espeak-ng: GPL-3.0',
  }),
  venkatesh: Object.freeze({
    id: 'venkatesh',
    label: { en: 'Venkatesh (Male · Telugu)', te: 'వెంకటేష్ (పురుషుడు · తెలుగు)' },
    gender: 'male',
    locale: 'te-IN',
    quality: 'medium',
    sampleRate: 22050,
    modelPath: path.join(
      TTS_RUNTIME_DIR,
      'models',
      'venkatesh',
      'te_IN-venkatesh-medium.onnx'
    ),
    configPath: path.join(
      TTS_RUNTIME_DIR,
      'models',
      'venkatesh',
      'te_IN-venkatesh-medium.onnx.json'
    ),
    license: 'Dataset/Model: IndicVoices-R (CC-BY-4.0); Piper Engine (2023.11.14-2): MIT; bundled espeak-ng: GPL-3.0',
  }),
});

const MAX_CONCURRENT = 2;
const SYNTH_TIMEOUT_MS = 15000;
const MAX_AUDIO_BYTES = 8 * 1024 * 1024; // 8 MB hard safety cap per utterance

let activeJobs = 0;

export function getPiperTtsStatus() {
  const binaryExists = fs.existsSync(PIPER_EXE);
  const availableVoices = Object.values(PIPER_VOICES)
    .filter((v) => fs.existsSync(v.modelPath) && fs.existsSync(v.configPath))
    .map((v) => ({
      id: v.id,
      label: v.label,
      gender: v.gender,
      locale: v.locale,
      quality: v.quality,
      sampleRate: v.sampleRate,
      license: v.license,
    }));

  const available = binaryExists && availableVoices.length > 0;
  return {
    provider: 'piper_local_offline',
    available,
    reason: !binaryExists
      ? 'piper_runtime_not_installed'
      : availableVoices.length === 0
        ? 'telugu_models_missing'
        : 'ready',
    engineVersion: binaryExists ? '2023.11.14-2' : null,
    paidBillingEnabled: false,
    consumesGeminiQuota: false,
    offline: true,
    voices: availableVoices,
    limits: {
      maxChars: 1200,
      maxConcurrent: MAX_CONCURRENT,
      activeJobs,
      timeoutMs: SYNTH_TIMEOUT_MS,
      speedMin: 0.7,
      speedMax: 1.4,
      sentenceSilenceMin: 0.0,
      sentenceSilenceMax: 1.0,
      defaultSentenceSilence: 0.35,
    },
    deploymentNote:
      'Local Piper runtime is optional and NOT bundled in Git. Hosted Vercel/Render deployments require either a dedicated TTS container/worker or browser/Bhashini fallback.',
  };
}

/**
 * Safely synthesizes Telugu speech to a WAV Buffer using an isolated local Piper executable.
 * - shell: false (strictly immune to command injection)
 * - text delivered solely over UTF-8 stdin
 * - fixed allowlisted binary & model paths (no path traversal possible)
 * - bounded concurrency, timeout & output size
 * - temp output file ALWAYS cleaned up in finally block
 */
export async function synthesizeTeluguSpeech({
  text,
  voice = 'padmavathi',
  speed = 1.0,
  sentenceSilence = 0.35,
  rawMode = false,
}) {
  const meta = PIPER_VOICES[voice];
  if (!meta) {
    const err = new Error('INVALID_VOICE');
    err.code = 'INVALID_VOICE';
    err.status = 400;
    throw err;
  }

  if (!fs.existsSync(PIPER_EXE) || !fs.existsSync(meta.modelPath) || !fs.existsSync(meta.configPath)) {
    const err = new Error('PIPER_UNAVAILABLE');
    err.code = 'PIPER_UNAVAILABLE';
    err.status = 503;
    throw err;
  }

  if (activeJobs >= MAX_CONCURRENT) {
    const err = new Error('TTS_BUSY');
    err.code = 'TTS_BUSY';
    err.status = 429;
    throw err;
  }

  const originalText = String(text || '').trim();
  const norm = rawMode
    ? { originalText, normalizedText: originalText, changes: [], stats: { rulesApplied: 0 } }
    : normalizeTeluguSpeechText(originalText);
  const spokenText = norm.normalizedText;
  if (!spokenText) {
    const err = new Error('EMPTY_TEXT');
    err.code = 'EMPTY_TEXT';
    err.status = 400;
    throw err;
  }

  // Piper uses length_scale (lower = faster, higher = slower) and --sentence_silence (seconds).
  const safeSpeed = Math.max(0.7, Math.min(1.4, Number(speed) || 1.0));
  const lengthScale = Number((1 / safeSpeed).toFixed(3));
  const safeSilence = Math.max(0.0, Math.min(1.0, Number(sentenceSilence ?? 0.35)));
  const tempWav = path.join(os.tmpdir(), `salugu-tts-${crypto.randomUUID()}.wav`);
  const startedAt = Date.now();
  activeJobs += 1;

  try {
    await new Promise((resolve, reject) => {
      let settled = false;
      let stderrBuf = '';

      const child = spawn(
        PIPER_EXE,
        [
          '--model',
          meta.modelPath,
          '--config',
          meta.configPath,
          '--length_scale',
          String(lengthScale),
          '--sentence_silence',
          String(safeSilence),
          '--output_file',
          tempWav,
        ],
        {
          shell: false,
          windowsHide: true,
          cwd: PIPER_BIN_DIR,
          stdio: ['pipe', 'ignore', 'pipe'],
        }
      );

      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          try {
            child.kill('SIGKILL');
          } catch {
            // ignore kill error
          }
          const err = new Error('TTS_TIMEOUT');
          err.code = 'TTS_TIMEOUT';
          err.status = 504;
          reject(err);
        }
      }, SYNTH_TIMEOUT_MS);

      child.stderr.on('data', (chunk) => {
        if (stderrBuf.length < 1024) stderrBuf += chunk.toString('utf8');
      });

      child.on('error', () => {
        clearTimeout(timer);
        if (!settled) {
          settled = true;
          const err = new Error('TTS_EXEC_ERROR');
          err.code = 'TTS_EXEC_ERROR';
          err.status = 500;
          reject(err);
        }
      });

      child.on('close', (code) => {
        clearTimeout(timer);
        if (settled) return;
        settled = true;
        if (code !== 0) {
          const err = new Error('TTS_SYNTH_FAILED');
          err.code = 'TTS_SYNTH_FAILED';
          err.status = 500;
          err.detail = stderrBuf.slice(0, 200);
          reject(err);
          return;
        }
        resolve();
      });

      child.stdin.on('error', () => {
        // Handled by close/error listeners
      });
      child.stdin.end(spokenText, 'utf8');
    });

    const stat = await fs.promises.stat(tempWav);
    if (!stat.isFile() || stat.size < 44 || stat.size > MAX_AUDIO_BYTES) {
      const err = new Error('TTS_INVALID_OUTPUT');
      err.code = 'TTS_INVALID_OUTPUT';
      err.status = 500;
      throw err;
    }

    const buffer = await fs.promises.readFile(tempWav);
    // Validate RIFF/WAVE header before returning audio bytes.
    if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WAVE') {
      const err = new Error('TTS_INVALID_WAV');
      err.code = 'TTS_INVALID_WAV';
      err.status = 500;
      throw err;
    }

    return {
      buffer,
      voice: meta.id,
      locale: meta.locale,
      sampleRate: meta.sampleRate,
      bytes: buffer.length,
      latencyMs: Date.now() - startedAt,
      normalizedChars: spokenText.length,
      rawMode: Boolean(rawMode),
      rulesApplied: norm.stats?.rulesApplied || 0,
      sentenceSilence: safeSilence,
    };
  } finally {
    activeJobs = Math.max(0, activeJobs - 1);
    await fs.promises.unlink(tempWav).catch(() => {});
  }
}
