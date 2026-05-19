import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// IMPORTANTE: Importamos tu plugin local, no el de @microsoft
import { powerApps } from "./plugins/powerApps"; 

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), powerApps()],
});