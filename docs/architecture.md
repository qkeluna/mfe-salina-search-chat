# MFE Home Search Chat UI Architecture

## Overview

This project is a Micro Frontend (MFE) for a chat-based search interface, designed to allow users to interact with documents, files, and AI agents through a conversational UI. The architecture follows modern React patterns with a state management approach using Zustand.

## System Components

### Core Components

1. **UI Layer**

   - Built with React 18
   - Uses shadcn-ui components based on Radix UI primitives
   - Styled with TailwindCSS and styled-components (twin.macro)

2. **State Management**

   - Zustand stores for managing global application state
   - Context providers for theme, authentication, and other cross-cutting concerns

3. **Routing**

   - React Router v6 for navigation
   - Public and private route handling
   - Shared content access controls

4. **API Integration**

   - Axios for HTTP requests
   - WebSocket connections for real-time chat functionality
   - JWT authentication

5. **Media Handling**
   - PDF Viewer for document display
   - Video transcoding and playback
   - Audio processing with waveform visualization

### Feature Modules

1. **Chat System**

   - Real-time messaging
   - Message history
   - Conversation sharing
   - AI agent interactions

2. **Document Management**

   - File uploads
   - Document viewing
   - Search within documents

3. **Agent Integration**

   - AI agent conversation
   - Agent selection
   - Response handling

4. **Authentication**
   - User authentication
   - Session management
   - Permission controls

## Component Relationships

```
App
├── Provider (Global Context)
│   ├── ThemeProvider
│   ├── AuthProvider
│   └── Other context providers
├── Router
│   ├── PublicRoutes
│   │   └── Authentication Pages
│   └── PrivateRoutes
│       ├── Chat Pages
│       ├── Agent Pages
│       └── Dashboard Pages
└── Modals and Global UI Elements
```

## Data Flow

1. **User Authentication**

   - Login credentials flow to auth API
   - JWT token stored in Zustand store
   - Token used for subsequent API requests

2. **Chat Interactions**

   - User inputs captured in UI components
   - Messages stored in chat store
   - Real-time updates via WebSockets
   - Responses rendered in chat UI

3. **File Handling**
   - Files uploaded through components
   - Processing status tracked in stores
   - Processed content displayed in viewers

## Dependencies

### Core Libraries

- React ecosystem (react, react-dom, react-router)
- State management with Zustand
- UI components from Radix UI and shadcn-ui
- Styling with TailwindCSS and styled-components

### Data Management

- Data fetching with Axios and React Query
- WebSocket communication
- Real-time updates

### Media Handling

- PDF.js for PDF rendering
- Video.js for video playback
- Wavesurfer.js for audio visualization
- FFMPEG for media transcoding

### Development Tools

- TypeScript for type safety
- Vite for development and building
- ESLint and Prettier for code quality
- Vitest for testing

## Deployment Architecture

The application is built as a micro frontend that can be integrated into a larger system. It is packaged and deployed as a standalone module that can be loaded and mounted into a parent application.

## Integration Points

1. **Authentication Integration**

   - JWT token exchange with main application
   - User session synchronization

2. **API Endpoints**

   - Chat API for message handling
   - Document API for file management
   - User API for profile information

3. **Event Communication**
   - Custom events for cross-module communication
   - State synchronization between modules
