import { describe, it, vi, expect } from 'vitest';
import { toast } from '@/components/ui/use-toast';
import { copyText } from '@/lib/helpers/copyText';

vi.mock('@/components/ui/use-toast', () => ({
  toast: vi.fn(),
}));

describe('copyText', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('uses clipboard API when available', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    await copyText('Hello, World!', 'Custom description');

    expect(writeTextMock).toHaveBeenCalledWith('Hello, World!');
    expect(toast).toHaveBeenCalledWith({
      variant: 'success',
      title: expect.any(String),
      description: 'Custom description',
    });
  });
});
