import { fileURLToPath, URL } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

function reloadOnPublicDataChange(): Plugin {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return {
    name: "reload-on-public-data-change",
    configureServer(server) {
      server.watcher.add("public/data");
      server.watcher.on("change", (file) => {
        if (file.replace(/\\/g, "/").includes("/public/data/") && file.endsWith(".json")) {
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => {
            server.ws.send({ type: "full-reload" });
          }, 400);
        }
      });
    },
  };
}

export default defineConfig({
  base: "./",
  worker: {
    format: "es",
  },
  plugins: [react(), reloadOnPublicDataChange()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  optimizeDeps: {
    include: ["d3-force", "d3-zoom", "d3-selection", "d3-transition"],
    exclude: ["maplibre-gl"],
  },
  server: {
    port: 5173,
    open: false,
  },
  build: {
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/scheduler/") ||
            id.includes("node_modules/clsx/") ||
            id.includes("node_modules/tailwind-merge/")
          ) {
            return "react-vendor";
          }
          if (id.includes("node_modules/maplibre-gl")) {
            return "maplibre-vendor";
          }
          if (id.includes("node_modules/d3-")) {
            return "d3-vendor";
          }
          if (
            id.includes("node_modules/recharts") ||
            id.includes("node_modules/victory-vendor")
          ) {
            return "charts-vendor";
          }
          if (id.includes("node_modules/@radix-ui")) {
            return "radix-vendor";
          }
          return undefined;
        },
      },
    },
  },
});
