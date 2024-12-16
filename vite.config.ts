/// <reference types="vitest" />

import { defineConfig as defineViteConfig, mergeConfig } from 'vite';
import { defineConfig as defineVitestConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import macrosPlugin from 'vite-plugin-babel-macros';
import { readFile, writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import type { PluginOption } from 'vite';
import federation from '@originjs/vite-plugin-federation';

function crossOriginIsolationMiddleware(_: any, response: any, next: any) {
  response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  next();
}

const crossOriginIsolation = () => {
  return {
    name: 'cross-origin-isolation',
    configureServer: (server: any) => {
      server.middlewares.use(crossOriginIsolationMiddleware);
    },
    configurePreviewServer: (server: any) => {
      server.middlewares.use(crossOriginIsolationMiddleware);
    },
  };
};

function reactVirtualized(): PluginOption {
  const WRONG_CODE = `import { bpfrpt_proptype_WindowScroller } from "../WindowScroller.js";`;

  return {
    name: 'my:react-virtualized',
    async configResolved() {
      const reactVirtualizedPath = path.dirname(
        fileURLToPath(import.meta.resolve('react-virtualized')),
      );

      const brokenFilePath = path.join(
        reactVirtualizedPath,
        '..', // back to dist
        'es',
        'WindowScroller',
        'utils',
        'onScroll.js',
      );
      const brokenCode = await readFile(brokenFilePath, 'utf-8');

      const fixedCode = brokenCode.replace(WRONG_CODE, '');
      await writeFile(brokenFilePath, fixedCode);
    },
  };
}

const vitestConfig = defineVitestConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/__tests__/setup.ts',
    coverage: {
      provider: 'istanbul',
      reporter: ['text'],
    },
  },
});

// https://vitejs.dev/config/
const viteConfig = defineViteConfig({
  // base: '/chats',
  plugins: [
    react({ plugins: [['@swc/plugin-styled-components', {}]] }),
    // tsconfigPaths(),
    macrosPlugin(),
    reactVirtualized(),
    crossOriginIsolation(),

    federation({
      name: 'chats',
      filename: 'remoteEntry.js',
      remotes: {
        transcriptions:
          'https://mfe-staging.salina.app/transcriptions/assets/remoteEntry.js',
        myAgents:
          'https://mfe-staging.salina.app/my-agents/assets/remoteEntry.js',
      },
      exposes: {
        // Chat Components
        './AgentSelected': './src/components/customs/Chat/AgentSelected.tsx',
        './BotChat': './src/components/customs/Chat/BotChat.tsx',
        './Chat': './src/pages/mainpages/Chat.tsx',
        './ChatWithDocumentChatrooms':
          './src/components/customs/ChatWithDocs/ChatWithDocumentChatrooms.tsx',
        './ChatroomProvider':
          './src/components/customs/Wrappers/ChatroomProvider.tsx',
        './ContextCleared': './src/components/customs/Chat/ContextCleared.tsx',
        './MessageBar': './src/components/customs/Chat/MessageBar.tsx',
        './ShareButton': './src/components/customs/Chat/ShareButton.tsx',
        './UploadCard': './src/components/customs/MyFiles/UploadCard.tsx',
        './UserChat': './src/components/customs/Chat/UserChat.tsx',
      },
      shared: [
        'react',
        'react-dom',
        'react-router',
        'react-router-dom',
        'react-query',
        'socket.io-client',
        'react-intersection-observer',
        'react-use-websocket',
        '@radix-ui/react-icons',
        'zustand',
        'axios',
      ],
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    modulePreload: false,
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
  },
  optimizeDeps: {
    exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util'],
  },
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
    port: 3001,
    proxy: {
      '^/chats/node_modules/(.*)': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (newPath) =>
          newPath.replace(/^\/chats\/node_modules/, '/node_modules'),
      },
      // '^/chats/(.*)': {
      //   target: 'http://localhost:3001',
      //   changeOrigin: true,
      //   rewrite: (newPath) => newPath.replace(/^\/chats/, ''),
      // },
    },
  },
});

export default mergeConfig(viteConfig, vitestConfig);
