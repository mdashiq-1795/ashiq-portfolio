import { readFileSync, readdirSync } from "node:fs";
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

function getImageDimensions(filePath) {
  const image = readFileSync(filePath);

  if (
    image.length >= 24
    && image.toString("ascii", 1, 4) === "PNG"
  ) {
    return {
      width: image.readUInt32BE(16),
      height: image.readUInt32BE(20),
    };
  }

  if (image[0] !== 0xff || image[1] !== 0xd8) return null;

  let offset = 2;
  while (offset + 9 < image.length) {
    if (image[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    const marker = image[offset + 1];
    const segmentLength = image.readUInt16BE(offset + 2);
    if (segmentLength < 2) return null;

    if (
      [0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]
        .includes(marker)
    ) {
      return {
        height: image.readUInt16BE(offset + 5),
        width: image.readUInt16BE(offset + 7),
      };
    }

    offset += segmentLength + 2;
  }

  return null;
}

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
      const imageDimensions = {};
      const assets = Object.fromEntries(folders.map((folder) => {
        const files = readdirSync(resolve(assetsRoot, folder.name), { withFileTypes: true })
          .filter((entry) => entry.isFile())
          .map((entry) => entry.name)
          .filter((filename) => projectAssetExtensions.has(extname(filename).toLowerCase()))
          .sort(compareFilenames);

        files.forEach((filename) => {
          const extension = extname(filename).toLowerCase();
          if (![".jpg", ".jpeg", ".png"].includes(extension)) return;

          const dimensions = getImageDimensions(resolve(assetsRoot, folder.name, filename));
          if (dimensions) imageDimensions[`${folder.name}/${filename}`] = dimensions;
        });

        return [folder.name, files];
      }));

      return [
        `export const imageDimensions = ${JSON.stringify(imageDimensions)};`,
        `export default ${JSON.stringify(assets)};`,
      ].join("\n");
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), projectAssetIndex()],
});
