const zlib = require("node:zlib");
const fs = require("node:fs");
const path = require("node:path");

function buildCrc32Table() {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
}

const CRC_TABLE = buildCrc32Table();

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    c = CRC_TABLE[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function createPngBuffer(width, height, getPixel) {
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0;
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a] = getPixel(x, y, width, height);
      const idx = rowStart + 1 + x * 4;
      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const compressed = zlib.deflateSync(raw);
  return Buffer.concat([
    signature,
    makePngChunk("IHDR", ihdr),
    makePngChunk("IDAT", compressed),
    makePngChunk("IEND", Buffer.alloc(0))
  ]);
}

function createWavBuffer(sampleRate, durationSec, getSample) {
  const totalSamples = Math.max(1, Math.floor(sampleRate * durationSec));
  const dataSize = totalSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write("RIFF", 0, "ascii");
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8, "ascii");
  buf.write("fmt ", 12, "ascii");
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36, "ascii");
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < totalSamples; i += 1) {
    const t = i / sampleRate;
    const rawSample = Math.max(-1, Math.min(1, getSample(t, durationSec)));
    buf.writeInt16LE(Math.round(rawSample * 32767), 44 + i * 2);
  }
  return buf;
}

function drawGuardiana(x, y, w, h) {
  const dx = x - (w - 1) / 2;
  const dy = y - (h - 1) / 2;
  const dist = Math.hypot(dx, dy);
  if (dist > 13.5) return [0, 0, 0, 0];
  if (dx > 5 && dx < 11 && dy > -3 && dy < 4) return [245, 190, 66, 255];
  if (dy < -3 && dist < 8) return [235, 241, 236, 255];
  if (dist > 11.2) return [30, 56, 42, 255];
  return [64, 113, 86, 255];
}

function drawGuardianaSheet(x, y) {
  const frame = Math.floor(x / 32);
  const lx = x % 32;
  const bobY = frame === 1 || frame === 3 ? -1 : 0;
  const stride = frame === 2 ? 2 : frame === 3 ? -2 : 0;
  const dx = lx - 15.5;
  const dy = y - (15.5 + bobY);
  const dist = Math.hypot(dx, dy);
  if (dist > 13.5) {
    if (frame >= 2 && dy > 10 && dy < 15 && Math.abs(dx - stride) < 4) {
      return [30, 56, 42, 255];
    }
    return [0, 0, 0, 0];
  }
  const lanternGlow = frame === 1 || frame === 2 ? 252 : 235;
  if (dx > 5 && dx < 11 && dy > -3 && dy < 4) return [245, lanternGlow, 66, 255];
  if (dy < -3 && dist < 8) return [235, 241, 236, 255];
  if (dist > 11.2) return [30, 56, 42, 255];
  return [64, 113, 86, 255];
}

function drawCristal(x, y, w, h) {
  const cx = Math.abs(x - (w - 1) / 2);
  const cy = Math.abs(y - (h - 1) / 2);
  const manhattan = cx * 1.25 + cy * 0.9;
  if (manhattan > 12) return [0, 0, 0, 0];
  if (manhattan > 10) return [24, 96, 118, 255];
  if (x < w / 2 && y < h / 2) return [186, 242, 239, 255];
  return [56, 189, 248, 255];
}

function drawDron(x, y, w, h) {
  const dx = x - (w - 1) / 2;
  const dy = y - (h - 1) / 2;
  const dist = Math.hypot(dx, dy);
  if (dist > 13.5) return [0, 0, 0, 0];
  if (dist < 4.2) return [245, 158, 11, 255];
  if (dist < 6.4) return [158, 42, 43, 255];
  if (dist > 11.5) return [27, 42, 34, 255];
  return [74, 95, 83, 255];
}

function drawMuroPiedra(x, y, w, h) {
  const isBorder = x < 3 || y < 3 || x >= w - 3 || y >= h - 3;
  if (isBorder) return [45, 63, 53, 255];
  const mortar = y === Math.floor(h / 2) || (y < h / 2 && x === Math.floor(w / 2)) || (y > h / 2 && x === Math.floor(w / 4));
  if (mortar) return [64, 84, 73, 255];
  return [102, 126, 112, 255];
}

function drawBalizaSalida(x, y, w, h) {
  const dist = Math.hypot(x - (w - 1) / 2, y - (h - 1) / 2);
  if (dist > 20) return [0, 0, 0, 0];
  if (dist < 7) return [250, 204, 21, 255];
  if (dist < 13) return [110, 231, 183, 255];
  if (dist < 17) return [45, 83, 62, 255];
  return [27, 42, 34, 255];
}

function drawSueloMuelle(x, y, w, h) {
  const plank = y % 12 === 0 || (x % 24 === 0 && Math.floor(y / 12) % 2 === 0);
  if (plank) return [192, 209, 198, 255];
  return (x + y) % 2 === 0 ? [223, 233, 226, 255] : [216, 227, 220, 255];
}

function drawIconoFaro(x, y, w, h) {
  const cx = (w - 1) / 2;
  const dist = Math.hypot(x - cx, y - (h - 1) / 2);
  if (dist > 30) return [27, 42, 34, 255];
  if (y > 14 && y < 24 && Math.abs(x - cx) < 7) return [250, 204, 21, 255];
  if (y >= 24 && y < 52 && Math.abs(x - cx) < 6 + (y - 24) * 0.25) {
    return y % 10 < 5 ? [246, 248, 245, 255] : [64, 113, 86, 255];
  }
  return [227, 239, 231, 255];
}

function generateGodotAssets(projectDir) {
  const spritesDir = path.join(projectDir, "assets", "sprites");
  const audioDir = path.join(projectDir, "assets", "audio");
  fs.mkdirSync(spritesDir, { recursive: true });
  fs.mkdirSync(audioDir, { recursive: true });

  const sprites = [
    ["guardiana.png", 32, 32, drawGuardiana],
    ["guardiana_sheet.png", 128, 32, drawGuardianaSheet],
    ["cristal.png", 32, 32, drawCristal],
    ["dron.png", 32, 32, drawDron],
    ["muro_piedra.png", 48, 48, drawMuroPiedra],
    ["baliza_salida.png", 48, 48, drawBalizaSalida],
    ["suelo_muelle.png", 48, 48, drawSueloMuelle],
    ["icono_faro.png", 64, 64, drawIconoFaro]
  ];

  const created = [];
  for (const [name, w, h, fn] of sprites) {
    const outPath = path.join(spritesDir, name);
    fs.writeFileSync(outPath, createPngBuffer(w, h, fn));
    created.push(outPath);
  }

  const audioSpecs = [
    [
      "cristal.wav",
      0.22,
      (t, dur) => {
        const freq = t < dur * 0.5 ? 660 : 880;
        const env = 1 - t / dur;
        return Math.sin(2 * Math.PI * freq * t) * 0.45 * env;
      }
    ],
    [
      "dano.wav",
      0.24,
      (t, dur) => {
        const freq = 260 - 110 * (t / dur);
        const env = 1 - t / dur;
        return Math.sin(2 * Math.PI * freq * t) * 0.5 * env;
      }
    ],
    [
      "victoria.wav",
      0.54,
      (t, dur) => {
        const freq = t < 0.18 ? 523.25 : t < 0.36 ? 659.25 : 783.99;
        const env = Math.min(1, (dur - t) * 5);
        return Math.sin(2 * Math.PI * freq * t) * 0.45 * env;
      }
    ]
  ];

  for (const [name, dur, fn] of audioSpecs) {
    const outPath = path.join(audioDir, name);
    fs.writeFileSync(outPath, createWavBuffer(22050, dur, fn));
    created.push(outPath);
  }
  return created;
}

module.exports = {
  crc32,
  createPngBuffer,
  createWavBuffer,
  generateGodotAssets
};
