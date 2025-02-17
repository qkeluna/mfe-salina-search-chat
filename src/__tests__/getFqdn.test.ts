import { getFqdn, getImageUrl } from '@/lib/helpers/getFqdn';

describe('getFqdn', () => {
  it('should extract FQDN from various URL formats', () => {
    const testCases = [
      { input: 'https://example.com/path', expected: 'example.com' },
      { input: 'http://www.example.com', expected: 'example.com' },
      { input: 'example.com/path?query=1', expected: 'example.com' },
      { input: 'www.example.com', expected: 'example.com' },
      { input: 'invalid-url', expected: 'invalid-url' },
    ];

    testCases.forEach(({ input, expected }) => {
      expect(getFqdn(input)).toBe(expected);
    });
  });
});

describe('getImageUrl', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'location', {
      value: { origin: 'https://test.com' },
      writable: true,
    });
  });

  it('should generate correct image URL with encoded parameters', () => {
    const url = 'https://example.com/image.jpg';
    const token = 'test-token';
    const expected =
      'https://test.com/resources/u/r/load/?url=https%3A%2F%2Fexample.com%2Fimage.jpg&token=test-token';

    expect(getImageUrl(url, token)).toBe(expected);
  });
});
