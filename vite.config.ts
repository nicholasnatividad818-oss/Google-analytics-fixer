import react from '@vitejs/plugin-react';
import {defineConfig, type Plugin} from 'vite';
import {createApi} from './server/api.ts';

function diagnosticsPlugin(): Plugin {
  return {
    name: 'local-read-only-diagnostics',
    configureServer(server) { server.middlewares.use(createApi()); },
    configurePreviewServer(server) { server.middlewares.use(createApi()); },
  };
}
export default defineConfig({
  plugins: [react(), diagnosticsPlugin()],
  server: {host:'127.0.0.1', strictPort:true},
  preview: {host:'127.0.0.1', strictPort:true},
});
