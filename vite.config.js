export default {
  server: { proxy: { "/api": "http://127.0.0.1:8787" } },
  // Loaded on demand by the 3D maps; prepared at start so the page won't reload.
  optimizeDeps: {
    include: ["three", "three/addons/utils/BufferGeometryUtils.js"],
  },
  // three.js is about 565 kB (142 kB compressed), in a file of its own.
  build: { chunkSizeWarningLimit: 600 },
};
