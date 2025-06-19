// vite.config.ts
import { defineConfig as defineViteConfig, mergeConfig } from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_home_search_chat_ui/node_modules/vite/dist/node/index.js";
import { defineConfig as defineVitestConfig } from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_home_search_chat_ui/node_modules/vitest/dist/config.js";
import react from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_home_search_chat_ui/node_modules/@vitejs/plugin-react-swc/index.mjs";
import path from "path";
import macrosPlugin from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_home_search_chat_ui/node_modules/vite-plugin-babel-macros/dist/plugin.js";
import { readFile, writeFile } from "fs/promises";
import { fileURLToPath } from "url";
var __vite_injected_original_dirname = "C:\\Users\\Florvin\\Documents\\work\\main\\MFE\\mfe_home_search_chat_ui";
function crossOriginIsolationMiddleware(_, response, next) {
  response.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  response.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
  next();
}
var crossOriginIsolation = () => {
  return {
    name: "cross-origin-isolation",
    configureServer: (server) => {
      server.middlewares.use(crossOriginIsolationMiddleware);
    },
    configurePreviewServer: (server) => {
      server.middlewares.use(crossOriginIsolationMiddleware);
    }
  };
};
function reactVirtualized() {
  const WRONG_CODE = `import { bpfrpt_proptype_WindowScroller } from "../WindowScroller.js";`;
  return {
    name: "my:react-virtualized",
    async configResolved() {
      const reactVirtualizedPath = path.dirname(
        fileURLToPath(import.meta.resolve("react-virtualized"))
      );
      const brokenFilePath = path.join(
        reactVirtualizedPath,
        "..",
        // back to dist
        "es",
        "WindowScroller",
        "utils",
        "onScroll.js"
      );
      const brokenCode = await readFile(brokenFilePath, "utf-8");
      const fixedCode = brokenCode.replace(WRONG_CODE, "");
      await writeFile(brokenFilePath, fixedCode);
    }
  };
}
var vitestConfig = defineVitestConfig({
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/__tests__/setup.ts",
    coverage: {
      provider: "istanbul",
      reporter: ["text"]
    }
  }
});
var viteConfig = defineViteConfig({
  base: "/chats",
  plugins: [
    react({ plugins: [["@swc/plugin-styled-components", {}]] }),
    // tsconfigPaths(),
    macrosPlugin(),
    reactVirtualized(),
    crossOriginIsolation()
    // federation({
    //   name: 'chats',
    //   filename: 'remoteEntry.js',
    //   exposes: {
    //     // Chat Components
    //     './AgentSelected': './src/components/customs/Chat/AgentSelected.tsx',
    //     './BotChat': './src/components/customs/Chat/BotChat.tsx',
    //     './Chat': './src/pages/mainpages/Chat.tsx',
    //     './ChatWithDocumentChatrooms':
    //       './src/components/customs/ChatWithDocs/ChatWithDocumentChatrooms.tsx',
    //     './ChatroomProvider':
    //       './src/components/customs/Wrappers/ChatroomProvider.tsx',
    //     './ContextCleared': './src/components/customs/Chat/ContextCleared.tsx',
    //     './MessageBar': './src/components/customs/Chat/MessageBar.tsx',
    //     './ShareButton': './src/components/customs/Chat/ShareButton.tsx',
    //     './UploadCard': './src/components/customs/MyFiles/UploadCard.tsx',
    //     './UserChat': './src/components/customs/Chat/UserChat.tsx',
    //   },
    //   shared: [
    //     'react',
    //     'react-dom',
    //     'react-router',
    //     'react-router-dom',
    //     'react-query',
    //     'socket.io-client',
    //     'react-intersection-observer',
    //     'react-use-websocket',
    //     '@radix-ui/react-icons',
    //     'zustand',
    //     'axios',
    //   ],
    // }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__vite_injected_original_dirname, "./src")
    }
  },
  build: {
    modulePreload: false,
    target: "esnext",
    minify: false,
    cssCodeSplit: false
  },
  optimizeDeps: {
    exclude: ["@ffmpeg/ffmpeg", "@ffmpeg/util"]
  },
  server: {
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp"
    }
    // port: 3001,
    // proxy: {
    //   '^/chats/node_modules/(.*)': {
    //     target: 'http://localhost:3001',
    //     changeOrigin: true,
    //     rewrite: (newPath) =>
    //       newPath.replace(/^\/chats\/node_modules/, '/node_modules'),
    //   },
    //   // '^/chats/(.*)': {
    //   //   target: 'http://localhost:3001',
    //   //   changeOrigin: true,
    //   //   rewrite: (newPath) => newPath.replace(/^\/chats/, ''),
    //   // },
    // },
  }
});
var vite_config_default = mergeConfig(viteConfig, vitestConfig);
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxGbG9ydmluXFxcXERvY3VtZW50c1xcXFx3b3JrXFxcXG1haW5cXFxcTUZFXFxcXG1mZV9ob21lX3NlYXJjaF9jaGF0X3VpXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxGbG9ydmluXFxcXERvY3VtZW50c1xcXFx3b3JrXFxcXG1haW5cXFxcTUZFXFxcXG1mZV9ob21lX3NlYXJjaF9jaGF0X3VpXFxcXHZpdGUuY29uZmlnLnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9Vc2Vycy9GbG9ydmluL0RvY3VtZW50cy93b3JrL21haW4vTUZFL21mZV9ob21lX3NlYXJjaF9jaGF0X3VpL3ZpdGUuY29uZmlnLnRzXCI7Ly8vIDxyZWZlcmVuY2UgdHlwZXM9XCJ2aXRlc3RcIiAvPlxyXG5cclxuaW1wb3J0IHsgZGVmaW5lQ29uZmlnIGFzIGRlZmluZVZpdGVDb25maWcsIG1lcmdlQ29uZmlnIH0gZnJvbSAndml0ZSc7XHJcbmltcG9ydCB7IGRlZmluZUNvbmZpZyBhcyBkZWZpbmVWaXRlc3RDb25maWcgfSBmcm9tICd2aXRlc3QvY29uZmlnJztcclxuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0LXN3Yyc7XHJcbmltcG9ydCBwYXRoIGZyb20gJ3BhdGgnO1xyXG5pbXBvcnQgbWFjcm9zUGx1Z2luIGZyb20gJ3ZpdGUtcGx1Z2luLWJhYmVsLW1hY3Jvcyc7XHJcbmltcG9ydCB7IHJlYWRGaWxlLCB3cml0ZUZpbGUgfSBmcm9tICdmcy9wcm9taXNlcyc7XHJcbmltcG9ydCB7IGZpbGVVUkxUb1BhdGggfSBmcm9tICd1cmwnO1xyXG5pbXBvcnQgdHlwZSB7IFBsdWdpbk9wdGlvbiB9IGZyb20gJ3ZpdGUnO1xyXG4vLyBpbXBvcnQgZmVkZXJhdGlvbiBmcm9tICdAb3JpZ2luanMvdml0ZS1wbHVnaW4tZmVkZXJhdGlvbic7XHJcblxyXG5mdW5jdGlvbiBjcm9zc09yaWdpbklzb2xhdGlvbk1pZGRsZXdhcmUoXzogYW55LCByZXNwb25zZTogYW55LCBuZXh0OiBhbnkpIHtcclxuICByZXNwb25zZS5zZXRIZWFkZXIoJ0Nyb3NzLU9yaWdpbi1PcGVuZXItUG9saWN5JywgJ3NhbWUtb3JpZ2luJyk7XHJcbiAgcmVzcG9uc2Uuc2V0SGVhZGVyKCdDcm9zcy1PcmlnaW4tRW1iZWRkZXItUG9saWN5JywgJ3JlcXVpcmUtY29ycCcpO1xyXG4gIG5leHQoKTtcclxufVxyXG5cclxuY29uc3QgY3Jvc3NPcmlnaW5Jc29sYXRpb24gPSAoKSA9PiB7XHJcbiAgcmV0dXJuIHtcclxuICAgIG5hbWU6ICdjcm9zcy1vcmlnaW4taXNvbGF0aW9uJyxcclxuICAgIGNvbmZpZ3VyZVNlcnZlcjogKHNlcnZlcjogYW55KSA9PiB7XHJcbiAgICAgIHNlcnZlci5taWRkbGV3YXJlcy51c2UoY3Jvc3NPcmlnaW5Jc29sYXRpb25NaWRkbGV3YXJlKTtcclxuICAgIH0sXHJcbiAgICBjb25maWd1cmVQcmV2aWV3U2VydmVyOiAoc2VydmVyOiBhbnkpID0+IHtcclxuICAgICAgc2VydmVyLm1pZGRsZXdhcmVzLnVzZShjcm9zc09yaWdpbklzb2xhdGlvbk1pZGRsZXdhcmUpO1xyXG4gICAgfSxcclxuICB9O1xyXG59O1xyXG5cclxuZnVuY3Rpb24gcmVhY3RWaXJ0dWFsaXplZCgpOiBQbHVnaW5PcHRpb24ge1xyXG4gIGNvbnN0IFdST05HX0NPREUgPSBgaW1wb3J0IHsgYnBmcnB0X3Byb3B0eXBlX1dpbmRvd1Njcm9sbGVyIH0gZnJvbSBcIi4uL1dpbmRvd1Njcm9sbGVyLmpzXCI7YDtcclxuXHJcbiAgcmV0dXJuIHtcclxuICAgIG5hbWU6ICdteTpyZWFjdC12aXJ0dWFsaXplZCcsXHJcbiAgICBhc3luYyBjb25maWdSZXNvbHZlZCgpIHtcclxuICAgICAgY29uc3QgcmVhY3RWaXJ0dWFsaXplZFBhdGggPSBwYXRoLmRpcm5hbWUoXHJcbiAgICAgICAgZmlsZVVSTFRvUGF0aChpbXBvcnQubWV0YS5yZXNvbHZlKCdyZWFjdC12aXJ0dWFsaXplZCcpKSxcclxuICAgICAgKTtcclxuXHJcbiAgICAgIGNvbnN0IGJyb2tlbkZpbGVQYXRoID0gcGF0aC5qb2luKFxyXG4gICAgICAgIHJlYWN0VmlydHVhbGl6ZWRQYXRoLFxyXG4gICAgICAgICcuLicsIC8vIGJhY2sgdG8gZGlzdFxyXG4gICAgICAgICdlcycsXHJcbiAgICAgICAgJ1dpbmRvd1Njcm9sbGVyJyxcclxuICAgICAgICAndXRpbHMnLFxyXG4gICAgICAgICdvblNjcm9sbC5qcycsXHJcbiAgICAgICk7XHJcbiAgICAgIGNvbnN0IGJyb2tlbkNvZGUgPSBhd2FpdCByZWFkRmlsZShicm9rZW5GaWxlUGF0aCwgJ3V0Zi04Jyk7XHJcblxyXG4gICAgICBjb25zdCBmaXhlZENvZGUgPSBicm9rZW5Db2RlLnJlcGxhY2UoV1JPTkdfQ09ERSwgJycpO1xyXG4gICAgICBhd2FpdCB3cml0ZUZpbGUoYnJva2VuRmlsZVBhdGgsIGZpeGVkQ29kZSk7XHJcbiAgICB9LFxyXG4gIH07XHJcbn1cclxuXHJcbmNvbnN0IHZpdGVzdENvbmZpZyA9IGRlZmluZVZpdGVzdENvbmZpZyh7XHJcbiAgdGVzdDoge1xyXG4gICAgZ2xvYmFsczogdHJ1ZSxcclxuICAgIGVudmlyb25tZW50OiAnanNkb20nLFxyXG4gICAgc2V0dXBGaWxlczogJy4vc3JjL19fdGVzdHNfXy9zZXR1cC50cycsXHJcbiAgICBjb3ZlcmFnZToge1xyXG4gICAgICBwcm92aWRlcjogJ2lzdGFuYnVsJyxcclxuICAgICAgcmVwb3J0ZXI6IFsndGV4dCddLFxyXG4gICAgfSxcclxuICB9LFxyXG59KTtcclxuXHJcbi8vIGh0dHBzOi8vdml0ZWpzLmRldi9jb25maWcvXHJcbmNvbnN0IHZpdGVDb25maWcgPSBkZWZpbmVWaXRlQ29uZmlnKHtcclxuICBiYXNlOiAnL2NoYXRzJyxcclxuICBwbHVnaW5zOiBbXHJcbiAgICByZWFjdCh7IHBsdWdpbnM6IFtbJ0Bzd2MvcGx1Z2luLXN0eWxlZC1jb21wb25lbnRzJywge31dXSB9KSxcclxuICAgIC8vIHRzY29uZmlnUGF0aHMoKSxcclxuICAgIG1hY3Jvc1BsdWdpbigpLFxyXG4gICAgcmVhY3RWaXJ0dWFsaXplZCgpLFxyXG4gICAgY3Jvc3NPcmlnaW5Jc29sYXRpb24oKSxcclxuXHJcbiAgICAvLyBmZWRlcmF0aW9uKHtcclxuICAgIC8vICAgbmFtZTogJ2NoYXRzJyxcclxuICAgIC8vICAgZmlsZW5hbWU6ICdyZW1vdGVFbnRyeS5qcycsXHJcbiAgICAvLyAgIGV4cG9zZXM6IHtcclxuICAgIC8vICAgICAvLyBDaGF0IENvbXBvbmVudHNcclxuICAgIC8vICAgICAnLi9BZ2VudFNlbGVjdGVkJzogJy4vc3JjL2NvbXBvbmVudHMvY3VzdG9tcy9DaGF0L0FnZW50U2VsZWN0ZWQudHN4JyxcclxuICAgIC8vICAgICAnLi9Cb3RDaGF0JzogJy4vc3JjL2NvbXBvbmVudHMvY3VzdG9tcy9DaGF0L0JvdENoYXQudHN4JyxcclxuICAgIC8vICAgICAnLi9DaGF0JzogJy4vc3JjL3BhZ2VzL21haW5wYWdlcy9DaGF0LnRzeCcsXHJcbiAgICAvLyAgICAgJy4vQ2hhdFdpdGhEb2N1bWVudENoYXRyb29tcyc6XHJcbiAgICAvLyAgICAgICAnLi9zcmMvY29tcG9uZW50cy9jdXN0b21zL0NoYXRXaXRoRG9jcy9DaGF0V2l0aERvY3VtZW50Q2hhdHJvb21zLnRzeCcsXHJcbiAgICAvLyAgICAgJy4vQ2hhdHJvb21Qcm92aWRlcic6XHJcbiAgICAvLyAgICAgICAnLi9zcmMvY29tcG9uZW50cy9jdXN0b21zL1dyYXBwZXJzL0NoYXRyb29tUHJvdmlkZXIudHN4JyxcclxuICAgIC8vICAgICAnLi9Db250ZXh0Q2xlYXJlZCc6ICcuL3NyYy9jb21wb25lbnRzL2N1c3RvbXMvQ2hhdC9Db250ZXh0Q2xlYXJlZC50c3gnLFxyXG4gICAgLy8gICAgICcuL01lc3NhZ2VCYXInOiAnLi9zcmMvY29tcG9uZW50cy9jdXN0b21zL0NoYXQvTWVzc2FnZUJhci50c3gnLFxyXG4gICAgLy8gICAgICcuL1NoYXJlQnV0dG9uJzogJy4vc3JjL2NvbXBvbmVudHMvY3VzdG9tcy9DaGF0L1NoYXJlQnV0dG9uLnRzeCcsXHJcbiAgICAvLyAgICAgJy4vVXBsb2FkQ2FyZCc6ICcuL3NyYy9jb21wb25lbnRzL2N1c3RvbXMvTXlGaWxlcy9VcGxvYWRDYXJkLnRzeCcsXHJcbiAgICAvLyAgICAgJy4vVXNlckNoYXQnOiAnLi9zcmMvY29tcG9uZW50cy9jdXN0b21zL0NoYXQvVXNlckNoYXQudHN4JyxcclxuICAgIC8vICAgfSxcclxuICAgIC8vICAgc2hhcmVkOiBbXHJcbiAgICAvLyAgICAgJ3JlYWN0JyxcclxuICAgIC8vICAgICAncmVhY3QtZG9tJyxcclxuICAgIC8vICAgICAncmVhY3Qtcm91dGVyJyxcclxuICAgIC8vICAgICAncmVhY3Qtcm91dGVyLWRvbScsXHJcbiAgICAvLyAgICAgJ3JlYWN0LXF1ZXJ5JyxcclxuICAgIC8vICAgICAnc29ja2V0LmlvLWNsaWVudCcsXHJcbiAgICAvLyAgICAgJ3JlYWN0LWludGVyc2VjdGlvbi1vYnNlcnZlcicsXHJcbiAgICAvLyAgICAgJ3JlYWN0LXVzZS13ZWJzb2NrZXQnLFxyXG4gICAgLy8gICAgICdAcmFkaXgtdWkvcmVhY3QtaWNvbnMnLFxyXG4gICAgLy8gICAgICd6dXN0YW5kJyxcclxuICAgIC8vICAgICAnYXhpb3MnLFxyXG4gICAgLy8gICBdLFxyXG4gICAgLy8gfSksXHJcbiAgXSxcclxuICByZXNvbHZlOiB7XHJcbiAgICBhbGlhczoge1xyXG4gICAgICAnQCc6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICcuL3NyYycpLFxyXG4gICAgfSxcclxuICB9LFxyXG4gIGJ1aWxkOiB7XHJcbiAgICBtb2R1bGVQcmVsb2FkOiBmYWxzZSxcclxuICAgIHRhcmdldDogJ2VzbmV4dCcsXHJcbiAgICBtaW5pZnk6IGZhbHNlLFxyXG4gICAgY3NzQ29kZVNwbGl0OiBmYWxzZSxcclxuICB9LFxyXG4gIG9wdGltaXplRGVwczoge1xyXG4gICAgZXhjbHVkZTogWydAZmZtcGVnL2ZmbXBlZycsICdAZmZtcGVnL3V0aWwnXSxcclxuICB9LFxyXG4gIHNlcnZlcjoge1xyXG4gICAgaGVhZGVyczoge1xyXG4gICAgICAnQ3Jvc3MtT3JpZ2luLU9wZW5lci1Qb2xpY3knOiAnc2FtZS1vcmlnaW4nLFxyXG4gICAgICAnQ3Jvc3MtT3JpZ2luLUVtYmVkZGVyLVBvbGljeSc6ICdyZXF1aXJlLWNvcnAnLFxyXG4gICAgfSxcclxuICAgIC8vIHBvcnQ6IDMwMDEsXHJcbiAgICAvLyBwcm94eToge1xyXG4gICAgLy8gICAnXi9jaGF0cy9ub2RlX21vZHVsZXMvKC4qKSc6IHtcclxuICAgIC8vICAgICB0YXJnZXQ6ICdodHRwOi8vbG9jYWxob3N0OjMwMDEnLFxyXG4gICAgLy8gICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcclxuICAgIC8vICAgICByZXdyaXRlOiAobmV3UGF0aCkgPT5cclxuICAgIC8vICAgICAgIG5ld1BhdGgucmVwbGFjZSgvXlxcL2NoYXRzXFwvbm9kZV9tb2R1bGVzLywgJy9ub2RlX21vZHVsZXMnKSxcclxuICAgIC8vICAgfSxcclxuICAgIC8vICAgLy8gJ14vY2hhdHMvKC4qKSc6IHtcclxuICAgIC8vICAgLy8gICB0YXJnZXQ6ICdodHRwOi8vbG9jYWxob3N0OjMwMDEnLFxyXG4gICAgLy8gICAvLyAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcclxuICAgIC8vICAgLy8gICByZXdyaXRlOiAobmV3UGF0aCkgPT4gbmV3UGF0aC5yZXBsYWNlKC9eXFwvY2hhdHMvLCAnJyksXHJcbiAgICAvLyAgIC8vIH0sXHJcbiAgICAvLyB9LFxyXG4gIH0sXHJcbn0pO1xyXG5cclxuZXhwb3J0IGRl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
