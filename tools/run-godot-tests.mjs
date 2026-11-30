import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, "..");
const godotProjectDir = path.join(rootDir, "centinela-del-faro");

function findGodotExecutable() {
  const localConsole = path.join(
    process.env.LOCALAPPDATA || "",
    "Programs",
    "Godot",
    "Godot_v4.7.2-stable_win64_console.exe"
  );
  if (fs.existsSync(localConsole)) return localConsole;

  const godotDir = path.join(process.env.LOCALAPPDATA || "", "Programs", "Godot");
  if (fs.existsSync(godotDir)) {
    const match = fs
      .readdirSync(godotDir)
      .find((name) => /console\.exe$/i.test(name));
    if (match) return path.join(godotDir, match);
  }
  return "godot";
}

const godotExe = findGodotExecutable();
const res = spawnSync(
  godotExe,
  ["--headless", "--path", godotProjectDir, "--script", "res://tests/test_jugabilidad.gd"],
  { encoding: "utf8", shell: process.platform === "win32" && !godotExe.endsWith(".exe") }
);

if (res.stdout) process.stdout.write(res.stdout);
if (res.stderr) process.stderr.write(res.stderr);

const combined = `${res.stdout || ""}\n${res.stderr || ""}`;
if (res.error) {
  console.error("Error ejecutando Godot:", res.error.message);
  process.exit(1);
}
if (res.status !== 0 || !combined.includes("GODOT_TESTS_PASSED") || /SCRIPT ERROR|ERROR:/i.test(combined)) {
  console.error("Las pruebas headless en Godot 4 reportaron fallos.");
  process.exit(1);
}
