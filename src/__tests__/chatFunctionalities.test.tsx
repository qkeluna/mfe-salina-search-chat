import UserChat from '@/components/customs/Chat/UserChat';
import { render, screen } from '@testing-library/react';
import { vi, describe, expect } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import BotChat from '@/components/customs/Chat/BotChat';
import { QueryClientProvider, WebsocketProvider } from '@/providers';
import ActivityTrackerItem from '@/components/customs/Sidebar/ActivitySidebar/ActivityTrackerItem';
import { renderHook, act } from '@testing-library/react-hooks';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import MessageBar from '@/components/customs/Chat/MessageBar';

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

  it('displays FileCard when file is present', () => {
    const mockFile = {
      file_id: 'file-123',
      file_name: 'test-document.pdf',
      file_type: 'application/pdf',
      file_size: 630129,
    };

    render(
      <WebsocketProvider>
        <BrowserRouter>
          <UserChat
            message="Here's a file"
            id="15"
            isLoading={false}
            file={[mockFile]}
          />
        </BrowserRouter>
        ,
      </WebsocketProvider>,
    );

    expect(screen.getByText('test-document.pdf')).toBeInTheDocument();
    expect(screen.getByText('• 0.60MB')).toBeInTheDocument();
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

  it('displays suggested replies when provided', () => {
    const handleQuery = vi.fn();
    render(
      <QueryClientProvider>
        <BrowserRouter>
          <BotChat
            message="How can I help?"
            id="17"
            suggestedReplies={['Tell me more', 'No thanks']}
            handleQuery={handleQuery}
          />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByText('Tell me more')).toBeInTheDocument();
    expect(screen.getByText('No thanks')).toBeInTheDocument();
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

  it('displays message date when createdDate is provided', () => {
    const testDate = '2025-03-03T03:12:27.382000';

    render(
      <QueryClientProvider>
        <BrowserRouter>
          <BotChat message="Message with date" id="18" createdDate={testDate} />
          ,
        </BrowserRouter>
        ,
      </QueryClientProvider>,
    );

    const dateElement = screen.getByText('1 day ago');
    expect(dateElement).toBeInTheDocument();
  });
});

// MessageBar
describe('MessageBar Component', () => {
  it('disable buttons if bot is currently typing', () => {
    const handleQuery = vi.fn();
    const setMessages = vi.fn();
    const refetch = vi.fn();
    const refetchChatroom = vi.fn();

    render(
      <QueryClientProvider>
        <BrowserRouter>
          <MessageBar
            handleQuery={handleQuery}
            setMessages={setMessages}
            id="1"
            refetch={refetch}
            refetchChatroom={refetchChatroom}
            progressLoading={false}
            isBotTyping
          />
        </BrowserRouter>
        ,
      </QueryClientProvider>,
    );

    expect(screen.getByTestId('context-clear-button-chatroom')).toBeDisabled();
    expect(screen.getByTestId('send-button-chatroom')).toBeDisabled();
    expect(screen.getByTestId('mic-button-chatroom')).toBeDisabled();
    expect(screen.getByTestId('source-button-chatroom')).toBeDisabled();
    expect(screen.getByTestId('attachments-button-chatroom')).toBeDisabled();
    expect(screen.getByTestId('add-agents-button-chatroom')).toBeDisabled();
    expect(screen.getByTestId('open-menu-button-chatroom')).toBeDisabled();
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
