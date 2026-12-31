/**
 * Tests for the export engine's formula-injection protection and CSV building.
 */
import { describe, expect, it } from 'vitest';
import { sanitizeCsvCell, toCsv } from '../src/lib/export';

describe('sanitizeCsvCell — formula injection protection', () => {
  it('prefixes dangerous leading characters with an apostrophe', () => {
    expect(sanitizeCsvCell('=SUM(A1:A9)')).toBe("'=SUM(A1:A9)");
    expect(sanitizeCsvCell('+cmd')).toBe("'+cmd");
    expect(sanitizeCsvCell('-2+3')).toBe("'-2+3");
    expect(sanitizeCsvCell('@SUM')).toBe("'@SUM");
    expect(sanitizeCsvCell('\ttab')).toBe("'\ttab");
  });

  it('leaves safe values untouched', () => {
    expect(sanitizeCsvCell('SKU-123')).toBe('SKU-123');
    expect(sanitizeCsvCell('1234.5')).toBe('1234.5');
    expect(sanitizeCsvCell('')).toBe('');
    expect(sanitizeCsvCell(null)).toBe('');
    expect(sanitizeCsvCell(undefined)).toBe('');
  });

  it('handles numbers', () => {
    expect(sanitizeCsvCell(50000)).toBe('50000');
  });
});

describe('toCsv', () => {
  it('joins rows with CRLF and escapes quotes', () => {
    const csv = toCsv([['a', 'b'], ['c,d', 'e"f']]);
    expect(csv).toBe('a,b\r\n"c,d","e""f"');
  });

  it('applies sanitization through the pipeline', () => {
    const csv = toCsv([['=1+1', 'safe']]);
    expect(csv).toBe("'=1+1,safe");
  });
});
