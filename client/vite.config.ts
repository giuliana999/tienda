import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    proxy: {
      // En desarrollo, las llamadas a /api van al backend de Express.
      "/api": "http://localhost:3001",
    },
  },
});
