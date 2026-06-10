import { defineConfig } from "vite";
import cesium from "vite-plugin-cesium";

export default defineConfig({
  plugins: [cesium()],
  base: "/my-map/",   // must match your GitHub repo name exactly
});