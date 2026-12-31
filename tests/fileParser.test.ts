/**
 * Tests for report-type detection and file support.
 */
import { describe, expect, it } from 'vitest';
import { detectFileType } from '../src/lib/fileParser';
import { getFileExtension, getFileFormatLabel, isFileSupported } from '../src/lib/fileSupport';

/** detectFileType only reads column keys, so partial rows are fine at runtime. */
const detect = (rows: Record<string, string>[]) => detectFileType(rows as never);

describe('detectFileType', () => {
  it('detects a sales report from GMV and final sale columns', () => {
    const rows = [{ 'SKU ID': 'A', 'Category': 'C', 'Order Date': '2026-08-01', 'Gross Units': '1', 'GMV': '100', 'Final Sale Units': '1', 'Final Sale Amount': '100' }];
    expect(detect(rows)).toBe('sales');
  });

  it('detects a return report from return-specific columns', () => {
    const rows = [{ 'SKU': 'A', 'Product': 'P', 'Return Type': 'Courier Return', 'Return Reason': 'R', 'Return Status': 'S', 'Return Requested Date': '2026-08-01' }];
    expect(detect(rows)).toBe('returns');
  });

  it('defaults to sales for empty data', () => {
    expect(detect([])).toBe('sales');
  });

  it('uses the tie-breaker: return reason without GMV → returns', () => {
    const rows = [{ 'Return Reason': 'R', 'Something': 'x' }];
    expect(detect(rows)).toBe('returns');
  });

  it('uses the tie-breaker: GMV without return reason → sales', () => {
    const rows = [{ 'GMV': '100', 'Something': 'x' }];
    expect(detect(rows)).toBe('sales');
  });

  it('scores return signatures higher when both are present', () => {
    const rows = [{
      'GMV': '100', 'Gross Units': '1',
      'Return Reason': 'R', 'Return Type': 'Courier Return', 'Return Status': 'S', 'Return Requested Date': '2026-08-01',
    }];
    expect(detect(rows)).toBe('returns');
  });

  it('is case-insensitive on headers', () => {
    const rows = [{ 'gmv': '100', 'gross units': '1', 'FINAL SALE AMOUNT': '100' }];
    expect(detect(rows)).toBe('sales');
  });
});

describe('fileSupport', () => {
  it('extracts lowercase extensions', () => {
    expect(getFileExtension('report.CSV')).toBe('.csv');
    expect(getFileExtension('report.xlsx')).toBe('.xlsx');
    expect(getFileExtension('noext')).toBe('');
  });

  it('formats file format labels', () => {
    expect(getFileFormatLabel('a.csv')).toBe('CSV');
    expect(getFileFormatLabel('a.xlsx')).toBe('XLSX');
    expect(getFileFormatLabel('noext')).toBe('Unknown');
  });

  it('recognizes supported formats', () => {
    const mk = (name: string) => ({ name } as File);
    expect(isFileSupported(mk('a.csv'))).toBe(true);
    expect(isFileSupported(mk('a.xlsx'))).toBe(true);
    expect(isFileSupported(mk('a.xls'))).toBe(true);
    expect(isFileSupported(mk('a.tsv'))).toBe(true);
    expect(isFileSupported(mk('a.pdf'))).toBe(false);
    expect(isFileSupported(mk('a.json'))).toBe(false);
  });
});
