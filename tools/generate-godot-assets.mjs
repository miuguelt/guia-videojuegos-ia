import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { generateGodotAssets } = require("./godot-asset-lib.cjs");

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, "..");
const godotDir = path.join(rootDir, "centinela-del-faro");
const files = generateGodotAssets(godotDir);

console.log(`Activos Godot generados (${files.length}):`);
for (const file of files) {
  console.log(` - ${path.relative(rootDir, file)}`);
}
