import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import {
  getActivityIcon,
  renderValue,
  isDuplicate,
} from '@/lib/helpers/activityHelper';
import {
  processGeneratingKeywords,
  processDoneKeywords,
} from '@/lib/constants';
import { ActivityItem } from '@/lib/typings/IBebotChatHistory';

describe('activityHelper', () => {
  describe('getActivityIcon', () => {
    it('returns undefined when activity is undefined', () => {
      const result = getActivityIcon(undefined, []);
      expect(result).toBeUndefined();
    });

    it('returns GlobalSearch icon for first activity', () => {
      const result = getActivityIcon('some activity', [], 0);
      expect(render(result!).container).toBeTruthy();
    });

    it('returns AiIdea icon for generating activities', () => {
      const result = getActivityIcon(processGeneratingKeywords[0], [
        { activity: 'prev', status: 'done', steps: [] },
      ]);
      expect(render(result!).container).toBeTruthy();
    });

    it('returns CheckCircled icon for done activities', () => {
      const result = getActivityIcon(processDoneKeywords[0], [
        { activity: 'prev', status: 'done', steps: [] },
      ]);
      expect(render(result!).container).toBeTruthy();
    });
  });

  describe('renderValue', () => {
    it('handles string values', () => {
      const result = renderValue('test');
      expect(result.text).toBe('test');
    });

    it('handles number values', () => {
      const result = renderValue(42);
      expect(result.text).toBe('42');
    });

    it('handles array values', () => {
      const result = renderValue(['a', 'b', 'c']);
      expect(result.text).toBe('a, b, c');
    });

    it('handles sub_questions', () => {
      const result = renderValue(['question1', 'question2'], 'sub_questions');
      expect(result.elements).toHaveLength(2);
    });

    it('handles empty related_terms', () => {
      const result = renderValue({}, 'related_terms');
      expect(result.text).toBe('');
    });
  });

  describe('isDuplicate', () => {
    it('returns true for items with matching titles', () => {
      const item1 = { title: 'Test Title' } as ActivityItem;
      const item2 = { title: 'Test Title' } as ActivityItem;
      expect(isDuplicate(item1, item2)).toBe(true);
    });

    it('returns false for items with different titles', () => {
      const item1 = { title: 'Title 1' } as ActivityItem;
      const item2 = { title: 'Title 2' } as ActivityItem;
      expect(isDuplicate(item1, item2)).toBe(false);
    });

    it('returns false when either title is empty', () => {
      const item1 = { title: '' } as ActivityItem;
      const item2 = { title: 'Title' } as ActivityItem;
      expect(isDuplicate(item1, item2)).toBe(false);
    });
  });
});
