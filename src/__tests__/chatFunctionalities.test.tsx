import BotChat from '@/components/customs/Chat/BotChat';
import UserChat from '@/components/customs/Chat/UserChat';
import ActivityTrackerItem from '@/components/customs/Sidebar/ActivitySidebar/ActivityTrackerItem';
import { QueryClientProvider } from '@/providers';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { render, screen } from '@testing-library/react';
import { act, renderHook } from '@testing-library/react-hooks';
import { BrowserRouter } from 'react-router-dom';
import { describe, expect, vi } from 'vitest';

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

// UserChat
describe('UserChat component', () => {
  it('renders user message with correct content', () => {
    render(
      <BrowserRouter>
        <UserChat message="Hello world!" id="12" isLoading={false} />
      </BrowserRouter>,
    );
    expect(screen.getByText('Hello world!')).toBeInTheDocument();
  });

  it('displays MessageActions when file is not present', () => {
    const mockHandleDeleteChat = vi.fn();
    const mockHandleChatFeedback = vi.fn();

    render(
      <BrowserRouter>
        <UserChat
          message="This is a normal chat."
          id="0001"
          isLoading={false}
          handleChatFeedback={mockHandleChatFeedback}
          handleDeleteChat={mockHandleDeleteChat}
          pairIndex={2}
        />
        ,
      </BrowserRouter>,
    );

    const deleteButton = document.getElementById('trash-chat-button-chatroute');
    expect(deleteButton).not.toBeNull();
  });
});

// BotChat
describe('BotChat component', () => {
  it('renders LazyLoader when message is empty', () => {
    render(
      <QueryClientProvider>
        <BrowserRouter>
          <BotChat message="" id="1" />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByTestId('lazy-loader')).toBeInTheDocument();
  });

  it('renders bot message with correct content', () => {
    render(
      <QueryClientProvider>
        <BrowserRouter>
          <BotChat message="I am Salina." id="1234" />
        </BrowserRouter>
        ,
      </QueryClientProvider>,
    );
    expect(screen.getByText('I am Salina.')).toBeInTheDocument();
  });

  it('renders markdown formatting correctly', () => {
    render(
      <QueryClientProvider>
        <BrowserRouter>
          <BotChat message="**Bold text** and *italic text*" id="16" />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    const boldElement = screen.getByText('Bold text');
    expect(boldElement.tagName).toBe('STRONG');

    const italicElement = screen.getByText('italic text');
    expect(italicElement.tagName).toBe('EM');
  });

  it('renders markdown formatting for inline code correctly', () => {
    render(
      <QueryClientProvider>
        <BrowserRouter>
          <BotChat message="`this is an inline code`" id="17" />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    const boldElement = screen.getByText('this is an inline code');
    expect(boldElement.tagName).toBe('CODE');
  });

  it('renders ImagePulseLoader when message and imageUrl are empty', () => {
    const { result } = renderHook(() =>
      useMainStore(['generateImage', 'setGenerateImage']),
    );

    act(() => {
      result.current.setGenerateImage(true);
    });

    render(
      <QueryClientProvider>
        <BrowserRouter>
          <BotChat message="" id="1" imageUrl="" />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByTestId('image-pulse-loader')).toBeInTheDocument();
  });

  it('displays image when imageUrl is provided', () => {
    render(
      <QueryClientProvider>
        <BrowserRouter>
          <BotChat
            message=""
            id="18"
            imageUrl="https://example.com/image.jpg"
            imageErrorMsg=""
          />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('displays image expired message when imageIsExpired is true', () => {
    const { result } = renderHook(() =>
      useChatStore(['isImageExpired', 'setIsImageExpired']),
    );

    act(() => {
      result.current.setIsImageExpired(true);
    });

    render(
      <QueryClientProvider>
        <BrowserRouter>
          <BotChat
            message=""
            id="18"
            imageUrl="https://example.com/image.jpg"
            imageErrorMsg=""
          />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByText('Image expired')).toBeInTheDocument();
  });
});

// ActivityTrackerItem
describe('ActivityTrackerItem Component', () => {
  it('renders source information correctly', () => {
    const source = {
      url: 'https://example.com',
      website_name: 'Example Website',
    };

    render(
      <BrowserRouter>
        <ActivityTrackerItem source={source} />
      </BrowserRouter>,
    );

    expect(screen.getByText('Example Website')).toBeInTheDocument();
  });

  it('renders query information correctly', () => {
    const query = {
      queryText: 'What is React?',
      index: 0,
    };

    render(
      <BrowserRouter>
        <ActivityTrackerItem query={query} />
      </BrowserRouter>,
    );

    expect(screen.getByText('What is React?')).toBeInTheDocument();
  });
});
