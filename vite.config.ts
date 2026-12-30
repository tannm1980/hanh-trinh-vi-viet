import { defineConfig, type Plugin } from 'vite';

function portalSdkPlugin(): Plugin {
  const mode = process.env.VITE_PORTAL_MODE || 'web';
  return {
    name: 'gaohop-portal-sdk-inject',
    transformIndexHtml(html) {
      if (mode === 'crazygames') {
        return html.replace(
          '</head>',
          '    <script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>\n  </head>'
        );
      }
      if (mode === 'poki') {
        return html.replace(
          '</head>',
          '    <script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>\n  </head>'
        );
      }
      return html;
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [portalSdkPlugin()],
  server: {
    host: true,
    port: 5173
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks: {
          phaser: ['phaser']
        }
      }
    }
  }
});
