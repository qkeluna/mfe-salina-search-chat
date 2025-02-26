import { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AnimatePresence } from 'framer-motion';

// Define Props Types
type ResizablePanelProps = {
  children: ReactNode;
};

type MockComponentProps = {
  showPdfViewer?: boolean;
  showDocumentChat?: boolean;
  showNotes?: boolean;
  showAgentSidebar?: boolean;
  showFilesSidebar?: boolean;
  chatRoomIdFromParams?: string;
};

// Mock Components
const PdfViewer = () => <div data-testid="pdf-viewer">PDF Viewer</div>;
const ChatWithDocumentChatrooms = () => (
  <div data-testid="chatwithdocs">Chat With Document Chatrooms</div>
);
const TranscriptChat = () => (
  <div data-testid="transcript-chat">Transcript Chat</div>
);
const TranscriptNotes = () => (
  <div data-testid="transcript-notes">Transcript Notes</div>
);
const AgentSidebar = () => <div data-testid="agent-sidebar">Agent Sidebar</div>;
const FilesSidebar = () => <div data-testid="files-sidebar">Files Sidebar</div>;

const ResizablePanel = ({ children }: ResizablePanelProps) => (
  <div>{children}</div>
);

// Mock Component
const MockComponent = ({
  showPdfViewer,
  showDocumentChat,
  showNotes,
  showAgentSidebar,
  showFilesSidebar,
  chatRoomIdFromParams,
}: MockComponentProps) => (
  <>
    {showPdfViewer && (
      <AnimatePresence>
        <ResizablePanel>
          <PdfViewer />
        </ResizablePanel>
      </AnimatePresence>
    )}

    {showDocumentChat && (
      <AnimatePresence>
        {chatRoomIdFromParams ? (
          <ResizablePanel>
            <ChatWithDocumentChatrooms />
          </ResizablePanel>
        ) : (
          <ResizablePanel>
            <TranscriptChat />
          </ResizablePanel>
        )}
      </AnimatePresence>
    )}

    {showNotes && (
      <AnimatePresence>
        <ResizablePanel>
          <TranscriptNotes />
        </ResizablePanel>
      </AnimatePresence>
    )}

    {showAgentSidebar && (
      <AnimatePresence>
        <ResizablePanel>
          <AgentSidebar />
        </ResizablePanel>
      </AnimatePresence>
    )}

    {showFilesSidebar && (
      <AnimatePresence>
        <ResizablePanel>
          <FilesSidebar />
        </ResizablePanel>
      </AnimatePresence>
    )}
  </>
);

// Test visibility of sidebar components based on props
describe('PDF Viewer Visibility', () => {
  it('renders when showPdfViewer is true', () => {
    render(<MockComponent showPdfViewer />);
    expect(screen.getByTestId('pdf-viewer')).toBeInTheDocument();
  });

  it('does not render when showPdfViewer is false', () => {
    render(<MockComponent showPdfViewer={false} />);
    expect(screen.queryByTestId('pdf-viewer')).not.toBeInTheDocument();
  });
});

describe('Transcript Chat Visibility', () => {
  it('renders ChatWithDocumentChatrooms when showDocumentChat is true and chatRoomIdFromParams exists', () => {
    render(
      <MockComponent showDocumentChat chatRoomIdFromParams="182382178939821" />,
    );
    expect(screen.getByTestId('chatwithdocs')).toBeInTheDocument();
  });

  it('renders TranscriptChat when showDocumentChat is true and chatRoomIdFromParams does not exist', () => {
    render(<MockComponent showDocumentChat />);
    expect(screen.getByTestId('transcript-chat')).toBeInTheDocument();
  });

  it('does not render when showDocumentChat is false', () => {
    render(<MockComponent showDocumentChat={false} />);
    expect(screen.queryByTestId('transcript-chat')).not.toBeInTheDocument();
  });
});

describe('Transcript Notes Visibility', () => {
  it('renders when showNotes is true', () => {
    render(<MockComponent showNotes />);
    expect(screen.getByTestId('transcript-notes')).toBeInTheDocument();
  });

  it('does not render when showNotes is false', () => {
    render(<MockComponent showNotes={false} />);
    expect(screen.queryByTestId('transcript-notes')).not.toBeInTheDocument();
  });
});

describe('Agent Sidebar Visibility', () => {
  it('renders when showAgentSidebar is true', () => {
    render(<MockComponent showAgentSidebar />);
    expect(screen.getByTestId('agent-sidebar')).toBeInTheDocument();
  });

  it('does not render when showAgentSidebar is false', () => {
    render(<MockComponent showAgentSidebar={false} />);
    expect(screen.queryByTestId('agent-sidebar')).not.toBeInTheDocument();
  });
});

describe('Files Sidebar Visibility', () => {
  it('renders when showFilesSidebar is true', () => {
    render(<MockComponent showFilesSidebar />);
    expect(screen.getByTestId('files-sidebar')).toBeInTheDocument();
  });

  it('does not render when showFilesSidebar is false', () => {
    render(<MockComponent showFilesSidebar={false} />);
    expect(screen.queryByTestId('files-sidebar')).not.toBeInTheDocument();
  });
});
