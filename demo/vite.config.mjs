import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  root: path("./"),
  base: "/mini-crm-nextjs/",
  resolve: {
    alias: [
      { find: "@", replacement: path("../") },
      { find: /^next\/link$/, replacement: path("./Link.tsx") },
      { find: /^pdfkit$/, replacement: path("../node_modules/pdfkit/js/pdfkit.standalone.js") },
    ],
  },
});
