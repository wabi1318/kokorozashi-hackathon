import react from "@vitejs/plugin-react";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const projectRoot = dirname(fileURLToPath(import.meta.url));
const devServerPort = Number.parseInt(process.env.VITE_DEV_PORT ?? "3000", 10);

if (Number.isNaN(devServerPort)) {
  throw new Error("VITE_DEV_PORT must be a number.");
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(projectRoot, ".")
    }
  },
  server: {
    host: "127.0.0.1",
    port: devServerPort
  }
});
