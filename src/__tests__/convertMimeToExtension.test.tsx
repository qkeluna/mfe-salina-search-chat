import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { describe, expect, it } from 'vitest';

describe('convertMimeToExtension', () => {
  it('converts known mime types to extensions', () => {
    expect(convertMimeToExtension('application/pdf')).toBe('PDF');
    expect(convertMimeToExtension('application/msword')).toBe('DOC');
    expect(
      convertMimeToExtension(
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ),
    ).toBe('DOCX');
    expect(convertMimeToExtension('application/vnd.ms-powerpoint')).toBe('PPT');
    expect(
      convertMimeToExtension(
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      ),
    ).toBe('PPTX');
    expect(convertMimeToExtension('application/vnd.ms-excel')).toBe('XLS');
    expect(
      convertMimeToExtension(
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ),
    ).toBe('XLSX');
    expect(convertMimeToExtension('audio/mpeg')).toBe('MP3');
    expect(convertMimeToExtension('text/plain')).toBe('TXT');
    expect(convertMimeToExtension('text/csv')).toBe('CSV');
    expect(convertMimeToExtension('video/mp4')).toBe('MP4');
  });

  it('returns the original mime type for unknown types', () => {
    expect(convertMimeToExtension('unknown/type')).toBe('unknown/type');
  });
});
