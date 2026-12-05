import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig(({ command, isPreview }) => ({
  build: {
    sourcemap: false,
  },
  plugins: [
    react(),
    cloudflare({
      remoteBindings:
        command === "build" || isPreview === true || process.env.SEISAN_REMOTE_BINDINGS === "1",
    }),
  ],
}));
