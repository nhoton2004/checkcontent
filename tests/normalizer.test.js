import { describe, it, expect } from 'vitest';
import { normalizeText } from '../services/textNormalizer.js';

describe('Text Normalizer', () => {
  it('should lowercase input text', () => {
    const { normalizedText } = normalizeText('HELLO WORLD');
    expect(normalizedText).toBe('hello world');
  });

  it('should strip zero-width characters and maintain correct mappings', () => {
    const text = 'H\u200Be\u200Cl\u200Dl\u200Do\uFEFF World';
    const { normalizedText, mapIndex } = normalizeText(text);
    
    expect(normalizedText).toBe('hello world');
    // 'hello world' is 11 characters.
    // mapIndex[0] ('h') is 0
    // mapIndex[1] ('e') is 2 (skips \u200B at index 1)
    expect(mapIndex[0]).toBe(0);
    expect(mapIndex[1]).toBe(2);
  });

  it('should collapse multiple whitespaces', () => {
    const { normalizedText } = normalizeText('hello   world  test');
    expect(normalizedText).toBe('hello world test');
  });

  it('should replace single-word teencode tokens', () => {
    const { normalizedText } = normalizeText('c4m k3t g1ảm câ n');
    // Note: 'câ n' is tokenized as 'câ' and 'n'. If not in map, it stays.
    // 'c4m' -> 'cam', 'k3t' -> 'ket', 'g1ảm' -> 'giam'
    expect(normalizedText).toContain('cam');
    expect(normalizedText).toContain('ket');
    expect(normalizedText).toContain('giam');
  });

  it('should map teencodes with dots', () => {
    const { normalizedText } = normalizeText('z.a.l.o');
    expect(normalizedText).toBe('zalo');
  });

  it('should map coordinates back to original text accurately', () => {
    const text = 'Mua c4m k3t tại đây';
    const { normalizedText, mapIndex } = normalizeText(text);

    // normalizedText: "mua cam ket tai day"
    // "cam" is at normalized index 4, length 3.
    const startNorm = normalizedText.indexOf('cam');
    const endNorm = startNorm + 3;

    const startOrig = mapIndex[startNorm];
    const endOrig = mapIndex[endNorm - 1] + 1;

    expect(text.substring(startOrig, endOrig)).toBe('c4m');
  });
});
