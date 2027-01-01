// Minimal ZIP reader/writer (store + deflate-raw inflate via DecompressionStream).
// Enough for 3MF (which is a zip) with no bundled dependencies.
(function () {
  const CRC_TABLE = (() => {
    const t = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c;
    }
    return t;
  })();
  function crc32(bytes) {
    let c = -1;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  }

  function readZip(buffer) {
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    // Find End Of Central Directory
    let eocd = -1;
    for (let i = bytes.length - 22; i >= 0 && i > bytes.length - 66000; i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('Not a zip/3MF file');
    const count = view.getUint16(eocd + 10, true);
    let off = view.getUint32(eocd + 16, true);
    const entries = new Map();
    const dec = new TextDecoder();
    for (let n = 0; n < count; n++) {
      if (view.getUint32(off, true) !== 0x02014b50) break;
      const method = view.getUint16(off + 10, true);
      const compSize = view.getUint32(off + 20, true);
      const nameLen = view.getUint16(off + 28, true);
      const extraLen = view.getUint16(off + 30, true);
      const commentLen = view.getUint16(off + 32, true);
      const localOff = view.getUint32(off + 42, true);
      const name = dec.decode(bytes.subarray(off + 46, off + 46 + nameLen));
      entries.set(name, { method, compSize, localOff });
      off += 46 + nameLen + extraLen + commentLen;
    }
    async function extract(name) {
      const e = entries.get(name);
      if (!e) return null;
      const lo = e.localOff;
      if (view.getUint32(lo, true) !== 0x04034b50) throw new Error('Bad zip entry ' + name);
      const nl = view.getUint16(lo + 26, true);
      const xl = view.getUint16(lo + 28, true);
      const start = lo + 30 + nl + xl;
      const comp = bytes.subarray(start, start + e.compSize);
      if (e.method === 0) return new Uint8Array(comp);
      if (e.method === 8) {
        const stream = new Blob([comp]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return new Uint8Array(await new Response(stream).arrayBuffer());
      }
      throw new Error('Unsupported zip compression method ' + e.method);
    }
    return { names: [...entries.keys()], extract };
  }

  async function deflateRaw(data) {
    const stream = new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function writeZipAsync(files) {
    const out = [];
    for (const f of files) {
      const comp = f.data.length > 1024 ? await deflateRaw(f.data) : f.data;
      out.push(comp.length < f.data.length
        ? { name: f.name, data: f.data, comp, method: 8 }
        : { name: f.name, data: f.data, comp: f.data, method: 0 });
    }
    return writeZip(out);
  }
  function writeZip(files) {
    // files: [{name, data:Uint8Array, comp?, method?}]
    const enc = new TextEncoder();
    const chunks = [];
    const central = [];
    let offset = 0;
    for (const f of files) {
      const nameBytes = enc.encode(f.name);
      const crc = crc32(f.data);
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(8, f.method || 0, true);
      local.setUint32(14, crc, true);
      local.setUint32(18, (f.comp || f.data).length, true);
      local.setUint32(22, f.data.length, true);
      local.setUint16(26, nameBytes.length, true);
      chunks.push(new Uint8Array(local.buffer), nameBytes, f.comp || f.data);
      const cen = new DataView(new ArrayBuffer(46));
      cen.setUint32(0, 0x02014b50, true);
      cen.setUint16(4, 20, true);
      cen.setUint16(6, 20, true);
      cen.setUint32(16, crc, true);
      cen.setUint16(10, f.method || 0, true);
      cen.setUint32(20, (f.comp || f.data).length, true);
      cen.setUint32(24, f.data.length, true);
      cen.setUint16(28, nameBytes.length, true);
      cen.setUint32(42, offset, true);
      central.push(new Uint8Array(cen.buffer), nameBytes);
      offset += 30 + nameBytes.length + (f.comp || f.data).length;
    }
    const centralSize = central.reduce((s, c) => s + c.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, centralSize, true);
    end.setUint32(16, offset, true);
    return new Blob([...chunks, ...central, new Uint8Array(end.buffer)], { type: 'application/octet-stream' });
  }

  window.STBZip = { readZip, writeZip, writeZipAsync, crc32 };
})();
