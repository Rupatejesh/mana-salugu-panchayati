import { describe, it, expect } from 'vitest';
import en from '../src/locales/en.json';
import te from '../src/locales/te.json';

function flattenKeys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return flattenKeys(value, path);
    }
    return [path];
  });
}

describe('Bilingual localization parity (EN ↔ TE)', () => {
  it('defines matching non-empty keys in both English and Telugu', () => {
    const enKeys = flattenKeys(en).sort();
    const teKeys = flattenKeys(te).sort();
    expect(teKeys).toEqual(enKeys);

    const checkNonEmpty = (obj, path = '') => {
      for (const [k, v] of Object.entries(obj)) {
        const next = path ? `${path}.${k}` : k;
        if (typeof v === 'object' && v !== null) checkNonEmpty(v, next);
        else expect(String(v).trim().length, `Empty value at ${next}`).toBeGreaterThan(0);
      }
    };
    checkNonEmpty(en);
    checkNonEmpty(te);
  });
});
