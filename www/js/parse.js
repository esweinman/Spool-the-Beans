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
    let overhang = 0, faces = 0, overhangArea = 0, overhangMaxZ = 0;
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
      if (nz < -0.57 && zc - min[2] > 0.6) { overhang++; overhangArea += len / 2; if (zc - min[2] > overhangMaxZ) overhangMaxZ = zc - min[2]; }
    }
    return { size, min, max, overhangRatio: faces ? overhang / faces : 0, sampledFaces: faces, overhangArea: Math.round(overhangArea), overhangMaxZ: Math.round(overhangMaxZ) };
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
    const ms = await zip.extract('Metadata/model_settings.config');
    if (ms && out.filaments) {
      const textMs = dec.decode(ms);
      const extruders = [...new Set([...textMs.matchAll(/key="extruder" value="(\d+)"/g)].map(m => parseInt(m[1], 10)))];
      if (extruders.length) out.usedFilaments = extruders.map(e => out.filaments[e - 1]).filter(Boolean);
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
    // Geometry: decimated mesh from build items + components, with transforms,
    // so huge painted files still rotate. Paint color sampled per triangle.
    out.plateMeshes = [];
    try {
      const mainName = zip.names.find(n => /3D\/3dmodel\.model$/i.test(n));
      const mainData = mainName ? await zip.extract(mainName) : null;
      const mainText = mainData ? dec.decode(mainData) : '';
      const parseT = t => (t || '1 0 0 0 1 0 0 0 1 0 0 0').trim().split(/\s+/).map(Number);
      const applyT = (v, m) => [
        m[0]*v[0] + m[3]*v[1] + m[6]*v[2] + m[9],
        m[1]*v[0] + m[4]*v[1] + m[7]*v[2] + m[10],
        m[2]*v[0] + m[5]*v[1] + m[8]*v[2] + m[11]];
      // object id -> components [{path, objectid, transform}]
      const compMap = {};
      for (const om of mainText.matchAll(/<object id="(\d+)"[^>]*>([\s\S]*?)<\/object>/g)) {
        const comps = [...om[2].matchAll(/<component[^>]*p:path="([^"]*)"[^>]*objectid="(\d+)"[^>]*(?:transform="([^"]*)")?/g)]
          .map(c => ({ path: c[1].replace(/^\//, ''), objectid: c[2], t: parseT(c[3]) }));
        if (comps.length) compMap[om[1]] = comps;
      }
      const items = [...mainText.matchAll(/<item objectid="(\d+)"[^>]*(?:transform="([^"]*)")?/g)]
        .map(i => ({ objectid: i[1], t: parseT(i[2]) }));
      const msData = await zip.extract('Metadata/model_settings.config');
      const subtype = {}; const objNames = {};
      if (msData) {
        const ms = dec.decode(msData);
        for (const om of ms.matchAll(/<object id="(\d+)"[^>]*>([\s\S]*?)<\/object>/g)) {
          const nm = om[2].match(/<metadata key="name" value="([^"]*)"/);
          if (nm) objNames[om[1]] = nm[1];
          for (const pm of om[2].matchAll(/<part id="(\d+)" subtype="([^"]*)"/g))
            subtype[om[1] + ':' + pm[1]] = pm[2]; }
      }
      const paintCache = {};
      const decodePaint = pc => {
        if (!pc) return 0;
        if (pc in paintCache) return paintCache[pc];
        const nib = [...pc].reverse().map(ch => parseInt(ch, 16));
        let pos = 0;
        const read = () => {
          const code = nib[pos++] || 0, split = code & 3, hi = code >> 2;
          if (!split) {
            if (hi < 3) return { [hi]: 1 };
            const z = nib[pos++] || 0;
            if (z <= 13) return { [3 + z]: 1 };
            const lo = nib[pos++] || 0, hi2 = nib[pos++] || 0;
            return { [17 + (lo | (hi2 << 4))]: 1 };
          }
          const out = {};
          for (let i = 0; i < split + 1; i++) {
            const child = read();
            for (const k in child) out[k] = (out[k] || 0) + child[k] / (split + 1);
          }
          return out;
        };
        const dist = read();
        let best = 0, bw = -1;
        for (const k in dist) if (dist[k] > bw) { bw = dist[k]; best = +k; }
        paintCache[pc] = Math.max(0, best - 1);
        return paintCache[pc];
      };
      const fileCache = {};
      const tris = [], colors = []; const objectMeshes = []; const previewTris = [], previewColors = [];
      const MAX_TRIS = 400000;
      for (const item of items) {
        const itemStart = colors.length;
        const comps = compMap[item.objectid] || [];
        for (const comp of comps) {
          const st = subtype[item.objectid + ':' + comp.objectid];
          if (st && st !== 'normal_part') continue;
          if (!(comp.path in fileCache)) {
            const d = await zip.extract(comp.path);
            fileCache[comp.path] = d ? dec.decode(d) : '';
          }
          const text = fileCache[comp.path];
          const objRe = new RegExp('<object id="' + comp.objectid + '"[^>]*>([\\s\\S]*?)</object>');
          const om = text.match(objRe);
          if (!om) continue;
          const body = om[1];
          const verts = [];
          const vre = /<vertex x="([-\d.eE+]+)" y="([-\d.eE+]+)" z="([-\d.eE+]+)"/g;
          let m;
          while ((m = vre.exec(body))) verts.push([+m[1], +m[2], +m[3]]);
          const triMatches = [...body.matchAll(/<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"(?:[^>]*paint_color="([^"]*)")?/g)];
          // Vertex clustering: snap verts to a grid so decimation stays solid.
          const cell = 0;
          const snapped = cell ? verts.map(v => v.map(x => Math.round(x / cell) * cell)) : verts;
          const stride = Math.max(1, Math.ceil(triMatches.length / MAX_TRIS));
          for (let i = 0; i < triMatches.length; i += stride) {
            const tm = triMatches[i];
            const a = snapped[+tm[1]], b = snapped[+tm[2]], c = snapped[+tm[3]];
            if (!a || !b || !c) continue;
            if (cell && ((a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2]) || (b[0]===c[0]&&b[1]===c[1]&&b[2]===c[2]) || (a[0]===c[0]&&a[1]===c[1]&&a[2]===c[2]))) continue;
            const pc = tm[4] || '';
            for (const v of [a, b, c]) { tris.push(applyT(applyT(v, comp.t), item.t)); previewTris.push(applyT(v, comp.t)); }
            previewColors.push(decodePaint(pc));
            colors.push(decodePaint(pc));
            if (colors.length >= MAX_TRIS) break;
          }
        }
        if (colors.length > itemStart)
          objectMeshes.push({ name: objNames[item.objectid] || ('Object ' + (objectMeshes.length + 1)),
            mesh: tris.slice(itemStart * 3), colors: colors.slice(itemStart) });
      }
      if (tris.length) out.plateMeshes.push({ mesh: tris, colors });
      out.objectMeshes = objectMeshes;
    } catch (e) { out.plateMeshes = []; }
    // Printproof parser (MIT) for preview mesh: exact paint subdivision.
    try {
      if (window.STBPrintproof && buffer.byteLength < 25 * 1024 * 1024) {
        const pp = await window.STBPrintproof.parse3MF(buffer);
        const pms = (pp.plates || []).map(pl => {
          const mesh = [], colors = [];
          for (const ch of pl.meshChunks || []) {
            const pos = ch.positions;
            for (let i = 0; i + 2 < pos.length; i += 3) mesh.push([pos[i], pos[i+1], pos[i+2]]);
            for (let f = 0; f < ch.faceCount; f++) colors.push(Math.max(0, (ch.filamentIndex || 1) - 1));
          }
          return { mesh, colors };
        }).filter(pm => pm.mesh.length);
        if (pms.length) { out.plateMeshes = pms; out.objectMeshes = []; out.pp = pp; }
      }
    } catch (e) { /* keep fallback mesh */ }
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
  async function convert3MF(parsed, printer, overrides) {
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
    if (overrides) for (const k in overrides) {
      // Dual-nozzle files store per-nozzle arrays; keep shape, set every entry
      s[k] = Array.isArray(s[k]) ? s[k].map(() => Array.isArray(overrides[k]) ? overrides[k][0] : overrides[k]) : overrides[k];
      if (Array.isArray(overrides[k]) && k === 'filament_settings_id') s[k] = overrides[k];
    }
    // Process preset must belong to target printer, not source (e.g. A1)
    s.print_settings_id = (overrides && overrides._presetName) || ((s.print_settings_id || '').includes('@BBL')
      ? s.print_settings_id.replace(/@BBL \w+/, '@BBL ' + printer.model.replace('Bambu Lab ', ''))
      : '0.20mm Standard @BBL ' + printer.model.replace('Bambu Lab ', ''));
    delete s._presetName;
    if (Array.isArray(s.filament_settings_id)) {
      const n = s.filament_settings_id.length;
      for (const k in s) if (Array.isArray(s[k]) && s[k].length > n && /filament|nozzle|plate_temp|retraction|flow_ratio|density|colour|color/i.test(k))
        s[k] = s[k].slice(0, n);
    }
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
    return { ok: true, blob: await STBZip.writeZipAsync(files) };
  }

  window.STBParse = { parse3MF, parseSTL, geometryFlags, convert3MF, analyzeTriangles };
})();
