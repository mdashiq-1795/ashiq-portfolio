import { readdirSync } from "node:fs";
import { extname, resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const projectAssetModuleId = "virtual:ashiq-project-assets";
const resolvedProjectAssetModuleId = `\0${projectAssetModuleId}`;
const projectAssetExtensions = new Set([
  ".avif",
  ".bmp",
  ".gif",
  ".jpeg",
  ".jpg",
  ".pdf",
  ".png",
  ".svg",
  ".tif",
  ".tiff",
  ".webp",
]);

const compareFilenames = (first, second) => (
  first.localeCompare(second, "en", { numeric: true, sensitivity: "base" })
  || first.localeCompare(second, "en")
);

function projectAssetIndex() {
  let projectRoot;

  return {
    name: "ashiq-project-asset-index",
    configResolved(config) {
      projectRoot = config.root;
    },
    resolveId(id) {
      return id === projectAssetModuleId ? resolvedProjectAssetModuleId : null;
    },
    load(id) {
      if (id !== resolvedProjectAssetModuleId) return null;

      const assetsRoot = resolve(projectRoot, "public", "ashiq");
      const folders = readdirSync(assetsRoot, { withFileTypes: true })
        .filter((entry) => entry.isDirectory());
      const assets = Object.fromEntries(folders.map((folder) => {
        const files = readdirSync(resolve(assetsRoot, folder.name), { withFileTypes: true })
          .filter((entry) => entry.isFile())
          .map((entry) => entry.name)
          .filter((filename) => projectAssetExtensions.has(extname(filename).toLowerCase()))
          .sort(compareFilenames);

        return [folder.name, files];
      }));

      return `export default ${JSON.stringify(assets)};`;
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), projectAssetIndex()],
});
