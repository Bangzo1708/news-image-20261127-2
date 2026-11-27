// main.ts — entry "Sum up 27 November's world news in one image".
//
// The picture itself lives next to this file as entry.png. All this program
// does is place an exact copy of it into the grader's output folder, so the
// result is byte-for-byte identical on every run. It needs no network and
// no third-party packages — only the Node standard library.
//
// How the output folder is chosen:
//   * MAKEFUN_OUTPUT_DIR, when that variable is set, wins.
//   * Otherwise the program falls back to /output, the grader default.
//
// Run it outside the grader like this:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const IMAGE_NAME = "entry.png";

// The folder that holds this script is also the folder that holds the
// picture, even when the program is started from somewhere else.
const scriptDir = dirname(fileURLToPath(import.meta.url));
const sourceImage = join(scriptDir, IMAGE_NAME);

// Pick the destination folder: environment variable first, /output second.
const rawTarget = process.env.MAKEFUN_OUTPUT_DIR;
const outputDir = rawTarget !== undefined && rawTarget.trim() !== ""
  ? rawTarget.trim()
  : "/output";

if (!existsSync(sourceImage)) {
  console.error(`Missing image next to main.ts: ${sourceImage}`);
  process.exit(1);
}

// Sanity checks on the picture before handing it over: it must really be a
// PNG (magic bytes 89 50 4E 47 ...) and it must stay under the competition's
// 1 MiB file-size limit. Failing loudly here beats shipping a bad entry.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const ONE_MIB = 1024 * 1024;
const header = readFileSync(sourceImage, { flag: "r" }).subarray(0, PNG_MAGIC.length);
if (!header.equals(PNG_MAGIC)) {
  console.error(`Not a PNG file: ${sourceImage}`);
  process.exit(1);
}
const sizeBytes = statSync(sourceImage).size;
if (sizeBytes > ONE_MIB) {
  console.error(`Image is ${sizeBytes} bytes, over the 1 MiB limit.`);
  process.exit(1);
}

// Make sure the destination folder exists before copying into it.
mkdirSync(outputDir, { recursive: true });

const destination = join(outputDir, IMAGE_NAME);
copyFileSync(sourceImage, destination);
console.log(`Wrote ${destination}`);
