// 3MF / STL parsing, geometry checks, and 3MF printer conversion.
(function () {
  const dec = new TextDecoder();

  function analyzeTriangles(tris) {
    // tris: flat array of [x,y,z] triples (sampled). Honest, simple checks only.
    if (!tris.length) return null;
    let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (const v of tris) for (let i = 0; i < 3; i++) {
      if (v[i] < min[i]) min[i] = v[i];
      if (v[i] > max[i]) max[i] = v[i];
    }
    const size = max.map((m, i) => +(m - min[i]).toFixed(1));
    let overhang = 0, faces = 0;
    for (let i = 0; i + 2 < tris.length; i += 3) {
      const [a, b, c] = [tris[i], tris[i + 1], tris[i + 2]];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz);
      if (!len) continue;
      nz /= len;
      faces++;
      const zc = (a[2] + b[2] + c[2]) / 3;
      // Downward-facing (>~55° from vertical) and not sitting on the plate.
      if (nz < -0.57 && zc - min[2] > 0.6) overhang++;
    }
    return { size, min, max, overhangRatio: faces ? overhang / faces : 0, sampledFaces: faces };
  }

  function geometryFlags(geo, buildVolume) {
    const flags = [];
    if (!geo) return flags;
    const [x, y, z] = geo.size;
    if (x > buildVolume.x || y > buildVolume.y || z > buildVolume.z)
      flags.push({ id: 'too-big', text: `Model is ${x} × ${y} × ${z} mm — bigger than your build volume (${buildVolume.x} × ${buildVolume.y} × ${buildVolume.z} mm). It will not fit as-is.` });
    if (geo.overhangRatio > 0.04)
      flags.push({ id: 'overhang', text: `About ${Math.round(geo.overhangRatio * 100)}% of sampled faces are steep overhangs. Supports are likely needed.` });
    const dims = [x, y, z].slice().sort((a, b) => a - b);
    if (dims[0] < 1.2 && dims[2] > 40)
      flags.push({ id: 'thin', text: `Thinnest dimension is ${dims[0]} mm on a large part — fragile, and adhesion/orientation will matter.` });
    if (z < 3 && x > 60 && y > 60)
      flags.push({ id: 'flat', text: `Large flat part (${x} × ${y} × ${z} mm) — warping and first-layer adhesion are the risks.` });
    if (z > 120 && Math.min(x, y) < 35)
      flags.push({ id: 'tall', text: `Tall and narrow (${z} mm tall) — stability/brim will matter.` });
    return flags;
  }

  async function parse3MF(buffer, fileName) {
    const zip = STBZip.readZip(buffer);
    const out = { kind: '3mf', fileName, zip, settings: null, printerModel: null, filaments: [], geo: null, objectName: null, plates: [] };
    // Plate preview images embedded by the slicer (Metadata/plate_1.png, ...).
    const plateNames = zip.names
      .map(n => { const m = n.match(/^Metadata\/plate_(\d+)\.png$/); return m ? { n, idx: +m[1] } : null; })
      .filter(Boolean).sort((a, b) => a.idx - b.idx);
    for (const pn of plateNames) {
      const bytes = await zip.extract(pn.n);
      if (!bytes) continue;
      let bin = '';
      for (let i = 0; i < bytes.length; i += 8192)
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
      out.plates.push({ index: pn.idx, img: 'data:image/png;base64,' + btoa(bin) });
    }
    const ps = await zip.extract('Metadata/project_settings.config');
    if (ps) {
      try { out.settings = JSON.parse(dec.decode(ps)); } catch (e) { /* leave null */ }
    }
    if (out.settings) {
      out.printerModel = out.settings.printer_model || null;
      const ids = out.settings.filament_settings_id || [];
      const types = out.settings.filament_type || [];
      const colours = out.settings.filament_colour || [];
      out.filaments = ids.map((id, i) => ({ preset: id, type: types[i] || '', colour: colours[i] || '' }));
    }
    const si = await zip.extract('Metadata/slice_info.config');
    if (si) {
      const text = dec.decode(si);
      const used = [...text.matchAll(/<filament[^>]*type="([^"]*)"[^>]*color="([^"]*)"/g)]
        .map(m => ({ type: m[1], colour: m[2] }));
      if (used.length) out.usedFilaments = used;
      const obj = text.match(/<object[^>]*name="([^"]*)"/);
      if (obj) out.objectName = obj[1];
    }
    // Geometry: every object model file = one plate, full mesh + paint color.
    const modelNames = zip.names.filter(n => /^3D\/Objects\/.*\.model$/i.test(n))
      .sort((a, b) => (parseInt(a.match(/(\d+)\.model$/i)[1]) || 0) - (parseInt(b.match(/(\d+)\.model$/i)[1]) || 0));
    const fallback = zip.names.find(n => /3D\/3dmodel\.model$/i.test(n));
    const names = modelNames.length ? modelNames : (fallback ? [fallback] : []);
    out.plateMeshes = [];
    for (const modelName of names) {
      const data = await zip.extract(modelName);
      if (!data || data.length >= 20 * 1024 * 1024) { out.plateMeshes = []; break; }
      const text = dec.decode(data);
      const verts = [];
      const vre = /<vertex x="([-\d.eE+]+)" y="([-\d.eE+]+)" z="([-\d.eE+]+)"/g;
      let m;
      while ((m = vre.exec(text)) && verts.length < 900000) verts.push([+m[1], +m[2], +m[3]]);
      const tris = [], colors = [];
      const tre = /<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"(?:[^>]*paint_color="([^"]*)")?/g;
      while ((m = tre.exec(text))) {
        const a = verts[+m[1]], b = verts[+m[2]], c = verts[+m[3]];
        if (a && b && c) {
          tris.push(a, b, c);
          const pc = m[4] || '';
          colors.push(pc === '8' || (pc.length > 1 && /[8A]/.test(pc)) ? 1 : 0);
        }
        if (tris.length > 750000) break;
      }
      if (tris.length) out.plateMeshes.push({ mesh: tris, colors });
    }
    if (out.plateMeshes.length) {
      out.mesh = out.plateMeshes[0].mesh;
      out.geo = analyzeTriangles(out.mesh);
    }
    return out;
  }

  function parseSTL(buffer, fileName) {
    const view = new DataView(buffer);
    const tris = [];
    const isBinary = buffer.byteLength >= 84 && 84 + view.getUint32(80, true) * 50 === buffer.byteLength;
    if (isBinary) {
      const n = view.getUint32(80, true);
      const step = Math.max(1, Math.floor(n / 250000));
      for (let i = 0; i < n; i += step) {
        const o = 84 + i * 50 + 12;
        for (let v = 0; v < 3; v++)
          tris.push([view.getFloat32(o + v * 12, true), view.getFloat32(o + v * 12 + 4, true), view.getFloat32(o + v * 12 + 8, true)]);
      }
    } else {
      const text = dec.decode(new Uint8Array(buffer));
      const re = /vertex\s+([-\d.eE+]+)\s+([-\d.eE+]+)\s+([-\d.eE+]+)/g;
      let m, all = [];
      while ((m = re.exec(text))) all.push([+m[1], +m[2], +m[3]]);
      const step = Math.max(1, Math.floor(all.length / 750000)) * 3;
      for (let i = 0; i + 2 < all.length; i += step) tris.push(all[i], all[i + 1], all[i + 2]);
    }
    return { kind: 'stl', fileName, settings: null, printerModel: null, filaments: [], geo: analyzeTriangles(tris), mesh: tris };
  }

  // Rewrite a 3MF's project settings to Evan's saved printer. Designer process
  // and filament settings are preserved; the file must be re-sliced in Bambu Studio.
  async function convert3MF(parsed, printer) {
    if (!parsed.settings) return { ok: false, reason: 'This 3MF has no project settings to convert.' };
    const geo = parsed.geo;
    if (geo && (geo.size[0] > printer.buildVolume.x || geo.size[1] > printer.buildVolume.y || geo.size[2] > printer.buildVolume.z))
      return { ok: false, reason: `Model (${geo.size.join(' × ')} mm) does not fit your build volume (${printer.buildVolume.x} × ${printer.buildVolume.y} × ${printer.buildVolume.z} mm). Conversion not possible without scaling or splitting.` };
    const s = JSON.parse(JSON.stringify(parsed.settings));
    s.printer_model = printer.model;
    s.printer_settings_id = `${printer.model} ${printer.nozzle} nozzle`;
    s.curr_bed_type = printer.plateConfig;
    s.nozzle_diameter = [String(printer.nozzle)];
    s.printable_area = ['0x0', `${printer.buildVolume.x}x0`, `${printer.buildVolume.x}x${printer.buildVolume.y}`, `0x${printer.buildVolume.y}`];
    s.printable_height = String(printer.buildVolume.z);
    const enc = new TextEncoder();
    const files = [];
    for (const name of parsed.zip.names) {
      if (name.endsWith('/')) continue;
      if (/plate_\d+\.gcode$/i.test(name)) continue; // stale sliced gcode for the old printer
      let data;
      if (name === 'Metadata/project_settings.config') data = enc.encode(JSON.stringify(s, null, 4));
      else data = await parsed.zip.extract(name);
      if (data) files.push({ name, data });
    }
    return { ok: true, blob: STBZip.writeZip(files) };
  }

  window.STBParse = { parse3MF, parseSTL, geometryFlags, convert3MF, analyzeTriangles };
})();
