import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    open: "/",
    // port: 3000,
  },
  define: {
    "import.meta.env.API_URL": JSON.stringify(process.env.API_URL),
  },
});
