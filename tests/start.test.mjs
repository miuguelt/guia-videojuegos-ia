import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PID_FILE = path.join(ROOT_DIR, "logs", "start.pid");
const PYTHON = process.env.PYTHON || (process.platform === "win32" ? "py" : "python3");
const PYTHON_ARGS = process.platform === "win32" && !process.env.PYTHON ? ["-3"] : [];

async function reservePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  return { server, port: server.address().port };
}

function runLauncher(args) {
  return spawnSync(PYTHON, [...PYTHON_ARGS, "start.py", ...args], {
    cwd: ROOT_DIR,
    encoding: "utf8",
    timeout: 10000
  });
}

test("el lanzador nunca detiene procesos ajenos que ocupan el puerto", async () => {
  const { server, port } = await reservePort();
  const pidFileBefore = fs.existsSync(PID_FILE) ? fs.readFileSync(PID_FILE, "utf8") : null;
  try {
    const start = runLauncher(["--port", String(port)]);
    assert.equal(start.status, 1, start.stderr || start.stdout);
    assert.match(start.stderr, /ya está ocupado/);
    assert.equal(server.listening, true);

    const stop = runLauncher(["--stop", "--port", String(port)]);
    assert.equal(stop.status, 0, stop.stderr || stop.stdout);
    assert.equal(server.listening, true);
    assert.equal(fs.existsSync(PID_FILE) ? fs.readFileSync(PID_FILE, "utf8") : null, pidFileBefore);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});