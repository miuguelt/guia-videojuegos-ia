(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.ZipBundle = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  const B64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const B64_MAP = new Int16Array(128).fill(-1);
  for (let i = 0; i < B64_ALPHABET.length; i += 1) {
    B64_MAP[B64_ALPHABET.charCodeAt(i)] = i;
  }

  const CRC_TABLE = (function buildTable() {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i += 1) {
      let c = i;
      for (let k = 0; k < 8; k += 1) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function decodeBase64(b64) {
    const clean = String(b64 || "").replace(/[^A-Za-z0-9+/=]/g, "");
    if (!clean) return new Uint8Array(0);
    const pad = clean.endsWith("==") ? 2 : clean.endsWith("=") ? 1 : 0;
    const outLen = Math.max(0, Math.floor((clean.length * 3) / 4) - pad);
    const out = new Uint8Array(outLen);
    let outIdx = 0;
    for (let i = 0; i < clean.length; i += 4) {
      const c0 = B64_MAP[clean.charCodeAt(i)] & 63;
      const c1 = B64_MAP[clean.charCodeAt(i + 1)] & 63;
      const c2 = B64_MAP[clean.charCodeAt(i + 2)] & 63;
      const c3 = B64_MAP[clean.charCodeAt(i + 3)] & 63;
      const triple = (c0 << 18) | (c1 << 12) | (c2 << 6) | c3;
      if (outIdx < outLen) out[outIdx++] = (triple >> 16) & 0xff;
      if (outIdx < outLen) out[outIdx++] = (triple >> 8) & 0xff;
      if (outIdx < outLen) out[outIdx++] = triple & 0xff;
    }
    return out;
  }

  function encodeUtf8(str) {
    const s = String(str || "");
    const bytes = [];
    for (let i = 0; i < s.length; i += 1) {
      const code = s.charCodeAt(i);
      if (code < 0x80) {
        bytes.push(code);
      } else if (code < 0x800) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else {
        bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      }
    }
    return new Uint8Array(bytes);
  }

  function writeUint16(view, offset, value) {
    view.setUint16(offset, value & 0xffff, true);
  }

  function writeUint32(view, offset, value) {
    view.setUint32(offset, value >>> 0, true);
  }

  function buildZipBytes(entries) {
    if (!Array.isArray(entries) || entries.length === 0) {
      return new Uint8Array(0);
    }
    const prepared = [];
    let localTotal = 0;
    let centralTotal = 0;

    for (const entry of entries) {
      const nameBytes = encodeUtf8(entry && entry.path ? entry.path : "archivo.txt");
      const dataBytes = entry && entry.bytes instanceof Uint8Array
        ? entry.bytes
        : decodeBase64(entry && entry.b64 ? entry.b64 : "");
      const crc = crc32(dataBytes);
      prepared.push({ nameBytes, dataBytes, crc, offset: localTotal });
      localTotal += 30 + nameBytes.length + dataBytes.length;
      centralTotal += 46 + nameBytes.length;
    }

    const totalSize = localTotal + centralTotal + 22;
    const out = new Uint8Array(totalSize);
    const view = new DataView(out.buffer);
    let cursor = 0;

    for (const item of prepared) {
      writeUint32(view, cursor, 0x04034b50);
      writeUint16(view, cursor + 4, 20);
      writeUint16(view, cursor + 6, 0x0800);
      writeUint16(view, cursor + 8, 0);
      writeUint16(view, cursor + 10, 0);
      writeUint16(view, cursor + 12, 0);
      writeUint32(view, cursor + 14, item.crc);
      writeUint32(view, cursor + 18, item.dataBytes.length);
      writeUint32(view, cursor + 22, item.dataBytes.length);
      writeUint16(view, cursor + 26, item.nameBytes.length);
      writeUint16(view, cursor + 28, 0);
      out.set(item.nameBytes, cursor + 30);
      out.set(item.dataBytes, cursor + 30 + item.nameBytes.length);
      cursor += 30 + item.nameBytes.length + item.dataBytes.length;
    }

    const centralOffset = cursor;
    for (const item of prepared) {
      writeUint32(view, cursor, 0x02014b50);
      writeUint16(view, cursor + 4, 20);
      writeUint16(view, cursor + 6, 20);
      writeUint16(view, cursor + 8, 0x0800);
      writeUint16(view, cursor + 10, 0);
      writeUint16(view, cursor + 12, 0);
      writeUint16(view, cursor + 14, 0);
      writeUint32(view, cursor + 16, item.crc);
      writeUint32(view, cursor + 20, item.dataBytes.length);
      writeUint32(view, cursor + 24, item.dataBytes.length);
      writeUint16(view, cursor + 28, item.nameBytes.length);
      writeUint16(view, cursor + 30, 0);
      writeUint16(view, cursor + 32, 0);
      writeUint16(view, cursor + 34, 0);
      writeUint16(view, cursor + 36, 0);
      writeUint32(view, cursor + 38, 0);
      writeUint32(view, cursor + 42, item.offset);
      out.set(item.nameBytes, cursor + 46);
      cursor += 46 + item.nameBytes.length;
    }

    writeUint32(view, cursor, 0x06054b50);
    writeUint16(view, cursor + 4, 0);
    writeUint16(view, cursor + 6, 0);
    writeUint16(view, cursor + 8, prepared.length);
    writeUint16(view, cursor + 10, prepared.length);
    writeUint32(view, cursor + 12, centralTotal);
    writeUint32(view, cursor + 16, centralOffset);
    writeUint16(view, cursor + 20, 0);

    return out;
  }

  return {
    crc32,
    decodeBase64,
    encodeUtf8,
    buildZipBytes
  };
});
