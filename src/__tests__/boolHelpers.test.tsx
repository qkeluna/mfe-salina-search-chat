import { containsKeywords } from '@/lib/helpers/boolHelpers';
import { describe, expect, it } from 'vitest';

describe('boolHelpers', () => {
  describe('containsKeywords', () => {
    it('returns true if title contains any of the keywords', () => {
      expect(containsKeywords('This is a test', ['test'])).toBe(true);
    });

    it('returns false if title does not contain any of the keywords', () => {
      expect(containsKeywords('This is a test', ['example'])).toBe(false);
    });

    it('handles multiple keyword groups', () => {
      expect(containsKeywords('This is a test', ['example'], ['test'])).toBe(
        true,
      );
    });
  });
});
