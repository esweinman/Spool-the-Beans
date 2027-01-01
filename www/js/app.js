// Spool the Beans! — main app. Data stored on phone (localStorage).
(function () {
  'use strict';
  const APP_VERSION_FALLBACK = '3.1.3';
  const REPO = 'esweinman/Spool-the-Beans';
  const CHANGELOG = [
    { version: '1.9.3', date: '2026-12-31', notes: ['Fast/Fine results list every speed setting, marking ones already baked into the file.'] },
    { version: '1.9.2', date: '2026-12-31', notes: ['Switching tabs keeps your setup; Home returns to it. Only Reset clears it.'] },
    { version: '1.9.1', date: '2026-12-31', notes: ['Which plate: Next button uses the plate you are viewing in the preview.'] },
    { version: '1.9.0', date: '2026-12-31', notes: ['Live tab: watch the printer camera over your local network (needs LAN mode liveview ON on the printer).'] },
    { version: '1.8.0', date: '2026-12-31', notes: ['Print colors: only slots of the chosen material; auto-mapped colors (e.g. A2 grey) show in labels and preview immediately.'] },
    { version: '1.7.9', date: '2026-12-31', notes: ['Choose filament RECOMMENDED option is your calibrated filament preset and picks it explicitly.'] },
    { version: '1.7.8', date: '2026-12-31', notes: ['Slot pick updates project color and preview. Save setup goes to History only; marking Successful adds the preset. Presets page is a finalized list with Export/Delete/Back.'] },
    { version: '1.7.7', date: '2026-12-31', notes: ['Results: pick which loaded slot/color each project color prints in; warnings update.'] },
    { version: '1.7.6', date: '2026-12-31', notes: ['Results show only changes; Already right card and no-op changes removed.'] },
    { version: '1.7.5', date: '2026-12-31', notes: ['Choose filament recommends your calibrated preset filament first for that material (e.g. Polymaker PETG over other PETG).'] },
    { version: '1.7.4', date: '2026-12-31', notes: ['3D preview now shows the top of the model, not the underside.'] },
    { version: '1.7.3', date: '2026-12-31', notes: ['Reset button in the walkthrough clears the upload so you can pick again.'] },
    { version: '1.7.2', date: '2026-12-31', notes: ['Select multiple STLs: switch plates in the preview. First question asks which plate you are printing (multi-plate 3MF too).'] },
    { version: '1.7.1', date: '2026-12-31', notes: ['Removed GEOMETRY warning cards; recommendations cover it in the walkthrough.'] },
    { version: '1.7.0', date: '2026-12-31', notes: ['Filament types owned: Add .csv replaces the list from a two-column file (Brand and filament, Color name); colors auto-populate from color name.'] },
    { version: '1.6.9', date: '2026-12-31', notes: ['Export presets (.json): choose any presets, filament or process.'] },
    { version: '1.6.8', date: '2026-12-31', notes: ['Settings: Filament types owned button (between Printer and Filament presets) with color preview swatches; list moved from Presets. Tap a filament to set its color.'] },
    { version: '1.6.7', date: '2026-12-31', notes: ['3MF preview popup now rotates the actual plate mesh in its filament colors.'] },
    { version: '1.6.6', date: '2026-12-31', notes: ['3MF preview popup: colored model, drag to move, pinch to zoom.', 'STL preview: correct WebGL render, tap for drag-to-rotate popup.'] },
    { version: '1.6.5', date: '2026-12-31', notes: ['Tap the preview for a big 3D popup: drag to rotate, pinch to zoom, tap outside to close.', 'Settings: Printer, Filament presets, and Printer connection are buttons opening their own windows.'] },
    { version: '1.6.4', date: '2026-12-31', notes: ['Export process presets from the Presets page: tick which ones, each downloads as a Bambu Studio-importable .json.'] },
    { version: '1.6.3', date: '2026-12-31', notes: ['One Save setup + preset button does both: saves the print run to History and the settings as a preset (suggested name), linked together.'] },
    { version: '1.6.2', date: '2026-12-31', notes: ['Model preview from the plate images embedded in the 3MF, with a Plate 1 / Plate 2 switcher on multi-plate files. Shown on upload, first question, and results.'] },
    { version: '1.6.1', date: '2026-12-31', notes: ['Optional support interface filament dropdown on the supports screen (different-material filaments only, None by default). Results add Support tab → Support/raft interface filament, and the preset name gets -<Material>Interface.'] },
    { version: '1.6.0', date: '2026-12-30', notes: ['Slot check adapts to your filament choice and what the AMS shows: each project filament maps to a loaded spool of the chosen material, so a 2-colour file with 2 PETG loaded no longer warns about the file\'s original PLA.'] },
    { version: '1.5.9', date: '2026-12-30', notes: ['Results end with a preset comparison against presets saved in the app. No match suggests a name: Brand-Filament-Nozzle-Speed-SupportType (e.g. Polymaker-PETG-0.4-Fast-TreeStandard, with -Brim appended when a brim is used), prefilled in Save as new preset.'] },
    { version: '1.5.8', date: '2026-12-30', notes: ['Normal (pillar) supports are no longer suggested — supports question offers Tree standard and Tree slim only.'] },
    { version: '1.5.7', date: '2026-12-30', notes: ['Removed the test notification button from Settings.'] },
    { version: '1.5.6', date: '2026-12-30', notes: ['Update popup survives screen changes — it reappears if wiped, and the download keeps running in the background with a wake lock.'] },
    { version: '1.5.5', date: '2026-12-30', notes: ['Already-right now checks the file\'s actual settings against Fast preset targets — a setting already at the target is listed as already right, not as a change.'] },
    { version: '1.5.4', date: '2026-12-30', notes: ['Background update check now runs hourly instead of every 6 hours, so the icon badge appears sooner. Settings gets a Send test notification button to verify badges.'] },
    { version: '1.5.3', date: '2026-12-30', notes: ['Slot mapping now checks against the filament you chose, not just the file\'s original filament — choosing PETG no longer warns that no slot matches the file\'s PLA.'] },
    { version: '1.5.2', date: '2026-12-30', notes: ['Filament recommendation is now part-based: functional parts (tool/case/bracket/mount…) recommend PETG, decorative parts recommend PLA, flexible parts recommend TPU if you have it — with the reason shown.'] },
    { version: '1.5.1', date: '2026-12-30', notes: ['Choose filament second choice is now a different material (e.g. PETG when the recommendation is PLA), not another PLA.'] },
    { version: '1.5.0', date: '2026-12-30', notes: ['New Choose filament step before results: recommended filament (yellow badge), a fine second choice, or pick from the full list. Live slots no longer show -1% remaining.'] },
    { version: '1.4.8', date: '2026-12-30', notes: ['Walkthrough now says to use the serial number from the Bambu Lab X2D row. LAN code fields get an eye icon to show what you typed.'] },
    { version: '1.4.7', date: '2026-12-30', notes: ['Connection walkthrough simplified to 2 steps: IP + access code fields right under Step 1 (same printer page), serial under Step 2.'] },
    { version: '1.4.6', date: '2026-12-30', notes: ['Connection walkthrough corrected for the X2D: access code is under Settings → LAN Only, serial under Device and Serial Number.'] },
    { version: '1.4.5', date: '2026-12-30', notes: ['Updates now pre-download in the background when found, so tapping Update now installs instantly instead of waiting on a download.'] },
    { version: '1.4.4', date: '2026-12-30', notes: ['First-time printer connection walkthrough: step-by-step where to find the IP, access code, and serial on the printer, then enter, test, and save — with a Skip for now option.'] },
    { version: '1.4.3', date: '2026-12-30', notes: ['Results no longer repeat geometry warnings you already answered in the questions (supports/brim). Printer card now plainly says the live slot check is off until printer details are added in Settings.'] },
    { version: '1.4.2', date: '2026-12-30', notes: ['Update downloads now use 4 parallel connections instead of one slow stream.'] },
    { version: '1.4.1', date: '2026-12-30', notes: ['Each question now marks the recommended option for this file with a yellow RECOMMENDED badge (supports by overhang severity, brim by shape, speed/finish by size and designer layer height).'] },
    { version: '1.4.0', date: '2026-12-30', notes: ['Changelog is now a card in Settings — tap to open the 3 most recent changes. The app checks for updates in the background every 6 hours and puts a badge/notification on its icon when a new version is ready.'] },
    { version: '1.3.4', date: '2026-12-30', notes: ['Update popup cleaned up: solid card, just the version and Update now, then Android\'s own install prompt.'] },
    { version: '1.3.3', date: '2026-12-30', notes: ['Wrong-printer 3MFs now convert automatically on upload — no Convert button. The card says it converted the file for your printer.'] },
    { version: '1.3.2', date: '2026-12-30', notes: ['When geometry says supports are needed, "No supports" is no longer offered — choose Tree standard (more stability), Tree slim (easier to break away), or Normal.'] },
    { version: '1.3.1', date: '2026-12-30', notes: ['Removed the "What are you printing?" question — history matching now runs off the file/object name automatically. Faster builds: Gradle wrapper jar committed, no regeneration steps.'] },
    { version: '1.3.0', date: '2026-12-30', notes: ['Printer is now a preset: it lives at the top of the Presets page (tap to edit model, nozzle, plate, build volume, or change printer). Presets page is grouped into cards: Printer, Filament presets, Process presets, Filament types. Settings is slimmed down to printer connection + app version/changelog. Upload picker no longer greys out .3mf files on Android (type detected from file contents).'] },
    { version: '1.2.0', date: '2026-12-30', notes: ['Updates are fully in-app: a popup on open when a new version exists, download with progress inside the app, then Android\'s install confirm. No browser, no Downloads folder.'] },
    { version: '1.1.0', date: '2026-12-28', notes: ['First-run printer picker: pick your printer from a searchable list before anything else; change it later in Settings. Printer-specific logic (live slots, AMS/aux mapping, Bambu Studio tabs, 3MF conversion) now applies only where your printer has that feature. Removed no-file mode.'] },
    { version: '1.0.0', date: '2026-12-28', notes: ['First full build: upload 3MF/STL, printer-mismatch comparison + conversion, smart branching, live AMS/external slot check, changes by Bambu Studio tab, history with success/failure learning loop, Presets page, editable filament types and presets, preset file import/export, update check on open.'] }
  ];

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const DEFAULT_STATE = () => ({
    settings: {
      printerPicked: false, printerId: '',
      printerModel: '', printerLabel: '',
      printerFeatures: { bambu: false, ams: false, dual: false },
      nozzle: '0.4', nozzleType: '', plate: '', plateConfig: '',
      buildVolume: { x: 256, y: 256, z: 256 },
      printerIp: '', printerSerial: '', printerAccessCode: ''
    },
    filaments: [
      'SUNLU PLA+ 2.0', 'SUNLU PLA+', 'Amolen Silk PLA', 'SUNLU Marble PLA', 'SUNLU Wood PLA',
      'ELEGOO Wood PLA', 'Polymaker PETG', 'Inland PETG', 'Kexcelled PETG',
      'Creality Hyper PLA-CF', 'HIRIWESYPA Matte PLA', 'Generic PLA', 'Generic PETG'
    ].map(name => ({ id: uid(), name, material: name.includes('PETG') ? 'PETG' : 'PLA' })),
    presets: [
      { id: uid(), name: 'Sunlu PLA+ 2.0 @ 0.4 - Calibrated', kind: 'filament', filament: 'SUNLU PLA+ 2.0', printer: 'Bambu Lab X2D', date: '2026-12-28', status: 'ongoing', flowRatio: '0.9212', kFactor: '0.020', notes: 'Calibrated on main nozzle, 0.4 Standard. Force-cool end G-code in Bambu Studio preset.', changes: [], linkedSetups: [] },
      { id: uid(), name: 'Amolen Silk PLA - Calibrated', kind: 'filament', filament: 'Amolen Silk PLA', printer: 'Bambu Lab X2D', date: '2026-12-28', status: 'ongoing', flowRatio: '', kFactor: '', notes: '', changes: [], linkedSetups: [] },
      { id: uid(), name: '0.20mm Standard @BBL X2D - Fast', kind: 'process', filament: 'SUNLU PLA+ 2.0', printer: 'Bambu Lab X2D', date: '2026-12-28', status: 'ongoing', flowRatio: '', kFactor: '', notes: 'Unvalidated — testing on X2D Tool Case inserts reprint. Base: 0.20mm Standard @BBL X2D. General PLA functional parts; speeds assume max volumetric ~16 mm³/s.',
        changes: [
          { tab: 'Quality', setting: 'Layer height', from: '0.20 mm', to: '0.28 mm' },
          { tab: 'Quality', setting: 'Ironing', from: 'On', to: 'Off' },
          { tab: 'Strength', setting: 'Sparse infill density', from: '12%', to: '8%' },
          { tab: 'Strength', setting: 'Sparse infill pattern', from: 'Gyroid', to: 'Grid' },
          { tab: 'Strength', setting: 'Top shell layers', from: '5', to: '3' },
          { tab: 'Strength', setting: 'Bottom shell layers', from: '5', to: '3' },
          { tab: 'Speed', setting: 'Outer wall speed', from: '50 mm/s', to: '80 mm/s' },
          { tab: 'Speed', setting: 'Initial layer speed', from: '50 mm/s', to: '60 mm/s' }
        ], linkedSetups: [] }
    ],
    history: [],
    learning: []
  });

  let state;
  try { state = JSON.parse(localStorage.getItem('stb-state')) || DEFAULT_STATE(); }
  catch (e) { state = DEFAULT_STATE(); }
  // Existing installs (saved before the picker existed) already have a printer.
  if (state.settings && state.settings.printerPicked === undefined) {
    state.settings.printerPicked = !!state.settings.printerLabel;
    const match = (window.STBPrinters ? STBPrinters.PRINTERS : [])
      .find(x => x.model.toLowerCase() === String(state.settings.printerModel || '').toLowerCase());
    state.settings.printerId = match ? match.id : 'custom';
    state.settings.printerFeatures = match
      ? { bambu: !!match.bambu, ams: !!match.ams, dual: !!match.dual }
      : { bambu: /bambu/i.test(state.settings.printerModel || ''), ams: /bambu/i.test(state.settings.printerModel || ''), dual: /x2d|h2d|h2c/i.test(state.settings.printerModel || '') };
  }
  if (!Array.isArray(state.learning)) state.learning = [];
  if (!state.learningSeeded) {
    state.learningSeeded = true;
    for (const pr of (state.presets || []).filter(x => x.kind === 'process' && x.status === 'proven'))
      if (!state.learning.some(r => r.presetName === pr.name))
        state.learning.push({ date: pr.date || '', outcome: 'success', filament: pr.filament || '',
          presetName: pr.name, failureReason: '', changes: (pr.changes || []).map(c => ({ tab: c.tab, setting: c.setting, to: c.to })) });
  }
  let saveTimer=null; const save = () => { clearTimeout(saveTimer); saveTimer=setTimeout(()=>{ try{localStorage.setItem('stb-state', JSON.stringify(state));}catch(e){} }, 150); };

  let appVersion = APP_VERSION_FALLBACK;
  let screen = 'home'; // home | flow | history | presets | settings | setup | presetEdit | filamentEdit | printerPicker
  let pickerReturn = 'home'; // where the printer picker returns to
  let pickerQuery = '';
  let flow = null;     // active decision flow
  let viewingSetupId = null;
  let editingPresetId = null;
  let presetReturn = 'presets';
  let editingFilamentId = null;

  const $app = document.getElementById('app');
  const printer = () => ({
    model: state.settings.printerModel, label: state.settings.printerLabel,
    nozzle: state.settings.nozzle, plate: state.settings.plate,
    plateConfig: state.settings.plateConfig, buildVolume: state.settings.buildVolume
  });
  // Printer-specific features, used only where the selected printer has them.
  const caps = () => state.settings.printerFeatures || { bambu: false, ams: false, dual: false };

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  const ICONS = {
    gear: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3.2"/><path d="M12.2.5M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2.5.1.27 17l2.2.5.1.29.1 4.9 17 7M7 17l-2.2.5.1"/></svg>',
    home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/></svg>',
    hist: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>',
    preset: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><rect x="13" y="4" width="4" height="4" rx="1"/><rect x="7" y="10" width="4" height="4" rx="1"/><rect x="15" y="16" width="4" height="4" rx="1"/></svg>',
    live: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg>',
    upload: '<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#14b8a6" stroke-width="1.7"><path d="M12 16V4m0 0 4 4m-4-4L8 8"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>'
  };

  function shell(body) {
    const navBtn = (id, icon, label) =>
      `<button class="${screen === id || (id === 'home' && screen === 'flow') || (id === 'history' && screen === 'setup') || (id === 'presets' && (screen === 'presetEdit' || screen === 'filamentEdit' || screen === 'printerEdit')) ? 'on' : ''}" data-nav="${id}">${icon}${label}</button>`;
    $app.innerHTML = `
      <header class="top">
        <div class="logo">Spool the Beans<span>!</span></div>
        <button class="gear" data-nav="settings" aria-label="Settings">${ICONS.gear}</button>
      </header>
      <div><span class="chip"><span class="dot"></span>${esc(state.settings.printerLabel)}${state.settings.nozzle ? ' · ' + esc(state.settings.nozzle) + (state.settings.nozzleType ? ' ' + esc(state.settings.nozzleType) : '') : ''}${state.settings.plate ? ' · ' + esc(state.settings.plate) : ''}</span></div>
      ${body}
      <nav class="bottom">
        ${navBtn('home', ICONS.home, 'Home')}
        ${navBtn('history', ICONS.hist, 'History')}
        ${navBtn('presets', ICONS.preset, 'Presets')}
        ${navBtn('live', ICONS.live, 'Live')}
      </nav>`;
    $app.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => {
      if (screen === 'live' && b.dataset.nav !== 'live') stopCamera();
      screen = b.dataset.nav === 'home' && flow ? 'flow' : b.dataset.nav; render();
    });
  }

  // ---------- Home ----------
  function renderHome() {
    shell(`
      <div class="card upload" id="uploadCard">${ICONS.upload}
        <div class="t">Upload 3MF or STL</div>
        <div class="s">${caps().bambu ? 'Printer check runs first, automatically' : 'Settings and geometry checked first'}</div>
      </div>

    `);
    document.getElementById('uploadCard').onclick = () => document.getElementById('fileInput').click();
    loadLastFile().then(last => {
      if (!last || screen !== 'home') return;
      const b = document.createElement('button');
      b.className = 'btn'; b.textContent = 'Use last file: ' + last.name;
      b.onclick = () => { if (!last.buf) { toast('Last file was saved by old version — upload it once more'); return; } handleFiles([new File([last.buf], last.name)]); };
      document.getElementById('uploadCard').after(b);
    });
    bindSetupCards();
  }

  function outcomeTag(s) {
    if (s.outcome === 'success') return '<span class="tag good">SUCCESS</span>';
    if (s.outcome === 'failed') return '<span class="tag bad">FAILED</span>';
    return '<span class="tag warn">NOT MARKED</span>';
  }
  function setupCard(s) {
    return `<div class="card listitem" data-setup="${s.id}">
      <div class="flexbetween"><div style="font-weight:750">${esc(s.title)}</div>${outcomeTag(s)}</div>
      <div class="muted small" style="margin-top:5px">${esc(s.date)} · ${esc(s.fileName || '')} · ${esc(s.filamentSummary || '')}</div>
    </div>`;
  }
  function bindSetupCards() {
    $app.querySelectorAll('[data-setup]').forEach(c => c.onclick = () => { viewingSetupId = c.dataset.setup; screen = 'setup'; render(); });
  }

  // ---------- Decision flow ----------
  async function startFlow(parsed, multi) {
    flow = {
      parsed, step: 'mismatch', answers: {}, warnings: [], slots: null, slotsError: null,
      changes: [], alreadyRight: [], converted: null, conversionError: null,
      projectFilaments: [], knownType: null, pastSetup: null, savedId: null,
      multi: multi && multi.length > 1 ? multi : null, plateIdx: 0
    };
    const used = parsed.usedFilaments && parsed.usedFilaments.length ? parsed.usedFilaments : null;
    const src = used || parsed.filaments;
    flow.projectFilaments = src.map(f => ({ type: f.type || '', colour: f.colour || '', preset: f.preset || '', nozzle: null }));
    // 3MF printer conversion is a Bambu Studio file operation; other printers
    // skip it and go straight to questions (build-volume fit is still checked).
    const mismatch = caps().bambu && parsed.printerModel &&
      parsed.printerModel.toLowerCase() !== state.settings.printerModel.toLowerCase();
    flow.mismatch = !!mismatch;
    if (!mismatch) flow.step = 'questions';
    else {
      // Convert automatically — no button press needed.
      const res = await STBParse.convert3MF(parsed, printer());
      if (res.ok) flow.converted = res.blob; else flow.conversionError = res.reason;
    }
    screen = 'flow';
    render();
  }

  function idb() { return new Promise((res, rej) => {
    const r = indexedDB.open('stb', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }); }
  async function saveLastFile(file, buf) {
    try { const db = await idb();
      db.transaction('files', 'readwrite').objectStore('files')
        .put({ name: file.name, buf: buf || await file.arrayBuffer() }, 'last');
    } catch (e) { toast('Could not save last file: ' + e.message); }
  }
  async function loadLastFile() {
    try { const db = await idb();
      return await new Promise(res => {
        const q = db.transaction('files').objectStore('files').get('last');
        q.onsuccess = () => res(q.result || null); q.onerror = () => res(null);
      });
    } catch (e) { return null; }
  }
  async function handleFiles(files) {
    try {
      const parsedList = []; let firstBuf = null;
      for (const file of files) {
        const buf = await file.arrayBuffer(); if (!firstBuf) firstBuf = buf;
        const head = new Uint8Array(buf.slice(0, 2));
        const isZip = head[0] === 0x50 && head[1] === 0x4b;
        if (!isZip && !/\.stl$/i.test(file.name)) throw new Error('pick .3mf or .stl files');
        parsedList.push(isZip ? await STBParse.parse3MF(buf, file.name) : STBParse.parseSTL(buf, file.name));
      }
      if (!parsedList.length) return;
      setTimeout(() => saveLastFile(files[0], firstBuf), 50);
      startFlow(parsedList[0], parsedList);
    } catch (e) {
      toast('Could not read that file: ' + e.message);
    }
  }

  function renderFlow() {
    if (!flow) { screen = 'home'; return render(); }
    if (flow.step === 'mismatch') return renderMismatch();
    if (flow.step === 'questions') return renderQuestions();
    if (flow.step === 'slots') return renderSlots();
    if (flow.step === 'preset') return renderPresetShortcut();
    if (flow.step === 'results') return renderResults();
  }

  function platePreviewHtml() {
    if (flow && flow.multi) {
      const idx = Math.min(flow.plateIdx || 0, flow.multi.length - 1);
      return `<div class="card"><span class="tag">PREVIEW</span>
        <canvas id="previewCanvas" style="width:100%;height:280px;display:block;cursor:pointer;margin-top:10px"></canvas>
        <div class="muted small" style="text-align:center">Tap to open 3D</div>
        <div class="btnrow" style="margin-top:10px">${flow.multi.map((m, i) =>
          `<button class="btn${i === idx ? ' primary' : ''}" data-plate="${i}">Plate ${i + 1}</button>`).join('')}</div>
      </div>`;
    }
    const plates = flow && flow.parsed && flow.parsed.plates;
    if (!plates || !plates.length) {
      if (flow && flow.parsed && flow.parsed.kind === 'stl' && flow.parsed.mesh && flow.parsed.mesh.length)
        return `<div class="card"><span class="tag">PREVIEW</span>
          <canvas id="previewCanvas" style="width:100%;height:280px;display:block;cursor:pointer;margin-top:10px"></canvas>
          <div class="muted small" style="text-align:center">Tap to open 3D</div></div>`;
      return '';
    }
    const idx = Math.min(flow.plateIdx || 0, plates.length - 1);
    return `<div class="card"><span class="tag">PREVIEW</span>
      <img id="previewImg" src="${plates[idx].img}" alt="Plate ${plates[idx].index} preview" style="width:100%;border-radius:12px;margin-top:10px;display:block;cursor:pointer">
      ${plates.length > 1 ? `<div class="btnrow" style="margin-top:10px">${plates.map((pl, i) =>
        `<button class="btn${i === idx ? ' primary' : ''}" data-plate="${i}">Plate ${pl.index}</button>`).join('')}</div>` : ''}
    </div>`;
  }
  function bindPlateSwitcher() {
    $app.querySelectorAll('[data-plate]').forEach(b => b.onclick = () => {
      flow.plateIdx = +b.dataset.plate;
      if (flow.multi) flow.parsed = flow.multi[flow.plateIdx];
      render();
    });
    const img = document.getElementById('previewImg');
    if (img) img.onclick = open3DViewer;
    const pc = document.getElementById('previewCanvas');
    if (pc) {
      const pm = flow.parsed.plateMeshes && flow.parsed.plateMeshes[flow.plateIdx || 0];
      if (pm) {
        const pal = (flow.projectFilaments||[]).map(f => f.colour || f.color || '#14b8a6');
        pc.onclick = open3DViewer;
        renderSTL(pc, pm.mesh, 0.9, 0.7, 1, pm.colors, pal);
      } else { pc.onclick = openSTLViewer; renderSTL(pc, flow.parsed.mesh, 0.9, 0.7, 1); }
    }
  }


  // Correct STL render: WebGL, real depth buffer + face normals.
  function renderSTL(cv, mesh, ax, ay, zoom, colors, palette) {
    if (window.STBViewer && flow && flow.parsed && flow.parsed.pp) { const pp=flow.parsed.pp; const idx=Math.min(flow.plateIdx||0, pp.plates.length-1); return window.STBViewer.render(cv, mesh, ax, ay, zoom, colors, palette, { plate: pp.plates[idx], filaments: pp.filaments, unitToMeters: pp.unitToMeters, sourceUnit: pp.sourceUnit }); }
    const gl = cv.getContext('webgl', { antialias: true });
    if (!gl) return false;
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    gl.viewport(0, 0, cv.width, cv.height);
    if (!cv._stlProg || cv._stlMesh !== mesh) { cv._stlMesh = mesh;
      const vs = `attribute vec3 p; attribute vec3 n; attribute vec3 col; uniform mat4 m; varying float l; varying vec3 vc;
        void main(){ gl_Position = m * vec4(p,1.0); vc = col;
          vec3 light = normalize(vec3(0.4,0.6,0.8));
          l = 0.75 + 0.65 * abs(dot(normalize(n), light)); }`;
      const fs = `precision mediump float; varying float l; varying vec3 vc;
        void main(){ gl_FragColor = vec4(vc * l, 1.0); }`;
      const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
      const prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(prog);
      // positions + flat normals, centered
      let mn = [1e9,1e9,1e9], mx = [-1e9,-1e9,-1e9];
      for (const v of mesh) for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], v[i]); mx[i] = Math.max(mx[i], v[i]); }
      const c = mn.map((v, i) => (v + mx[i]) / 2);
      const span = Math.max(mx[0]-mn[0], mx[1]-mn[1], mx[2]-mn[2]) || 1;
      const pos = new Float32Array(mesh.length * 3);
      const nor = new Float32Array(mesh.length * 3);
      const colArr = new Float32Array(mesh.length * 3);
      const hexRgb = hx => { const n = parseInt(String(hx || '#14b8a6').replace('#',''), 16);
        return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
      const pal = (palette && palette.length ? palette : ['#14b8a6']).map(hexRgb)
        .map(c => { const lum = 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];
          return lum < 0.18 ? c.map(x => Math.min(1, x + 0.38)) : c; });
      for (let i = 0; i + 2 < mesh.length; i += 3) {
        const a = mesh[i], b = mesh[i+1], d = mesh[i+2];
        const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
        const vx = d[0]-a[0], vy = d[1]-a[1], vz = d[2]-a[2];
        let nx = uy*vz-uz*vy, ny = uz*vx-ux*vz, nz = ux*vy-uy*vx;
        const nl = Math.hypot(nx, ny, nz) || 1; nx/=nl; ny/=nl; nz/=nl;
        for (let k = 0; k < 3; k++) {
          const v = mesh[i+k], o = (i+k) * 3;
          pos[o] = (v[0]-c[0]) / span * 2;
          pos[o+1] = (v[1]-c[1]) / span * 2;
          pos[o+2] = (v[2]-c[2]) / span * 2;
          nor[o] = nx; nor[o+1] = ny; nor[o+2] = nz;
          const rgb = pal[Math.min(colors ? (colors[i/3] || 0) : 0, pal.length - 1)];
          colArr[o] = rgb[0]; colArr[o+1] = rgb[1]; colArr[o+2] = rgb[2];
        }
      }
      const buf = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
      cv._stlProg = prog; cv._stlPos = buf(pos); cv._stlNor = buf(nor); cv._stlCol = buf(colArr);
      cv._stlCount = mesh.length;
    }
    const prog = cv._stlProg;
    gl.useProgram(prog);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const bind = (name, buf) => { const loc = gl.getAttribLocation(prog, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0); };
    bind('p', cv._stlPos); bind('n', cv._stlNor); bind('col', cv._stlCol);
    // MVP: rotate Z-up model: Rx(ax) after Rz(ay), aspect-correct, zoom
    const ca = Math.cos(ax), sa = Math.sin(ax), cb = Math.cos(ay), sb = Math.sin(ay);
    const aspect = w / h, s = 0.85 * zoom;
    const sx = s / Math.max(1, aspect), sy = s * Math.min(1, aspect);
    // column-major: scale * Rx * Rz, with y/z swap so model Z is up
    const m = new Float32Array([
      sx*cb, sy*ca*sb, -sa*sb, 0,
      -sx*sb, sy*ca*cb, -sa*cb, 0,
      0, sy*sa, ca, 0,
      0, 0, 0, 1
    ]);
    gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'm'), false, m);
    gl.drawArrays(gl.TRIANGLES, 0, cv._stlCount);
    // XYZ gizmo top-right (same rotation, axis lines)
    const gs = Math.min(110, w * 0.32) * dpr;
    gl.viewport(cv.width - gs, cv.height - gs, gs, gs);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    if (!cv._gizBuf) {
      const gp = [], gc = [];
      const axes = [[1,0,0,[0.9,0.28,0.3]],[0,1,0,[0.27,0.65,0.35]],[0,0,1,[0.24,0.56,0.86]]];
      for (const [x,y,z,c] of axes) { gp.push(0,0,0, x*0.8,y*0.8,z*0.8); gc.push(...c, ...c); }
      const gb = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); return b; };
      cv._gizPos = gb(gp); cv._gizCol = gb(gc);
      cv._gizNor = gb(new Array(18).fill(0).map((_,i)=> i%3===2?1:0));
    }
    bind('p', cv._gizPos); bind('n', cv._gizNor); bind('col', cv._gizCol);
    const gm = new Float32Array([cb, ca*sb, -sa*sb, 0, -sb, ca*cb, -sa*cb, 0, 0, sa, ca, 0, 0, 0, 0, 1]);
    gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'm'), false, gm);
    gl.lineWidth(3);
    gl.drawArrays(gl.LINES, 0, 6);
    gl.viewport(0, 0, cv.width, cv.height);
    return true;
  }

  function openSTLViewer() {
    const mesh = flow && flow.parsed && flow.parsed.mesh;
    if (!mesh || !mesh.length) return;
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:14px';
    modal.innerHTML = `<div class="card" style="width:100%;max-width:560px;margin:0;background:#141a20;box-sizing:border-box;overflow:hidden">
      <span class="tag">3D PREVIEW</span>
      <canvas id="stlCanvas" style="width:100%;height:54vh;display:block;touch-action:none;margin-top:10px"></canvas>
      <div class="muted small" style="text-align:center;margin-top:8px">Drag to rotate \u00b7 pinch to zoom \u00b7 tap outside to close</div>
    </div>`;
    document.body.appendChild(modal);
    modal.onclick = e => { if (e.target === modal) modal.remove(); };
    const cv = modal.querySelector('#stlCanvas');
    let ax = 0.9, ay = 0.7, zoom = 1;
    const draw = () => renderSTL(cv, mesh, ax, ay, zoom);
    draw();
    const meta = modal.querySelector('#ppMeta');
    if (meta && parsed.pp) {
      const pp = parsed.pp, pl = pp.plates[Math.min(idx, pp.plates.length-1)];
      const used = pp.filaments.filter(f => (pl.filamentIndicesUsed||[]).includes(f.index)); const zc2 = modal.querySelector('#ppZones'); if (zc2) zc2.textContent = used.length;
      const g = flow.parsed.geo;
      meta.innerHTML = (g ? `<div class="muted small" style="text-align:center;margin-top:8px">W ${g.size[0]} mm \u00b7 H ${g.size[1]} mm \u00b7 D ${g.size[2]} mm</div>` : '') +
        `<div style="display:flex;margin-top:8px;border:1px solid #333">${used.map(f =>
          `<label data-zone="${f.index}" style="flex:1;background:${esc(f.currentColor||f.originalColor)};color:#888;padding:14px 6px;font-size:12px;cursor:pointer;display:block">F${f.index}<input type="color" data-zone-color="${f.index}" value="${esc(f.currentColor||f.originalColor)}" style="position:absolute;opacity:0;width:1px;height:1px"></label>`).join('')}</div>
         `;
      let selZone = used.length ? used[0].index : 1;
      meta.querySelectorAll('[data-zone-color]').forEach(inp => inp.oninput = () => {
        const f = pp.filaments.find(x => x.index === +inp.dataset.zoneColor);
        if (f) { f.currentColor = inp.value; inp.closest('[data-zone]').style.background = inp.value; if (cv) cv._threeKey = null; draw(); }
      });
                      }
    const ob = modal.querySelector('#orientBtn');
    if (ob) ob.onclick = () => { ax = 0.9; ay = 0.7; zoom = 1; draw(); };
    const pb = modal.querySelector('#projBtn');
    if (pb) pb.onclick = () => { const o = window.STBViewer && window.STBViewer.toggleProjection(cv); pb.textContent = o ? 'ORTHOGRAPHIC' : 'PERSPECTIVE'; draw(); };
    const sb = modal.querySelector('#sliceBtn');
    if (sb) sb.onclick = () => { const out = modal.querySelector('#sliceOut'); if (!out) return; const pm2 = flow.parsed.plateMeshes && flow.parsed.plateMeshes[flow.plateIdx || 0];
        const mesh2 = pm2 ? pm2.mesh : flow.parsed.mesh;
        const lh = parseFloat(flow.parsed.settings && flow.parsed.settings.layer_height) || 0.2;
        const r = window.STBSlicer && STBSlicer.slice(mesh2, { layerHeight: lh });
        out.innerHTML = r ? '<div class="card" style="margin-top:8px"><span class="tag">SLICED</span><div class="small" style="margin-top:7px">' + r.layers + ' layers · ~' + Math.floor(r.minutes/60) + 'h ' + (r.minutes%60) + 'm · ' + r.grams + 'g filament</div></div>' : '<div class="card" style="margin-top:8px">No mesh to slice.</div>'; };
    modal.querySelectorAll('[data-obj]').forEach(b => b.onclick = () => {
      pm = objs[+b.dataset.obj]; ax = 0.9; ay = 0.7; zoom = 1; draw();
    });
    const pointers = new Map();
    let lastPinch = 0;
    cv.addEventListener('pointerdown', e => { pointers.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 1) {
        ay -= (e.clientX - prev[0]) * 0.02;
        ax += (e.clientY - prev[1]) * 0.02;
        ax = Math.max(-Math.PI, Math.min(Math.PI, ax));
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a[0]-b[0], a[1]-b[1]);
        if (lastPinch) zoom = Math.max(0.3, Math.min(5, zoom * d / lastPinch));
        lastPinch = d;
      }
      draw();
    });
    const end = e => { pointers.delete(e.pointerId); lastPinch = 0; };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(0.3, Math.min(5, zoom * (e.deltaY < 0 ? 1.1 : 0.9))); draw(); }, { passive: false });
  }

  // Tap preview -> big popup: drag to rotate the plate mesh in its filament
  // colors, pinch to zoom, tap outside to close.
  function open3DViewer() {
    const parsed = flow && flow.parsed;
    const plates = parsed && parsed.plates;
    if (!plates || !plates.length) return;
    const idx = Math.min(flow.plateIdx || 0, plates.length - 1);
    let pm = parsed.plateMeshes && parsed.plateMeshes[Math.min(idx, parsed.plateMeshes.length - 1)];
    const objs = parsed.objectMeshes || [];
    if (objs.length > 1) pm = objs[0];
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:14px;overflow:hidden';
    modal.innerHTML = `<div class="card" style="width:100%;max-width:560px;margin:0;background:#141a20;box-sizing:border-box;overflow:hidden">
      <span class="tag">PREVIEW</span>
      ${objs.length > 1 ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${objs.map((o, i) =>
        `<button class="btn" data-obj="${i}" style="flex:1;padding:10px">${esc(o.name)}</button>`).join('')}</div>` : ''}
      ${pm ? '<canvas id="viewerCanvas" style="width:100%;height:54vh;display:block;touch-action:none;margin-top:10px"></canvas>'
           : `<div id="viewerWrap" style="overflow:hidden;border-radius:12px;margin-top:10px;touch-action:none">
              <img id="viewerImg" src="${plates[idx].img}" draggable="false" style="width:100%;display:block;transform-origin:center"></div>`}
      ${pm ? '<div style="display:flex;gap:8px;margin-top:8px"><button class="btn" id="orientBtn" style="flex:1;padding:10px">\u27f3 ORIENT</button><button class="btn" id="projBtn" style="flex:1;padding:10px">PERSPECTIVE</button></div><button class="btn primary" id="sliceBtn" style="margin-top:8px">Slice — compare time & filament</button><div id="sliceOut"></div><div id="ppMeta"></div><div id="testFil" style="margin-top:8px"></div>' : ''}
      <div class="muted small" style="text-align:center;margin-top:8px">${pm ? 'Drag to rotate' : 'Drag to move'} \u00b7 pinch to zoom \u00b7 tap outside to close</div>
    </div>`;
    document.body.appendChild(modal);
    modal.onclick = e => { if (e.target === modal) modal.remove(); };
    const palette = (parsed.settings && parsed.settings.filament_colour) || ['#14b8a6'];
    let ax = 0.9, ay = 0.7, zoom = 1, tx = 0, ty = 0;
    const cv = modal.querySelector('#viewerCanvas');
    const wrap = modal.querySelector('#viewerWrap');
    const img = modal.querySelector('#viewerImg');
    const target = cv || wrap;
    const draw = () => {
      if (cv) renderSTL(cv, pm.mesh, ax, ay, zoom, pm.colors, palette);
      else if (img) img.style.transform = `translate(${tx}px,${ty}px) scale(${zoom})`;
    };
    draw();
    const meta = modal.querySelector('#ppMeta');
    if (meta && parsed.pp) {
      const pp = parsed.pp, pl = pp.plates[Math.min(idx, pp.plates.length-1)];
      const used = pp.filaments.filter(f => (pl.filamentIndicesUsed||[]).includes(f.index)); const zc2 = modal.querySelector('#ppZones'); if (zc2) zc2.textContent = used.length;
      const g = flow.parsed.geo;
      meta.innerHTML = (g ? `<div class="muted small" style="text-align:center;margin-top:8px">W ${g.size[0]} mm \u00b7 H ${g.size[1]} mm \u00b7 D ${g.size[2]} mm</div>` : '') +
        `<div style="display:flex;margin-top:8px;border:1px solid #333">${used.map(f =>
          `<label data-zone="${f.index}" style="flex:1;background:${esc(f.currentColor||f.originalColor)};color:#888;padding:14px 6px;font-size:12px;cursor:pointer;display:block">F${f.index}<input type="color" data-zone-color="${f.index}" value="${esc(f.currentColor||f.originalColor)}" style="position:absolute;opacity:0;width:1px;height:1px"></label>`).join('')}</div>
         `;
      let selZone = used.length ? used[0].index : 1;
      meta.querySelectorAll('[data-zone-color]').forEach(inp => inp.oninput = () => {
        const f = pp.filaments.find(x => x.index === +inp.dataset.zoneColor);
        if (f) { f.currentColor = inp.value; inp.closest('[data-zone]').style.background = inp.value; if (cv) cv._threeKey = null; draw(); }
      });
                      }
    const ob = modal.querySelector('#orientBtn');
    const tf = modal.querySelector('#testFil');
    if (tf && pm) {
      const fils = state.filaments || [];
      const curNames = (flow.projectFilaments||[]).map(f=>f.preset).filter(Boolean);
      const curLabel = curNames.length ? curNames.join(' + ') : ((parsed.settings&&parsed.settings.filament_settings_id||[])[0] || 'File filament');
      tf.innerHTML = `<div class="small muted" style="margin-bottom:4px">Previewing: <b id="testCur">${esc(curLabel)}</b></div>
      <select id="testFilSel" style="width:100%;padding:10px;border-radius:10px">
        <option value="">Test filament / color\u2026</option>
        ${fils.map((f,i)=>`<option value="${i}">${esc(f.name)} \u2014 ${esc(f.colorName||'')}</option>`).join('')}
        </select><div style="display:flex;gap:6px;margin-top:6px">
        <input type="color" id="testColor" style="flex:1;height:36px">
        <input type="text" id="testHex" placeholder="#RRGGBB" maxlength="7" style="flex:1;padding:8px;border-radius:10px;text-transform:uppercase">
        </div>`;
      const applyTest = hex => {
        for (let i=0;i<palette.length;i++) palette[i]=hex;
        if (parsed.pp) parsed.pp.filaments.forEach(f=>f.currentColor=hex);
        if (cv) { cv._threeKey=null; cv._stlMesh=null; }
        draw();
      };
      tf.querySelector('#testFilSel').onchange = e => {
        const f = fils[+e.target.value];
        if (f && f.color) { applyTest(f.color);
          tf.querySelector('#testCur').textContent = f.name + (f.colorName ? ' \u2014 ' + f.colorName : ''); }
      };
      tf.querySelector('#testColor').oninput = e => { applyTest(e.target.value);
        tf.querySelector('#testHex').value = e.target.value.toUpperCase();
        tf.querySelector('#testCur').textContent = 'Custom ' + e.target.value.toUpperCase(); };
      tf.querySelector('#testHex').oninput = e => {
        let v = e.target.value.trim(); if (v && v[0] !== '#') v = '#' + v;
        if (/^#[0-9a-fA-F]{6}$/.test(v)) { applyTest(v.toLowerCase());
          tf.querySelector('#testColor').value = v.toLowerCase();
          tf.querySelector('#testCur').textContent = 'Custom ' + v.toUpperCase(); }
      };
    }
    if (ob) ob.onclick = () => { ax = 0.9; ay = 0.7; zoom = 1; draw(); };
    const pb = modal.querySelector('#projBtn');
    if (pb) pb.onclick = () => { const o = window.STBViewer && window.STBViewer.toggleProjection(cv); pb.textContent = o ? 'ORTHOGRAPHIC' : 'PERSPECTIVE'; draw(); };
    const sb2 = modal.querySelector('#sliceBtn');
    if (sb2) sb2.onclick = () => { const out = modal.querySelector('#sliceOut'); if (!out) return;
      const pm2 = flow.parsed.plateMeshes && flow.parsed.plateMeshes[flow.plateIdx || 0];
      const mesh2 = pm2 ? pm2.mesh : flow.parsed.mesh;
      const lh = parseFloat(flow.parsed.settings && flow.parsed.settings.layer_height) || 0.2;
      const r = window.STBSlicer && STBSlicer.slice(mesh2, { layerHeight: lh });
      out.innerHTML = r ? '<div class="card" style="margin-top:8px"><span class="tag">SLICED</span><div class="small" style="margin-top:7px">' + r.layers + ' layers · ~' + Math.floor(r.minutes/60) + 'h ' + (r.minutes%60) + 'm · ' + r.grams + 'g filament</div></div>' : '<div class="card" style="margin-top:8px">No mesh to slice.</div>'; };
    modal.querySelectorAll('[data-obj]').forEach(b => b.onclick = () => {
      pm = objs[+b.dataset.obj]; ax = 0.9; ay = 0.7; zoom = 1; draw();
    });
    const pointers = new Map();
    let lastPinch = 0;
    target.addEventListener('pointerdown', e => { pointers.set(e.pointerId, [e.clientX, e.clientY]); target.setPointerCapture(e.pointerId); });
    target.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 1) {
        if (cv) {
          ay -= (e.clientX - prev[0]) * 0.02;
          ax += (e.clientY - prev[1]) * 0.02;
          ax = Math.max(-Math.PI, Math.min(Math.PI, ax));
        } else { tx += e.clientX - prev[0]; ty += e.clientY - prev[1]; }
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a[0]-b[0], a[1]-b[1]);
        if (lastPinch) zoom = Math.max(0.3, Math.min(5, zoom * d / lastPinch));
        lastPinch = d;
      }
      draw();
    });
    const end = e => { pointers.delete(e.pointerId); lastPinch = 0; };
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', end);
    target.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(0.3, Math.min(5, zoom * (e.deltaY < 0 ? 1.1 : 0.9))); draw(); }, { passive: false });
  }

  function renderMismatch() {
    const p = flow.parsed, pr = printer();
    const geo = p.geo;
    shell(`
      <h2>Different printer</h2>
      <p class="sub">This 3MF was made for another printer. Checked before anything else.</p>
      ${platePreviewHtml()}
      <div class="card">
        <div class="row"><span class="k">File printer</span><span class="v">${esc(p.printerModel)}</span></div>
        <div class="row"><span class="k">Your printer</span><span class="v">${esc(pr.label)}</span></div>
        ${p.settings && p.settings.printable_area ? `<div class="row"><span class="k">File build area</span><span class="v">${esc(p.settings.printable_area[2] || '')} mm</span></div>` : ''}
        <div class="row"><span class="k">Your build volume</span><span class="v">${pr.buildVolume.x} × ${pr.buildVolume.y} × ${pr.buildVolume.z} mm</span></div>
        ${geo ? `<div class="row"><span class="k">Model size</span><span class="v">${geo.size.join(' × ')} mm</span></div>` : ''}
      </div>
      <div id="convArea">
        ${flow.conversionError ? `<div class="card bad"><b>Not possible.</b><div class="muted small" style="margin-top:5px">${esc(flow.conversionError)}</div></div>` : ''}
        ${flow.converted ? `<div class="card"><b>Converted file ready.</b><div class="muted small" style="margin-top:5px">Converted it for your ${esc(pr.label)}. Designer settings preserved — open it in Bambu Studio, confirm the plate, and re-slice before printing.</div></div>` : ''}
      </div>
      ${flow.converted ? `<button class="btn primary" id="dlConverted">Download converted 3MF</button>` : ''}
      <button class="btn" id="continueFlow">Continue to questions</button>
      <button class="btn" id="cancelFlow">Cancel</button>
    `);
    const dl = document.getElementById('dlConverted');
    if (dl) dl.onclick = () => { const nm = flow.parsed.fileName.replace(/\.3mf$/i, '') + '-' + state.settings.printerModel.replace(/^Bambu Lab /, '').replace(/\s+/g, '') + '.3mf'; downloadPopup(nm); flow.dlDone = true; downloadBlob(flow.converted, nm); };
    bindPlateSwitcher();
    document.getElementById('continueFlow').onclick = () => { flow.step = 'questions'; flow.plan = null; flow.qi = 0; render(); };
    document.getElementById('cancelFlow').onclick = () => { flow = null; screen = 'home'; render(); };
  }

  function downloadPopup(name) {
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:120;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;padding:18px';
    ov.innerHTML = `<div class="card" style="width:100%;max-width:440px;margin:0;background:#151d24">
      <b>Downloading 3MF</b>
      <div class="small" style="margin-top:8px">${esc(name)}<br><br>Saving to <b>Downloads/stb_3mf</b> in your files.</div>
      <button class="btn primary" id="dlPopOk" style="margin-top:14px">OK</button></div>`;
    document.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov || e.target.id === 'dlPopOk') ov.remove(); };
  }
  function cleanName(n) { return n.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, ''); }
  async function downloadBlob(blob, name) {
    name = cleanName(name);
    if (/\.3mf$/i.test(name) && window.STBZip) {
      const buf = new Uint8Array(await blob.arrayBuffer());
      blob = await STBZip.writeZipAsync([{ name, data: buf }]);
      name = name.replace(/\.3mf$/i, '.zip');
    }
    const plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AppUpdate;
    if (plugin && plugin.saveFileStart) {
      try {
        const buf = new Uint8Array(await blob.arrayBuffer());
        await plugin.saveFileStart({ name });
        for (let i = 0; i < buf.length; i += 262144) {
          let bin = '';
          const chunk = buf.subarray(i, i + 262144);
          for (let j = 0; j < chunk.length; j += 32768)
            bin += String.fromCharCode.apply(null, chunk.subarray(j, j + 32768));
          await plugin.saveFileChunk({ data: btoa(bin) });
        }
        await plugin.saveFileEnd();
        toast('Saved to Downloads/stb_3mf: ' + name); return;
      } catch (e) { toast('Save failed: ' + (e.message || e)); return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }

  // Question plan depends on file + history. Known print type (seen in saved
  // history) branches on past solutions; new type gets simple questions.
  function questionPlan(skipPlate) {
    const qs = [];
    const plateCount = flow.multi ? flow.multi.length
      : (flow.parsed && flow.parsed.plates ? flow.parsed.plates.length : 0);
    if (!skipPlate && plateCount > 1) {
      qs.push({ id: 'plate', q: 'Which plate are you printing?', type: 'plate',
        options: Array.from({ length: plateCount }, (_, i) => ({
          v: String(i), label: 'Plate ' + (i + 1),
          sub: flow.multi ? flow.multi[i].fileName : '' })) });
    }
    const p = flow.parsed;
    const fileSaysFilament = p && flow.projectFilaments.length && flow.projectFilaments.some(f => f.type);
    if (!fileSaysFilament) qs.push({ id: 'filament', q: 'What filament, and how many?', type: 'filament' });
    else {
      qs.push({ id: 'filamentChoice', q: 'Choose filament preset', type: 'filamentChoice' });
    }
    const flags = p ? STBParse.geometryFlags(p.geo, printer().buildVolume) : [];
    flow.geoFlags = flags;
    const geo = p && p.geo;
    const maxDim = geo ? Math.max(...geo.size) : 0;
    if (flags.some(f => ['flat', 'tall', 'thin'].includes(f.id))) {
      const rec = flags.some(f => f.id === 'flat') ? 'outer' : 'auto';
      qs.push({ id: 'brim', q: 'Brim?', type: 'choice', options: [
        { v: 'auto', label: 'Auto brim', rec: rec === 'auto' },
        { v: 'outer', label: 'Outer brim only', rec: rec === 'outer' },
        { v: 'none', label: 'No brim' }] });
    }
    const lh = p && p.settings && parseFloat(p.settings.layer_height);
    // Detail density: triangles per mm of model size. Sculpted/detailed
    // models pack far more triangles than functional parts.
    const triCount = p && p.plateMeshes && p.plateMeshes[0] ? p.plateMeshes[0].mesh.length / 3
      : (p && p.mesh ? p.mesh.length / 3 : 0);
    const density = maxDim ? triCount / maxDim : 0;
    // Shallow-slope fraction: faces neither flat nor vertical stair-step
    // visibly at thick layers (domes, faces, rounded tops).
    let slopeFrac = 0;
    const meshArr = p && p.plateMeshes && p.plateMeshes[0] ? p.plateMeshes[0].mesh : (p && p.mesh);
    if (meshArr && meshArr.length > 300) {
      let sloped = 0, sampled = 0;
      const step = Math.max(3, Math.floor(meshArr.length / 9000) * 3);
      for (let i = 0; i + 2 < meshArr.length; i += step) {
        const a = meshArr[i], b = meshArr[i + 1], c = meshArr[i + 2];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        const nz = Math.abs(ux * vy - uy * vx);
        const nl = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) || 1;
        const zf = nz / nl;
        if (zf > 0.15 && zf < 0.92) sloped++;
        sampled++;
      }
      slopeFrac = sampled ? sloped / sampled : 0;
    }
    const nameHay2 = ((p && (p.objectName || '')) + ' ' + (p && p.fileName || '')).toLowerCase();
    const displayPart = /(bobblehead|figure|vase|statue|toy|ornament|dragon|bust|mini|figurine)/.test(nameHay2);
    const functionalPart = /(tool|case|bracket|mount|holder|box|insert|adapter|gear|hook|clamp|stand|tray|organizer|spool|jig|fixture)/.test(nameHay2);
    const detailed = density > 800 || (slopeFrac > 0.45 && density > 150) || displayPart;
    // Nozzle advice: only when a swap clearly pays off.
    flow.nozzleAdvice = '';
    flow.plateAdvice = '';
    flow.extraAdvice = learningAdvice(flow.answers.filamentChoice || '');
    const designerPreset = p && p.settings && p.settings.print_settings_id;
    if (designerPreset && /standard/i.test(designerPreset))
      flow.extraAdvice.push(['DESIGNER PRESET', 'Creator used a standard preset (' + designerPreset + ') — standard settings should work fine for this file.']);
    const nColors = flow.answers.filamentCount || 1;
    if (nColors > 1)
      flow.extraAdvice.push(['COLOR CHANGES', nColors + ' colors = a purge at every color boundary on every layer. Put the least-used color on the auxiliary/external nozzle (Preview \u2192 Regroup filament) to cut changes, or print single-color and paint.']);
    if (functionalPart)
      flow.extraAdvice.push(['STRENGTH', 'Functional part: Strength tab → Wall loops 3-4. Walls carry the load, infill mostly does not — extra walls beat extra infill %.']);
    const size = geo ? geo.size : null;
    if (size && size[2] > Math.max(size[0], size[1]) * 2.5)
      flow.extraAdvice.push(['ORIENTATION', 'Tall and narrow (' + Math.round(size[2]) + 'mm tall vs ' + Math.round(Math.max(size[0], size[1])) + 'mm footprint): lying it down is stronger and less likely to wobble/detach, if the shape allows.']);
    const flatBottom = slopeFrac < 0.15 && maxDim > 60;
    if (displayPart && flatBottom)
      flow.plateAdvice = 'Smooth PEI if you have it — the bottom is a visible flat face and smooth leaves it glossy/flat instead of stippled. PLA needs no glue on smooth; PETG/TPU need a glue-stick barrier or they can tear the sheet.';
    else if (maxDim && maxDim < 40)
      flow.plateAdvice = 'Small footprint: smooth PEI grips small parts hardest. On textured, add a brim if it detaches. PETG/TPU on smooth need glue as a release barrier.';
    if (maxDim && maxDim < 40 && detailed)
      flow.nozzleAdvice = 'A 0.2 nozzle would sharpen this — small detailed model, features near the 0.4 line width. Costs ~2x print time, weaker bonding, clogs easily; plain PLA only, no silk/marble/CF.';
    else if (maxDim > 180 && !detailed && functionalPart)
      flow.nozzleAdvice = 'A 0.6 nozzle would print this up to ~2x faster and stronger — large functional part, detail is coarse. Softer edges, more visible lines; also the safe choice for CF/wood/glow filaments.';
    else if (density > 2500 && maxDim < 80)
      flow.nozzleAdvice = 'Very fine detail for its size — a 0.2 nozzle resolves horizontal detail (text, faces) that thin layers alone cannot. ~2x slower, plain filament only.';
    const speedRec = detailed || (lh && lh <= 0.12) || (maxDim && maxDim < 50) ? 'fine'
      : functionalPart || (lh && lh >= 0.28) || maxDim > 150 ? 'fast' : 'standard';
    qs.push({ id: 'speed', q: 'Speed?', type: 'choice', options: [
      { v: 'standard', label: 'Standard', rec: speedRec === 'standard' },
      { v: 'fast', label: 'Fast — functional part', rec: speedRec === 'fast' },
      { v: 'fine', label: 'Slow — fine detail', sub: detailed ? 'Detailed model — ' + Math.round(triCount / 1000) + 'k triangles' : '', rec: speedRec === 'fine' }] });
    if (flags.some(f => f.id === 'overhang')) {
      const hayS = ((p && (p.objectName || '')) + ' ' + (p && p.fileName || '')).toLowerCase();
      const dispS = /(bobblehead|figure|vase|statue|toy|ornament|dragon|bust|mini|figurine)/.test(hayS);
      const geoS = (p && p.geo) || {};
      const footS = Math.min(geoS.size ? geoS.size[0] : 0, geoS.size ? geoS.size[1] : 0);
      const heightS = geoS.size ? geoS.size[2] : 0;
      const stableFlat = footS > heightS * 2;
      const supportRisk = (geoS.overhangMaxZ || 0) > 60 && (geoS.overhangArea || 0) > 3000;
      const slim = dispS || maxDim < 80 || stableFlat || !supportRisk;
      const rec = slim ? 'tree-slim' : 'tree-standard';
      qs.push({ id: 'supports', q: 'Supports are needed. Which kind?', type: 'supports', options: [
        { v: 'tree-standard', label: 'Tree — standard', sub: slim ? 'More stability' : 'Tall/large overhang — standard holds', rec: rec === 'tree-standard' },
        { v: 'tree-slim', label: 'Tree — slim', sub: slim ? 'Stable part, small overhang — slim breaks away cleaner' : 'Easier to break away', rec: rec === 'tree-slim' },
] });
    }
    return qs;
  }

  function findPastSetup(printType) {
    if (!printType) return null;
    const words = printType.toLowerCase().split(/\W+/).filter(w => w.length > 3);
    return state.history.find(s => {
      const t = (s.printType || s.title || '').toLowerCase();
      return words.some(w => t.includes(w));
    }) || null;
  }

  function renderQuestions() {
    if (!flow.plan) { flow.plan = questionPlan(); flow.qi = 0; }
    // History match runs off the file/object name — no question asked.
    if (!flow.pastChecked) {
      flow.pastChecked = true;
      const nameForMatch = (flow.parsed && (flow.parsed.objectName || flow.parsed.fileName)) || '';
      flow.pastSetup = findPastSetup(nameForMatch.replace(/\.(3mf|stl)$/i, '').replace(/[_-]+/g, ' '));
      if (flow.pastSetup) {
        const past = flow.pastSetup;
        flow.plan.splice(flow.qi, 0, {
          id: 'past', type: 'choice',
          q: `You've printed this type before (${past.date}${past.outcome ? ', ' + past.outcome : ''}). Use that setup?`,
          options: [
            { v: 'adjust', label: 'Start from last time, adjust for what happened', rec: true },
            { v: 'fresh', label: 'Fresh answers' }
          ]
        });
      }
    }
    if (flow.qi >= flow.plan.length) {
      const m = !flow.presetDeclined && matchState().preset;
      if (m) { flow.step = 'preset'; return renderPresetShortcut(); }
      flow.step = 'slots'; return renderSlots();
    }
    const q = flow.plan[flow.qi];
    const pct = Math.round((flow.qi / flow.plan.length) * 100);
    let body = `<div class="progress"><i style="width:${pct}%"></i></div><h2>${esc(q.q)}</h2>`;
    if (flow.qi === 0) body += platePreviewHtml();
    if (q.type === 'plate') {
      body += `<button class="btn primary" id="plateNext">Next — print Plate ${(flow.plateIdx || 0) + 1}</button>`;
    } else if (q.type === 'supports') {
      const chosen = state.filaments.find(f => f.name === flow.answers.filamentChoice);
      const projType = (chosen && chosen.material) ||
        (flow.projectFilaments[0] && flow.projectFilaments[0].type) || '';
      const ifaceMats = ['PETG', 'PLA', 'TPU', 'ABS'];
      const ifaceOptions = ifaceMats.map(m => {
        const cal = state.presets.find(x => x.kind === 'filament' &&
          /calibrated/i.test(x.name) && x.name.toLowerCase().includes(m.toLowerCase()));
        return { name: cal ? cal.name : m, material: m, cal: !!cal };
      }).sort((a, b) => (b.cal - a.cal));
      body += q.options.map(o => `<button class="opt" data-sup="${esc(o.v)}">${esc(o.label)}${o.rec ? ' <span style="background:#f5c518;color:#111;font-size:11px;font-weight:800;border-radius:999px;padding:2px 8px;vertical-align:2px">RECOMMENDED</span>' : ''}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</button>`).join('');
      body += `<label class="f">Support interface filament (optional)</label>
        <select id="qIface"><option value="">None — same as model</option>
        ${ifaceOptions.map(f => `<option value="${esc(f.name)}">${esc(f.name)}${f.material !== projType && f.cal && !ifaceOptions.some(x => x.material !== projType && x.cal && ifaceOptions.indexOf(x) < ifaceOptions.indexOf(f)) ? ' — RECOMMENDED' : ''}</option>`).join('')}</select>
        <div class="small muted" style="margin-top:6px">Different material than the model = supports break away cleanly.</div>
        <button class="btn primary" id="supNext">Next</button>`;
    } else if (q.type === 'choice') {
      body += q.options.map(o => `<button class="opt" data-v="${esc(o.v)}">${esc(o.label)}${o.rec ? ' <span style="background:#f5c518;color:#111;font-size:11px;font-weight:800;border-radius:999px;padding:2px 8px;vertical-align:2px">RECOMMENDED</span>' : ''}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</button>`).join('');
    } else if (q.type === 'text') {
      body += `<input type="text" id="qText" placeholder="${esc(q.placeholder || '')}" value="${esc(flow.answers[q.id] || '')}">
               <button class="btn primary" id="qNext">Next</button>`;
    } else if (q.type === 'filamentChoice') {
      const reqN = flow.projectFilaments.length;
      body += `<p class="sub">This build requires ${reqN} filament${reqN===1?'':'s'}. Choose ${reqN===1?'the preset':'a preset for each'}.</p>`;
      const projType = (flow.projectFilaments[0] && flow.projectFilaments[0].type) || '';
      const projPreset = (flow.projectFilaments[0] && flow.projectFilaments[0].preset) || '';
      const cal = state.presets.find(x => x.kind === 'filament' && projPreset &&
        projPreset.toLowerCase().includes(x.filament.toLowerCase().split(' ')[0]));
      const sameMat = state.filaments.filter(f => !projType || f.material === projType);
      // Part-based material call from the file/object name.
      const nameHay = ((flow.parsed && (flow.parsed.objectName || '')) + ' ' +
        (flow.parsed && flow.parsed.fileName || '')).toLowerCase();
      const functional = /(tool|case|bracket|mount|holder|box|insert|adapter|gear|hook|clamp|stand|tray|organizer|spool)/.test(nameHay);
      const decorative = /(bobblehead|figure|vase|statue|toy|ornament|dragon|model|bust|mini)/.test(nameHay);
      const flexible = /(gasket|seal|tire|grip|bumper|flex)/.test(nameHay);
      let recName, recWhy;
      const byMat = m => state.filaments.find(f => f.material === m);
      // Calibrated preset for a material beats any other filament of that material.
      const calFor = m => {
        const cands = state.presets.filter(x => x.kind === 'filament' &&
          /calibrated/i.test(x.name) && x.name.toUpperCase().includes(m));
        const preset = cands.find(x => !/(silk|marble|matte|glow|wood|cf)/i.test(x.name)) || cands[0];
        if (!preset) return null;
        const base = preset.name.replace(/\s*@.*$/, '').replace(/\s*-\s*calibrated.*$/i, '').trim();
        const fil = state.filaments.find(f => f.name.toLowerCase() === base.toLowerCase())
          || state.filaments.find(f => f.material === m &&
             base.toLowerCase().startsWith(f.name.split(' ')[0].toLowerCase()));
        return fil ? { name: fil.name, preset: preset.name } : null;
      };
      if (flexible && byMat('TPU')) { recName = byMat('TPU').name; recWhy = 'Flexible part — TPU'; }
      else if (functional && !decorative && byMat('PETG')) {
        const c = calFor('PETG');
        recName = c ? c.name : byMat('PETG').name;
        recWhy = c ? 'Functional part — your calibrated PETG: ' + c.preset : 'Functional part — PETG for strength/heat';
      }
      else if (decorative && byMat('PLA')) {
        const c = calFor('PLA');
        recName = (c && c.name) || (cal && cal.filament) || byMat('PLA').name;
        recWhy = 'Decorative part — PLA for detail/finish';
      } else {
        recName = (cal && cal.filament) || (sameMat[0] && sameMat[0].name) || state.filaments[0].name;
        recWhy = cal ? 'Your calibrated preset: ' + cal.name : 'Best match for this file';
      }
      const recMat = (state.filaments.find(f => f.name === recName) || {}).material || projType;
      // Second choice: calibrated preset of a different material first
      const secondCands = state.presets.filter(x => x.kind === 'filament' && /calibrated/i.test(x.name) &&
        !x.name.toUpperCase().includes(recMat));
      const secondCal = secondCands.find(x => !/(silk|marble|matte|glow|wood|cf)/i.test(x.name)) || secondCands[0];
      let second = null;
      if (secondCal) {
        const base2 = secondCal.name.replace(/\s*@.*$/, '').replace(/\s*-\s*calibrated.*$/i, '').trim();
        second = state.filaments.find(f => f.name.toLowerCase() === base2.toLowerCase())
          || state.filaments.find(f => base2.toLowerCase().startsWith(f.name.split(' ')[0].toLowerCase()));
      }
      if (!second) second = state.filaments.find(f => f.name !== recName && f.material !== recMat)
        || state.filaments.find(f => f.name !== recName);
      const rest = state.filaments;
      const recCands = state.presets.filter(x => x.kind === 'filament' && /calibrated/i.test(x.name) &&
        x.name.toLowerCase().startsWith(recName.split(' ')[0].toLowerCase()));
      const recPreset = recCands.find(x => !/(silk|marble|matte|glow|wood|cf)/i.test(x.name)) || recCands[0];
      body += `<button class="opt" data-fil="${esc(recName)}" data-preset="${esc(recPreset ? recPreset.name : '')}">${esc(recPreset ? recPreset.name : recName)} <span style="background:#f5c518;color:#111;font-size:11px;font-weight:800;border-radius:999px;padding:2px 8px;vertical-align:2px">RECOMMENDED</span><small>${esc(recWhy)}</small></button>`;
      const secondPreset = secondCal || null;
      if (second) body += `<button class="opt" data-fil="${esc(second.name)}" data-preset="${esc(secondPreset ? secondPreset.name : '')}">${esc(secondPreset ? secondPreset.name : second.name)}<small>Fine second choice</small></button>`;
      const calNames = state.presets.filter(x => x.kind === 'filament' && /calibrated/i.test(x.name)).map(x => x.name);
      const calFils = rest.filter(f => calNames.some(cn => cn.toLowerCase().startsWith(f.name.split(' ')[0].toLowerCase())));
      const otherFils = rest.filter(f => !calFils.includes(f));
      const filRow = f => `<button class="opt" data-filpick="${esc(f.name)}"><span style="display:inline-block;width:18px;height:18px;border-radius:4px;background:${esc(f.colorHex || '#888')};vertical-align:-3px;margin-right:8px;border:1px solid #555"></span>${esc(f.name)}${f.colorName ? ' — ' + esc(f.colorName) : ''}</button>`;
      body += `<button class="opt" id="filListBtn">Choose from list<small>Pick a different filament</small></button>
        <div id="filList" style="display:none">
          <div class="small muted" style="margin:8px 0 4px">Your calibrated first</div>
          ${calNames.map(cn => `<button class="opt" data-filpick="${esc(cn.replace(/\s*@.*$/,'').replace(/\s*-\s*calibrated.*$/i,'').trim())}" data-preset="${esc(cn)}">${esc(cn)}<small>Calibrated</small></button>`).join('')}
          ${calFils.map(filRow).join('')}
          <div class="small muted" style="margin:8px 0 4px">All filaments</div>
          ${otherFils.map(filRow).join('')}
        </div>`;
    } else if (q.type === 'filament') {
      const nameHay2 = ((flow.parsed && (flow.parsed.objectName || '')) + ' ' + (flow.parsed && flow.parsed.fileName || '')).toLowerCase();
      const functional2 = /(tool|case|bracket|mount|holder|box|insert|adapter|gear|hook|clamp|stand|tray|organizer|spool)/.test(nameHay2);
      const decorative2 = /(bobblehead|figure|vase|statue|toy|ornament|dragon|model|bust|mini)/.test(nameHay2);
      const flexible2 = /(gasket|seal|tire|grip|bumper|flex)/.test(nameHay2);
      let recMat2 = 'PLA', recWhy2 = 'Decorative part \u2014 PLA for detail/finish';
      if (flexible2) { recMat2 = 'TPU'; recWhy2 = 'Flexible part \u2014 TPU flexes without cracking'; }
      else if (/(outdoor|garden|car|dashboard|sun|uv|weather)/.test(nameHay2)) { recMat2 = 'ASA'; recWhy2 = 'Outdoor/heat \u2014 ASA resists UV and heat better than PLA/PETG'; }
      else if (/(gear|bearing|structural|load|bracket.*heavy|motor)/.test(nameHay2)) { recMat2 = 'PA-CF'; recWhy2 = 'High load \u2014 PA-CF is stiffer/stronger than PETG'; }
      else if (functional2 && !decorative2) { recMat2 = 'PETG'; recWhy2 = 'Functional part \u2014 PETG for strength/heat'; }
      const recCal2 = state.presets.find(x => x.kind === 'filament' && /calibrated/i.test(x.name) && x.name.toUpperCase().includes(recMat2));
      const recLabel2 = recCal2 ? recCal2.name : recMat2;
      recWhy2 += recCal2 ? ' \u2014 your calibrated preset' : ' \u2014 not calibrated yet';
      body += `<button class="opt" id="filRecBtn" data-fil="${esc(recLabel2)}">${esc(recLabel2)} <span style="background:#f5c518;color:#111;font-size:11px;font-weight:800;border-radius:999px;padding:2px 8px;vertical-align:2px">RECOMMENDED</span><small>${esc(recWhy2)}</small></button>`;
      body += `<label class="f">Filament</label>
        <select id="qFilament">
          <optgroup label="Your calibrated">
          ${state.presets.filter(x => x.kind === 'filament' && /calibrated/i.test(x.name)).map(x => `<option>${esc(x.name)}</option>`).join('')}
          </optgroup>
          <optgroup label="Other filament types">
          ${['PLA','PETG','TPU','ABS','ASA','PA','PA-CF','PC'].filter(m => !state.presets.some(x => x.kind === 'filament' && /calibrated/i.test(x.name) && x.name.toUpperCase().includes(m))).map(m => `<option>${m}</option>`).join('')}
          </optgroup>
        </select>
        <label class="f">How many filaments?</label>
        <select id="qCount"><option>1</option><option>2</option><option>3</option><option>4</option></select>
        <button class="btn primary" id="qNext">Next</button>`;
    }
    body += `<button class="btn" id="qBack">Back</button>`;
    body += `<button class="btn" id="qReset">Reset — pick a different file</button>`;
    shell(body);
    bindPlateSwitcher();
    document.getElementById('qReset').onclick = () => { flow = null; screen = 'home'; render(); };
    const plateNext = document.getElementById('plateNext');
    if (plateNext) plateNext.onclick = () => {
      flow.answers.plate = String(flow.plateIdx || 0);
      if (flow.multi) flow.parsed = flow.multi[flow.plateIdx || 0];
      flow.plan = [q, ...questionPlan(true)];
      flow.qi = 1; render();
    };
    $app.querySelectorAll('.opt[data-v]').forEach(b => b.onclick = () => {
      flow.answers[q.id] = b.dataset.v;
      if (q.id.startsWith('failureFix') && flow.redoFrom) {
        const opt = (FAILURE_FIXES[q.reason || flow.redoFrom.failureReason] || [])[Number(b.dataset.v)];
        if (opt && opt.outside) {
          flow.redoFrom.outsidePending = { instruction: opt.instruction, round: Number(b.dataset.v) };
          save(); viewingSetupId = flow.redoFrom.id; screen = 'setup'; render(); return;
        }
      }
      if (q.id === 'filamentCountQ') {
        const n = Math.max(1, +b.dataset.v || 1);
        flow.answers.filamentCount = n;
        const cur = flow.projectFilaments;
        flow.projectFilaments = Array.from({ length: n }, (_, i) => cur[i] || { type: (cur[0]||{}).type || '', colour: '', preset: (cur[0]||{}).preset || '', nozzle: null });
        flow.slotMap = (flow.slotMap || []).slice(0, n);
      }
      flow.qi++; render();
    });
    let supChoice = flow.answers.supports || ((q.options||[]).find(o=>o.rec)||{}).v || 'tree-slim';
    $app.querySelectorAll('[data-sup]').forEach(b => b.onclick = () => {
      supChoice = b.dataset.sup;
      $app.querySelectorAll('[data-sup]').forEach(x => { const on = x === b; x.style.outline = on ? '3px solid var(--accent)' : ''; x.style.boxShadow = on ? '0 0 0 3px var(--accent)' : ''; x.style.background = on ? 'rgba(20,184,166,.18)' : ''; });
      const sn = document.getElementById('supNext'); sn.disabled = false;
      const iface = document.getElementById('qIface');
      if (!iface || !iface.value) { flow.answers.supports = supChoice; flow.answers.supportInterface = ''; flow.qi++; render(); }
      else sn.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    const supNext = document.getElementById('supNext');
    if (supNext) supNext.onclick = () => {
      flow.answers.supports = supChoice;
      flow.answers.supportInterface = document.getElementById('qIface').value || '';
      flow.qi++; render();
    };
    $app.querySelectorAll('[data-fil]').forEach(b => b.onclick = () => {
      flow.answers.filamentChoice = b.dataset.fil; flow.updateName = null;
      flow.answers.filament = b.dataset.fil;
      flow.answers.filamentPreset = b.dataset.preset || '';
      flow.answers.filamentCount = flow.projectFilaments.length;
      flow.answers.slotPresets = flow.projectFilaments.map(() => flow.answers.filamentPreset || flow.answers.filamentChoice);
      flow.qi++; render();
    });
    const slotNext = document.getElementById('slotPresetsNext');
    if (slotNext) slotNext.onclick = () => {
      flow.answers.slotPresets = flow.projectFilaments.map((pf,i) => {
        const v = document.getElementById('slotPreset'+i).value;
        const lp = linkedPresetFor(v);
        return lp ? lp.name : v;
      });
      flow.answers.filamentChoice = document.getElementById('slotPreset0').value; flow.updateName = null;
      flow.answers.filament = flow.answers.filamentChoice;
      flow.answers.filamentPreset = flow.answers.slotPresets[0];
      flow.answers.filamentCount = flow.projectFilaments.length;
      flow.qi++; render();
    };
    const filListBtn = document.getElementById('filListBtn');
    if (filListBtn) filListBtn.onclick = () => {
      document.getElementById('filList').style.display = 'block';
      filListBtn.style.display = 'none';
    };
    $app.querySelectorAll('[data-filpick]').forEach(b => b.onclick = () => {
      flow.answers.filamentChoice = b.dataset.filpick; flow.updateName = null;
      flow.answers.filament = b.dataset.filpick;
      flow.answers.filamentPreset = b.dataset.preset || '';
      flow.qi++; render();
    });
    const filRecBtn = document.getElementById('filRecBtn');
    if (filRecBtn) filRecBtn.onclick = () => {
      const sel = document.getElementById('qFilament');
      if (sel) sel.value = filRecBtn.dataset.fil;
      filRecBtn.style.outline = '3px solid var(--accent)';
      document.getElementById('qCount').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    const next = document.getElementById('qNext');
    if (next) next.onclick = () => {
      if (q.type === 'text') flow.answers[q.id] = document.getElementById('qText').value.trim();
      if (q.type === 'filament') {
        flow.answers.filament = document.getElementById('qFilament').value;
        flow.answers.filamentCount = +document.getElementById('qCount').value;
        const mat = (state.filaments.find(f => f.name === flow.answers.filament) || {}).material || '';
        flow.projectFilaments = Array.from({ length: flow.answers.filamentCount }, () => ({ type: mat, colour: '', preset: flow.answers.filament, nozzle: null }));
      }
      if (q.id === 'filamentCountQ') {
        const n = Math.max(1, +flow.answers.filamentCountQ || 1);
        flow.answers.filamentCount = n;
        const cur = flow.projectFilaments;
        flow.projectFilaments = Array.from({ length: n }, (_, i) => cur[i] || { type: (cur[0]||{}).type || '', colour: '', preset: (cur[0]||{}).preset || '', nozzle: null });
        flow.slotMap = (flow.slotMap || []).slice(0, n);
      }
      flow.qi++; render();
    };
    const back = document.getElementById('qBack');
    if (back) back.onclick = () => { if (flow.qi > 0) { flow.qi--; render(); } else { flow.step = 'mismatch'; render(); } };
  }

  // Live slot check — part of the logic path, after questions.
  async function renderSlots() {
    if (!caps().bambu || !caps().ams) {
      // No live slot reading on this printer — general flow only.
      flow.slots = null; flow.slotsError = null; flow.warnings = [];
      buildResults();
      flow.step = 'results';
      return render();
    }
    shell(`<h2>Checking printer slots…</h2><p class="sub">Reading AMS and external spool live from the printer.</p>`);
    const res = await STBPrinter.readSlots(state.settings);
    if (screen !== 'flow' || !flow || flow.step !== 'slots') return;
    if (res.ok) {
      flow.slots = res.slots;
      // Nozzle assignment question is implicit: if 2+ project filaments, the
      // slicer may group one to auxiliary. Flag risk via mappingWarnings with
      // aux assumed for the second filament when colours are known.
      const chosenMat = flow.answers.filamentChoice
        ? ((state.filaments.find(f => f.name === flow.answers.filamentChoice) || {}).material || '')
        : '';
      // Adapt to your choice + what's actually loaded: map each project
      // filament to a distinct loaded slot of the chosen material
      // (colour-close first, otherwise the next loaded spool of that material).
      const usedSlots = new Set();
      const colourDist = (a, b) => {
        if (!a || !b) return 999;
        const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
        const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
        if (pa.some(isNaN) || pb.some(isNaN)) return 999;
        return Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]);
      };
      const pf = flow.projectFilaments.map((f, i) => {
        if (chosenMat) {
          const candidates = res.slots.filter(sl => !sl.empty && !usedSlots.has(sl.label) &&
            sl.type && sl.type.toUpperCase().includes(chosenMat.toUpperCase().split(' ')[0]));
          candidates.sort((x, y) => colourDist(x.colour, f.colour) - colourDist(y.colour, f.colour));
          const slot = candidates[0];
          if (slot) {
            usedSlots.add(slot.label);
            return { ...f, type: chosenMat, colour: slot.colour,
              nozzle: slot.external ? 'aux' : 'main' };
          }
          return { ...f, type: chosenMat,
            nozzle: caps().dual && flow.projectFilaments.length > 1 && i > 0 ? 'aux' : 'main' };
        }
        return { ...f, nozzle: caps().dual && flow.projectFilaments.length > 1 && i > 0 ? 'aux' : 'main' };
      });
      pf.forEach((f, i) => { flow.projectFilaments[i].colour = f.colour; });
      flow.slotMap = pf.map((f, i) => {
        const sl = res.slots.find(x => !x.empty && x.colour === f.colour &&
          (x.external ? 'aux' : 'main') === f.nozzle);
        return sl ? sl.label : '';
      });
      flow.warnings = STBPrinter.mappingWarnings(pf, res.slots);
    } else {
      flow.slotsError = res.reason;
      flow.warnings = [];
    }
    buildResults();
    flow.step = 'results';
    render();
  }

  const FAILURE_FIXES = {
    'Supports failed / snapped': [
      { label: 'Tree Standard (stronger branches)', changes: [{ tab:'Support', setting:'Support style', to:'tree_strong' }, { tab:'Support', setting:'Tree branch diameter', to:'5' }] },
      { label: 'Keep Tree Slim, thicker branches', changes: [{ tab:'Support', setting:'Tree branch diameter', to:'3' }, { tab:'Support', setting:'Tree branch distance', to:'5' }] },
      { label: 'Tree Slim, supports closer to model', changes: [{ tab:'Support', setting:'Top Z distance', to:'0.20' }, { tab:'Support', setting:'Support/object XY distance', to:'0.35' }] }],
    'Supports hard to remove': [
      { label: 'Tree Slim, more Z gap', changes: [{ tab:'Support', setting:'Support style', to:'tree_slim' }, { tab:'Support', setting:'Top Z distance', to:'0.32' }] },
      { label: 'Different-material support interface', changes: [{ tab:'Support', setting:'Support/raft interface filament', to:'PETG (if model is PLA)' }] },
      { label: 'Fewer interface layers', changes: [{ tab:'Support', setting:'Top interface layers', to:'1' }] }],
    'Warping / lifted corners': [
      { label: 'Outer brim 5 mm', changes: [{ tab:'Others', setting:'Brim type', to:'outer_only' }] },
      { label: 'Brim + slower first layer', changes: [{ tab:'Others', setting:'Brim type', to:'outer_only' }, { tab:'Speed', setting:'Initial layer speed', to:'30' }] },
      { label: 'No brim, plate temp up (filament preset)', changes: [{ tab:'Filament', setting:'Plate temperature', to:'Raise by 5 °C in filament preset' }] }],
    'Spaghetti / print came loose': [
      { label: 'Outer brim 5 mm', changes: [{ tab:'Others', setting:'Brim type', to:'outer_only' }] },
      { label: 'Brim + slower first layer', changes: [{ tab:'Others', setting:'Brim type', to:'outer_only' }, { tab:'Speed', setting:'Initial layer speed', to:'30' }] }],
    'Stringing': [
      { outside: true, instruction: 'Dry filament 4-6 hours, lower nozzle 5 °C in filament preset. Reprint.', label: 'Dry filament, then nozzle temp down 5 °C', changes: [{ tab:'Filament', setting:'Nozzle temperature', to:'Dry filament 4-6h; lower nozzle 5 °C in filament preset' }] },
      { label: 'Slower outer wall', changes: [{ tab:'Speed', setting:'Outer wall speed', to:'40' }] }],
    'Poor layer adhesion': [
      { label: 'Nozzle temp up 5 °C (filament preset)', changes: [{ tab:'Filament', setting:'Nozzle temperature', to:'Raise by 5 °C in filament preset' }] },
      { label: 'Slower outer wall', changes: [{ tab:'Speed', setting:'Outer wall speed', to:'40' }] },
      { label: 'More wall loops', changes: [{ tab:'Strength', setting:'Wall loops', to:'3' }] }],
    'Rough top surface': [
      { label: 'Ironing top surfaces', changes: [{ tab:'Quality', setting:'Ironing', to:'top surfaces' }] },
      { label: 'Top shell layers 5', changes: [{ tab:'Strength', setting:'Top shell layers', to:'5' }] }],
    'Clog': [
      { outside: true, instruction: 'Cold pull the nozzle (or replace it). Reprint same setup.', label: 'Cold pull / replace nozzle, then reprint same', changes: [{ tab:'Filament', setting:'Nozzle', to:'Cold pull or replace nozzle before reprint' }] },
      { label: 'Slower outer wall', changes: [{ tab:'Speed', setting:'Outer wall speed', to:'40' }] },
      { label: 'Nozzle temp up 5 °C (filament preset)', changes: [{ tab:'Filament', setting:'Nozzle temperature', to:'Raise by 5 °C in filament preset' }] }],
    'Filament grouping / wrong nozzle': [
      { outside: true, instruction: 'In Studio Preview → Regroup filament: both filaments to Main nozzle, none to Auxiliary. Re-slice, reprint.', label: 'Regroup both to Main nozzle in Studio', changes: [{ tab:'Preview', setting:'Regroup filament', to:'Both filaments to Main nozzle, none to Auxiliary' }] }],
    'Elephant foot': [
      { label: 'Elephant foot compensation 0.15', changes: [{ tab:'Quality', setting:'Elephant foot compensation', to:'0.15' }] }],
    'First layer not sticking': [
      { outside: true, instruction: 'Wash plate with warm water + dish soap, dry, do not touch surface. Raise bed 5 °C in filament preset. Reprint.', label: 'Wash plate soap/water, bed temp up 5 °C', changes: [{ tab:'Filament', setting:'Plate temperature', to:'Wash plate; raise bed 5 °C in filament preset' }] },
      { label: 'Slower first layer', changes: [{ tab:'Speed', setting:'Initial layer speed', to:'30' }] },
      { label: 'Outer brim 5 mm', changes: [{ tab:'Others', setting:'Brim type', to:'outer_only' }] }],
    'Blobs / zits': [
      { outside: true, instruction: 'Run Flow Dynamics calibration for this filament in Studio, save K to filament preset. Reprint.', label: 'Recalibrate pressure advance (K)', changes: [{ tab:'Filament', setting:'Flow Dynamics (K)', to:'Recalibrate K for this filament' }] },
      { outside: true, instruction: 'Dry filament 4-6 hours. Reprint.', label: 'Dry filament', changes: [{ tab:'Filament', setting:'Filament', to:'Dry filament 4-6h before reprint' }] },
      { label: 'Seam position Aligned', changes: [{ tab:'Quality', setting:'Seam position', to:'aligned' }] }],
    'Weak overhangs': [
      { label: 'Slower outer wall', changes: [{ tab:'Speed', setting:'Outer wall speed', to:'40' }] },
      { label: 'Supports on (tree)', changes: [{ tab:'Support', setting:'Enable support', to:'1' }, { tab:'Support', setting:'Support type', to:'tree(auto)' }] }],
    'Layer shift': [
      { label: 'Gyroid infill + slower outer wall', changes: [{ tab:'Strength', setting:'Sparse infill pattern', to:'gyroid' }, { tab:'Speed', setting:'Outer wall speed', to:'40' }] },
      { outside: true, instruction: 'Check/tighten X/Y belts. Reprint same setup.', label: 'Check belt tension, then reprint same', changes: [{ tab:'Speed', setting:'Outer wall speed', to:'Check belts; reprint same setup' }] }],
    'Ringing / ghosting': [
      { label: 'Slower outer wall', changes: [{ tab:'Speed', setting:'Outer wall speed', to:'40' }] },
      { outside: true, instruction: 'Run vibration/input shaping calibration on printer. Reprint same setup.', label: 'Run input shaping calibration, reprint same', changes: [{ tab:'Speed', setting:'Outer wall speed', to:'Run vibration calibration; reprint same' }] }],
    'Under-extrusion / gaps': [
      { outside: true, instruction: 'Dry filament 4-6 hours and cold pull nozzle. Reprint same setup.', label: 'Dry filament + cold pull, reprint same', changes: [{ tab:'Filament', setting:'Filament', to:'Dry filament; cold pull nozzle' }] },
      { label: 'Slower outer wall', changes: [{ tab:'Speed', setting:'Outer wall speed', to:'40' }] },
      { label: 'Nozzle temp up 5 °C (filament preset)', changes: [{ tab:'Filament', setting:'Nozzle temperature', to:'Raise by 5 °C in filament preset' }] }],
    'Layer separation / cracking': [
      { label: 'Nozzle temp up 5 °C, reduce cooling', changes: [{ tab:'Filament', setting:'Nozzle temperature', to:'Raise nozzle 5 °C; reduce fan in filament preset' }] },
      { label: 'Slower outer wall', changes: [{ tab:'Speed', setting:'Outer wall speed', to:'40' }] }],
    'Wet filament (popping/rough)': [
      { outside: true, instruction: 'Dry filament 4-6 hours. Reprint same setup.', label: 'Dry filament 4-6h, reprint same', changes: [{ tab:'Filament', setting:'Filament', to:'Dry filament 4-6h before reprint' }] }],
    'Other': []
  };


  function buildResults() {
    const p = flow.parsed, s = p && p.settings, a = flow.answers;
    const changes = [], already = [];
    const add = (tab, setting, from, to) => {
      const normEq = v => String(v).toLowerCase().trim()
        .replace(/^no ironing$/, 'no').replace(/^none$/, 'no').replace(/\s*(mm\/s|mm|%)$/, '');
      if (from != null && normEq(from) === normEq(to)) {
        already.push(`${setting}: ${to}`);
        const std = { 'Layer height': '0.20', 'Ironing': 'top surfaces',
          'Sparse infill density': '12%', 'Sparse infill pattern': 'gyroid',
          'Top shell layers': '5', 'Bottom shell layers': '5',
          'Outer wall speed': '50', 'Initial layer speed': '50' }[setting];
        if (a.speed === 'fast' && std && normEq(std) !== normEq(to))
          changes.push({ tab, setting, from: 'standard', to: String(to) });
      }
      else {
        const std2 = { 'Layer height': '0.20', 'Ironing': 'top surfaces',
          'Sparse infill density': '12%', 'Sparse infill pattern': 'gyroid',
          'Top shell layers': '5', 'Bottom shell layers': '5',
          'Outer wall speed': '50', 'Initial layer speed': '50' }[setting];
        if (a.speed === 'fast' && std2 && normEq(std2) !== normEq(to))
          changes.push({ tab, setting, from: 'standard', to: String(to) });
        else changes.push({ tab, setting, from: from == null ? '' : String(from), to: String(to) });
      }
    };
    const get = k => (s && s[k] != null ? (Array.isArray(s[k]) ? s[k][0] : s[k]) : null);

    // Past-solution branch
    if (flow.pastSetup && (a.past === 'same' || a.past === 'adjust')) {
      for (const c of flow.pastSetup.changes || []) changes.push({ ...c });
      if (a.past === 'adjust' && flow.pastSetup.outcome === 'failed') {
        const reasons = (flow.pastSetup.failureReasons && flow.pastSetup.failureReasons.length)
          ? flow.pastSetup.failureReasons : [flow.pastSetup.failureReason].filter(Boolean);
        reasons.forEach((r, ri) => {
          const opts = FAILURE_FIXES[r] || [];
          const pick = a['failureFix' + ri] != null ? a['failureFix' + ri] : a.failureFix;
          const chosen = opts[pick != null ? Number(pick) : 0];
          if (chosen) for (const f of chosen.changes) {
            const ex = changes.find(c => c.setting === f.setting);
            if (ex) ex.to = f.to; else changes.push({ tab: f.tab, setting: f.setting, from: '', to: f.to });
          }
        });
      }
    }

    // Speed / finish
    if (a.speed === 'fast') {
      const fast = state.presets.find(x => x.name.includes('- Fast') &&
        (!x.printer || x.printer.toLowerCase() === state.settings.printerModel.toLowerCase()));
      if (fast) {
        const keyFor = {
          'Layer height': 'layer_height', 'Ironing': 'ironing_type',
          'Sparse infill density': 'sparse_infill_density',
          'Sparse infill pattern': 'sparse_infill_pattern',
          'Top shell layers': 'top_shell_layers',
          'Bottom shell layers': 'bottom_shell_layers',
          'Outer wall speed': 'outer_wall_speed',
          'Initial layer speed': 'initial_layer_speed'
        };
        for (const c of fast.changes) {
          if (changes.some(x => x.setting === c.setting)) continue;
          const cur = keyFor[c.setting] ? get(keyFor[c.setting]) : null;
          const norm = v => String(v == null ? '' : v).toLowerCase().replace(/\s*(mm\/s|mm|%)\s*$/, '').trim();
          if (cur != null && norm(cur) === norm(c.to)) {
            already.push(`${c.setting}: ${c.to}`);
          }
          else changes.push({ ...c, from: cur != null ? String(cur) : c.from });
        }
      }
      else {
        add('Quality', 'Layer height', get('layer_height'), '0.28');
        add('Quality', 'Ironing', get('ironing_type'), 'no');
        add('Strength', 'Sparse infill density', get('sparse_infill_density'), '8%');
        add('Strength', 'Sparse infill pattern', get('sparse_infill_pattern'), 'grid');
        add('Strength', 'Top shell layers', get('top_shell_layers'), '3');
        add('Strength', 'Bottom shell layers', get('bottom_shell_layers'), '3');
        add('Speed', 'Outer wall speed', get('outer_wall_speed'), '80');
        add('Speed', 'Initial layer speed', get('initial_layer_speed'), '60');
      }
    } else if (a.speed === 'fine') {
      add('Quality', 'Layer height', get('layer_height'), '0.12');
      add('Quality', 'Ironing', get('ironing_type'), 'top surfaces');
      add('Speed', 'Outer wall speed', get('outer_wall_speed'), '50');
    } else if (s) {
      add('Quality', 'Layer height', get('layer_height'), get('layer_height'));
    }

    // Supports / brim from answers or geometry
    if (a.supports) {
      add('Support', 'Enable support', get('enable_support'), '1');
      if (a.supports === 'normal') {
        add('Support', 'Support type', get('support_type'), 'normal(auto)');
      } else {
        add('Support', 'Support type', get('support_type'), 'tree(auto)');
        if (a.supports === 'tree-slim') {
          add('Support', 'Support style', get('support_style'), 'tree_slim');
          add('Support', 'Tree branch diameter', get('tree_support_branch_diameter'), '2');
          add('Support', 'Tree tip diameter', get('tree_support_tip_diameter'), '0.4');
          add('Support', 'Tree branch distance', get('tree_support_branch_distance'), '7');
          add('Support', 'Top Z distance', get('support_top_z_distance'), '0.28');
          add('Support', 'Bottom Z distance', get('support_bottom_z_distance'), '0.28');
          add('Support', 'Top interface layers', get('support_interface_top_layers'), '1');
          add('Support', 'Support/object XY distance', get('support_object_xy_distance'), '0.5');
        } else {
          add('Support', 'Tree branch diameter', get('tree_support_branch_diameter'), '5');
        }
      }
    }
    if (a.supports && a.supportInterface)
      changes.push({ tab: 'Support', setting: 'Support/raft interface filament', from: '', to: a.supportInterface });
    if (a.brim) add('Others', 'Brim type', get('brim_type'), a.brim === 'none' ? 'no_brim' : a.brim === 'outer' ? 'outer_only' : 'auto_brim');

    // Filament preset match
    const filamentName = a.filament || (flow.projectFilaments[0] && flow.projectFilaments[0].preset) || '';
    const cal = (a.filamentPreset && state.presets.find(x => x.name === a.filamentPreset)) ||
      state.presets.find(x => x.kind === 'filament' && x.filament && filamentName &&
      (!x.printer || x.printer.toLowerCase() === state.settings.printerModel.toLowerCase()) &&
      (filamentName.toLowerCase().includes(x.filament.toLowerCase().split(' ')[0]) || x.filament.toLowerCase().includes(filamentName.toLowerCase().split(' ')[0])));
    if (cal && !a.filamentPreset) {
      changes.push({ tab: 'Filament', setting: 'Filament preset', from: filamentName, to: cal.name });
      if (cal.flowRatio) add('Filament', 'Flow ratio', get('filament_flow_ratio'), cal.flowRatio);
      if (cal.kFactor) add('Filament', 'Pressure advance (K)', get('pressure_advance'), cal.kFactor);
    }

    // Already-right from file settings that need no change
    if (s) {
      if (get('wall_loops')) already.push(`Wall loops: ${get('wall_loops')}`);
      if (get('sparse_infill_density') && !changes.some(c => c.setting === 'Sparse infill density'))
        already.push(`Sparse infill: ${get('sparse_infill_density')} ${get('sparse_infill_pattern') || ''}`.trim());
      if (!changes.some(c => c.setting === 'Top shell layers') && get('top_shell_layers'))
        already.push(`Top shell layers: ${get('top_shell_layers')}`);
    }
    flow.changes = changes;
    flow.alreadyRight = [...new Set(already)];
    flow.title = a.printType || (p && (p.objectName || p.fileName)) || 'Print setup';
    flow.filamentSummary = filamentName || flow.projectFilaments.map(f => f.type).filter(Boolean).join(' + ');
  }

  const GENERIC_GROUPS = { Quality: 'Quality', Strength: 'Strength', Support: 'Supports', Speed: 'Speed', Filament: 'Filament', Preview: 'Preview / mapping', Others: 'Other' };
  const groupLabel = tab => caps().bambu ? tab + ' tab' : (GENERIC_GROUPS[tab] || tab);
  // Studio tab order + setting order within each tab (from Studio screenshots)
  const TAB_ORDER = ['Quality', 'Strength', 'Speed', 'Support', 'Others', 'Filament', 'Preview'];
  const SETTING_ORDER = [
    // Quality tab top-down: Layer height, Initial layer height, Line width, Seam position,
    // Precision (Elephant foot), Ironing, Wall generator, Advanced
    'Layer height','Initial layer height','Seam position','Elephant foot compensation','Ironing',
    // Strength tab: Wall loops, Top shell layers, Bottom shell layers, Sparse infill density/pattern
    'Wall loops','Top shell layers','Bottom shell layers','Sparse infill density','Sparse infill pattern',
    // Speed tab: Initial layer speed, Outer wall speed, then rest
    'Initial layer speed','Outer wall speed',
    // Support tab: Enable, Type, Style, Filament for Supports, Advanced:
    // Top Z, Bottom Z, Top interface, XY distance, tree branch/tip/distance
    'Enable support','Support type','Support style','Support/raft interface filament',
    'Top Z distance','Bottom Z distance','Top interface layers','Support/object XY distance',
    'Tree branch diameter','Tree tip diameter','Tree branch distance',
    // Others tab: Brim type
    'Brim type'
  ];
  function changesByTab(changes) {
    const groups = {};
    for (const c of changes) (groups[c.tab] = groups[c.tab] || []).push(c);
    for (const t in groups) groups[t].sort((a,b) => {
      const ia = SETTING_ORDER.indexOf(a.setting), ib = SETTING_ORDER.indexOf(b.setting);
      return (ia<0?999:ia) - (ib<0?999:ib);
    });
    return TAB_ORDER.filter(t => groups[t]).concat(Object.keys(groups).filter(t => !TAB_ORDER.includes(t)))
      .map(t => ({ tab: t, items: groups[t] }));
  }

  function settingsText(setup) {
    let out = `${setup.title}\n${state.settings.printerLabel} · ${state.settings.nozzle} ${state.settings.nozzleType} · ${state.settings.plate}\n`;
    for (const g of changesByTab(setup.changes)) {
      out += `\n${groupLabel(g.tab)}:\n`;
      for (const c of g.items) out += `- ${c.setting}: ${c.from ? c.from + ' -> ' : ''}${c.to}\n`;
    }
    if (setup.alreadyRight && setup.alreadyRight.length) out += `\nAlready right — no change needed:\n` + setup.alreadyRight.map(x => `- ${x}`).join('\n') + '\n';
    return out;
  }

  function suggestedPresetName() {
    if (flow.updateName) return flow.updateName;
    // Multiple calibrations: list each type, e.g. Skin+PLA2.0-0.4-Slow-TreeSlim
    const filNames = [...new Set((flow.slotMap||[]).filter(v=>v&&String(v).startsWith('fil:')).map(v=>v.slice(4).split('|')[0]))];
    let brand, rest;
    if (filNames.length > 1 && (flow.projectFilaments||[]).length > 1) {
      const labels = filNames.map(n => {
        const pr = linkedPresetFor(n);
        const src = pr ? pr.name.replace(/\s*@.*$/,'').replace(/\s*-\s*calibrated.*$/i,'') : n;
        const pp = src.trim().split(/\s+/);
        return pp.length > 1 ? pp.slice(1).join('').replace(/[^A-Za-z0-9+.]/g,'') : pp[0];
      });
      brand = labels.join('+'); rest = '';
    } else {
      const choice = flow.answers.filamentChoice || flow.answers.filament || '';
      const presetMatches = flow.answers.filamentPreset && choice &&
        flow.answers.filamentPreset.toLowerCase().startsWith(choice.split(' ')[0].toLowerCase());
      const fil = (presetMatches ? flow.answers.filamentPreset : choice || 'Filament').replace(/\s*@.*$/,'').replace(/\s*-\s*calibrated.*$/i,'').replace(/\s+calibrated$/i,'');
      const parts = fil.trim().split(/\s+/);
      brand = parts[0].charAt(0).toUpperCase() + parts[0].slice(1).toLowerCase();
      rest = parts.slice(1).join('').replace(/[^A-Za-z0-9+.]/g, '') || 'Filament';
    }
    const nozzle = (state.settings.nozzle || '0.4').replace(/[^0-9.]/g, '') || '0.4';
    const speed = flow.answers.speed === 'fast' ? 'Fast' : flow.answers.speed === 'fine' ? 'Slow' : 'Standard';
    const sup = flow.answers.supports === 'tree-slim' ? '-TreeSlim'
      : flow.answers.supports ? '-TreeStandard' : '';
    const brim = flow.answers.brim && flow.answers.brim !== 'none' ? '-Brim' : '';
    const ifaceMat = flow.answers.supportInterface
      ? ((state.filaments.find(f => f.name === flow.answers.supportInterface) || {}).material || '')
      : '';
    const iface = ifaceMat ? `-${ifaceMat}Interface` : '';
    return rest ? `${brand}-${rest}-${nozzle}-${speed}${sup}${brim}${iface}` : `${brand}-${nozzle}-${speed}${sup}${brim}${iface}`;
  }

  function normPresetName(n) {
    return String(n || '').toLowerCase().replace(/calibrated/g, '').replace(/[^a-z0-9]/g, '');
  }
  function fuzzyPreset(list, name, key) {
    const exact = list.find(x => x[key] === name);
    if (exact) return exact;
    const nn = normPresetName(name);
    return list.find(x => normPresetName(x[key]) === nn) ||
      list.find(x => { const a = normPresetName(x[key]); return a && (nn.includes(a) || a.includes(nn)); });
  }
  function matchState() {
    const name = suggestedPresetName();
    const preset = fuzzyPreset(state.presets.filter(x => x.kind !== 'filament'), name, 'name');
    return { name: preset ? preset.name : name,
      preset,
      hist: fuzzyPreset(state.history, name, 'presetName') || fuzzyPreset(state.history, name, 'title') };
  }
  function presetCardHtml() {
    const name = suggestedPresetName();
    const match = fuzzyPreset(state.presets.filter(x => x.kind !== 'filament'), name, 'name');
    if (!match) {
      const hist = fuzzyPreset(state.history, name, 'presetName') || fuzzyPreset(state.history, name, 'title');
      if (hist) {
        return `<div class="card"><span class="tag">PRESET</span>
          <div class="small" style="margin-top:7px">Matches your saved setup in History: <b>${esc(name)}</b><br>Use <b>Update History setup</b> below to update it instead of saving a duplicate.<br>
          ${hist.outcome === 'success' ? 'Marked Successful.' : 'Mark it Successful in History to add it as a preset.'}</div></div>`;
      }
      return `<div class="card"><span class="tag">PRESET</span>
        <div class="small" style="margin-top:7px">No saved preset or History setup matches this setup.<br>
        Suggested name: <b>${esc(name)}</b></div></div>`;
    }
    const rows = (match.changes || []).map(c => {
      const rec = flow.changes.find(x => x.setting === c.setting);
      const recTo = rec ? rec.to : c.to;
      const same = String(recTo) === String(c.to);
      return `<div class="row"><span>${esc(c.setting)}</span><span class="v">${esc(c.to)} ${same ? '✓' : 'vs ' + esc(recTo) + ' — differs'}</span></div>`;
    }).join('');
    return `<div class="card"><span class="tag">PRESET</span>
      <div class="small" style="margin-top:7px">Already a preset: <b>${esc(match.name)}</b> — nothing to save.</div>${rows}</div>`;
  }

  function renderPresetShortcut() {
    const m = matchState();
    shell(`
      <div class="card"><span class="tag">USE YOUR PRESET</span>
        <div style="font-size:20px;font-weight:800;margin-top:10px">${esc(m.name)}</div>
        <div class="muted small" style="margin-top:4px">Matches this print: ${esc(flow.answers.filamentChoice || '')} · ${esc(flow.answers.speed || 'standard')}${flow.answers.supports ? ' · supports' : ' · no supports'}</div>
      </div>
      <button class="btn primary" id="presetDone">Done</button>
      <button class="btn" id="presetNo">Not this time — answer questions</button>
    `);
    document.getElementById('presetDone').onclick = () => { flow = null; screen = 'home'; render(); };
    document.getElementById('presetNo').onclick = () => {
      flow.presetDeclined = true; flow.step = 'slots'; render();
    };
  }

  function slotPickLabel(i) {
    const v = (flow.slotMap || [])[i];
    if (!v) return 'Auto';
    if (String(v).startsWith('fil:')) { const [fn, fc] = v.slice(4).split('|'); return fn + (fc ? ' — ' + fc : ''); }
    const sl = (flow.slots || []).find(x => x.label === v);
    return sl ? sl.label + ' — ' + sl.type + ' ' + sl.colour : v;
  }
  function openSlotPicker(i) {
    const mat = ((state.filaments.find(f => f.name === flow.answers.filamentChoice) || {}).material || '').toUpperCase().split(' ')[0];
    const slots = flow.slots.filter(sl => !sl.empty && (!flow.answers.filamentChoice || sl.type.toUpperCase().includes(mat)));
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:99;overflow:auto;padding:16px';
    ov.innerHTML = `<div class="card" style="max-width:520px;margin:24px auto;background:#151d24">
      <div style="font-weight:800;margin-bottom:8px">Project color ${i + 1}</div>
      <button class="btn" data-pick="" style="text-align:left">Auto</button>
      ${slots.map(sl => `<button class="btn" data-pick="${esc(sl.label)}" style="text-align:left"><span class="swatch" style="background:${esc(sl.colour)}"></span> ${esc(sl.label)} — ${esc(sl.type)}</button>`).join('')}
      ${[...new Set(state.filaments.map(fl => fl.name))].map(nm => `
        <div class="muted small" style="margin:14px 0 4px;font-weight:700">${esc(nm)}</div>
        ${state.filaments.filter(fl => fl.name === nm).map(fl => `
          <button class="btn" data-pick="fil:${esc(fl.name)}|${esc(fl.colorName || '')}" style="text-align:left"><span class="swatch" style="background:${esc(fl.color || '#888')}"></span> ${esc(fl.colorName || fl.name)}</button>`).join('')}`).join('')}
    </div>`;
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
      flow.slotMap = flow.slotMap || [];
      flow.slotMap[i] = b.dataset.pick;
      const pf = flow.projectFilaments.map((f, j) => {
        const sl = (flow.slots || []).find(x => x.label === flow.slotMap[j]);
        if (sl) return { ...f, type: sl.type, colour: sl.colour, nozzle: sl.external ? 'aux' : 'main' };
        if (String(flow.slotMap[j] || '').startsWith('fil:')) {
          const [fn, fc] = flow.slotMap[j].slice(4).split('|');
          const fl = state.filaments.find(x => x.name === fn && (x.colorName || '') === (fc || '')) || state.filaments.find(x => x.name === fn);
          if (fl) return { ...f, type: fl.material, colour: fl.color || f.colour, nozzle: 'main' };
        }
        return { ...f, nozzle: 'main' };
      });
      pf.forEach((f, j) => { if (flow.slotMap[j]) flow.projectFilaments[j].colour = f.colour; });
      flow.warnings = STBPrinter.mappingWarnings(pf, flow.slots || []);
      const y = window.scrollY; ov.remove(); render(); requestAnimationFrame(() => window.scrollTo(0, y));
    });
    document.body.appendChild(ov);
  }
  function renderResults() {
    const slotHtml = !caps().bambu ? '' : flow.slots ? `
      <div class="card"><span class="tag">LIVE SLOTS</span>
        <div class="slotgrid">${flow.slots.map(s => `
          <div class="slot"><div class="lab">${esc(s.label)}</div>
          <div class="meta">${s.empty ? 'Empty' : `${s.colour ? `<span class="swatch" style="background:${esc(s.colour)}"></span>` : ''}${esc(s.type)} ${esc(s.colour)}${s.remain != null && s.remain >= 0 ? `<br>${s.remain}% remaining` : ''}`}</div></div>`).join('')}
        </div></div>`
      : `<div class="card warn"><span class="tag warn">PRINTER</span><div class="small" style="margin-top:7px">Live slot check is off — add your printer IP, serial, and access code in Settings to enable it. Until then, check slot/nozzle mapping yourself before printing.</div></div>`;
    shell(`
      <h2>${esc(flow.title)}</h2>
      <p class="sub">${esc(flow.filamentSummary || '')}</p>
      ${platePreviewHtml()}
      ${flow.slots && flow.projectFilaments.length ? `<div class="card"><span class="tag">PRINT COLORS</span>
        ${flow.projectFilaments.map((f, i) => `
          <label class="f">Project color ${i + 1}${f.colour ? ` <span class="swatch" style="background:${esc(f.colour)}"></span> ${esc(f.colour)}` : ''}</label>
          <button class="btn" data-slotbtn="${i}" style="text-align:left">${esc(slotPickLabel(i))}</button>
          ${(() => { const v=(flow.slotMap||[])[i]; if(!v||!String(v).startsWith('fil:')) return ''; const fn=v.slice(4).split('|')[0]; const pr=linkedPresetFor(fn); return pr ? `<div class="small muted">Preset: ${esc(pr.name)}${pr.flowRatio?' · flow '+esc(pr.flowRatio):''}${pr.kFactor?' · K '+esc(pr.kFactor):''}</div>` : `<div class="small" style="color:#f5c518">No calibrated preset linked for ${esc(fn)}</div>`; })()}`).join('')}
        <div class="small muted" style="margin-top:6px">Pick which loaded slot each project color prints in.</div>
      </div>` : ''}
      ${(flow.geoFlags || []).filter(f => f.id === 'too-big').map(f => `<div class="card bad"><span class="tag bad">TOO BIG</span><div class="small" style="margin-top:7px">${esc(f.text)}</div></div>`).join('')}
      <h2>Your changes</h2>
      <p class="sub">${caps().bambu ? 'Grouped by the tabs under Process' : 'Grouped by setting type'}</p>
      ${flow.changes.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">${changesByTab(flow.changes).map(g => `<button class="btn" data-chip="${esc(g.tab)}" style="width:auto;margin:0;padding:8px 14px;font-size:12px">${esc(caps().bambu ? g.tab : (GENERIC_GROUPS[g.tab] || g.tab))}</button>`).join('')}</div>` : ''}
      ${flow.changes.length ? changesByTab(flow.changes).map(g => `
        <div class="card" id="tab-${esc(g.tab)}"><span class="tag">${esc((caps().bambu ? g.tab : (GENERIC_GROUPS[g.tab] || g.tab)).toUpperCase())}</span>
        ${g.items.map(c => `<div class="row"><span>${esc(c.setting)}</span><span class="v">${c.from ? `<span class="muted">${esc(c.from)} →</span> ` : ''}${esc(c.to)}</span></div>`).join('')}
        </div>`).join('')
        : '<div class="card">No changes needed from your answers.</div>'}
      ${(flow.extraAdvice || []).filter(a => a[0] !== 'COLOR CHANGES' || (flow.answers.filamentCount || 1) > 1).map(a => `<div class="card"><span class="tag">${esc(a[0])}</span><div class="small" style="margin-top:7px">${esc(a[0] === 'COLOR CHANGES' ? (flow.answers.filamentCount + ' colors = a purge at every color boundary on every layer. Put the least-used color on the auxiliary/external nozzle (Preview \u2192 Regroup filament) to cut changes, or print single-color and paint.') : a[1])}</div></div>`).join('')}
      ${flow.plateAdvice ? `<div class="card"><span class="tag">PLATE</span><div class="small" style="margin-top:7px">${esc(flow.plateAdvice)}<br><b>Change the plate yourself in Studio/printer — the preset can't do this.</b></div></div>` : ''}
      ${flow.nozzleAdvice ? `<div class="card"><span class="tag">NOZZLE</span><div class="small" style="margin-top:7px">${esc(flow.nozzleAdvice)}<br><b>Swap the nozzle yourself and set it in Studio — the preset can't do this.</b></div></div>` : ''}
      ${presetCardHtml()}
      <button class="btn" id="resultsSlice">Slice — compare time & filament</button>
      <div id="resultsSliceOut"></div>
      <div class="btnrow">
        <button class="btn primary stickySave" id="saveBtn" ${!flow.savedId && matchState().preset ? 'disabled style="opacity:.45"' : ''}>${flow.savedId ? 'Saved' : matchState().preset ? 'Already a preset' : matchState().hist ? 'Update History setup + export preset' : 'Save setup + export preset'}</button>
      </div>
      <button class="btn" id="resultsBack">Back</button>
      <button class="btn" id="doneBtn">Done</button>
    `);
    bindPlateSwitcher();
    $app.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => {
      const el = document.getElementById('tab-' + b.dataset.chip);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    const dl = document.getElementById('dlConverted2');
    if (dl) dl.onclick = () => { const nm = flow.parsed.fileName.replace(/\.3mf$/i, '') + '-' + state.settings.printerModel.replace(/^Bambu Lab /, '').replace(/\s+/g, '') + '.3mf';
      downloadPopup(nm); flow.dlDone = true; downloadBlob(flow.converted, nm);
      const sb = document.getElementById('saveBtn');
      if (sb && !matchState().preset) { sb.disabled = false; sb.style.opacity = ''; sb.textContent = flow.savedId ? 'Saved' : matchState().hist ? 'Update History setup' : 'Save setup'; } };
    $app.querySelectorAll('[data-slotbtn]').forEach(b => b.onclick = () => openSlotPicker(+b.dataset.slotbtn));
    const rb = document.getElementById('resultsBack');
    if (rb) rb.onclick = () => { flow.step = 'questions'; flow.qi = flow.plan.length - 1; render(); };
    document.getElementById('saveBtn').onclick = async () => {
      // History first, so a slow/failed download can't lose the save
      if (!flow.savedId) {
        const m0 = matchState();
        if (m0.preset) { toast('Already a preset: ' + m0.name); }
        else if (m0.hist) {
          Object.assign(m0.hist, { title: m0.name, presetName: m0.name,
            date: new Date().toISOString().slice(0, 10),
            fileName: flow.parsed ? flow.parsed.fileName : m0.hist.fileName,
            filamentSummary: flow.filamentSummary, answers: { ...flow.answers },
            changes: flow.changes.map(c => ({ ...c })), alreadyRight: [...flow.alreadyRight],
            warnings: [], slotMap: flow.slotMap ? [...flow.slotMap] : (m0.hist.slotMap || []) });
          flow.savedId = m0.hist.id; save(); toast('History setup updated');
        } else saveSetup();
        render();
      }
      exportProcessPreset(suggestedPresetName(), flow.changes, state.settings.printerModel);
      if (flow.savedId) return;
      const m = matchState();
      if (m.preset) { toast('Already a preset: ' + m.name); return; }
      if (m.hist) {
        Object.assign(m.hist, { title: m.name, presetName: m.name,
          date: new Date().toISOString().slice(0, 10),
          fileName: flow.parsed ? flow.parsed.fileName : m.hist.fileName,
          filamentSummary: flow.filamentSummary, answers: { ...flow.answers },
          changes: flow.changes.map(c => ({ ...c })), alreadyRight: [...flow.alreadyRight],
          warnings: [], slotMap: flow.slotMap ? [...flow.slotMap] : (m.hist.slotMap || []) });
        flow.savedId = m.hist.id; save(); toast('History setup updated'); render(); return;
      }
      saveSetup(); render();
    };
    const rsb = document.getElementById('resultsSlice');
    if (rsb) rsb.onclick = () => {
      const out = document.getElementById('resultsSliceOut');
      const pm = flow.parsed.plateMeshes && flow.parsed.plateMeshes[flow.plateIdx || 0];
      const mesh = pm ? pm.mesh : flow.parsed.mesh;
      const st = flow.parsed.settings || {};
      const lhBefore = parseFloat(st.layer_height) || 0.2;
      const infBefore = (parseFloat(st.sparse_infill_density) || 15) / 100;
      const lhChange = flow.changes.find(c => c.setting === 'Layer height');
      const infChange = flow.changes.find(c => c.setting === 'Sparse infill density');
      const lhAfter = lhChange ? parseFloat(lhChange.to) : lhBefore;
      const infAfter = infChange ? parseFloat(infChange.to) / 100 : infBefore;
      const geo = flow.parsed.geo || {};
      const before = STBSlicer.slice(mesh, { layerHeight: lhBefore, infill: infBefore, walls: 2, speed: 60 });
      const after = STBSlicer.slice(mesh, { layerHeight: lhAfter, infill: infAfter, walls: 2, speed: flow.answers.speed === 'fast' ? 80 : 60,
        support: !!flow.answers.supports, overhangArea: geo.overhangArea || 0, overhangMaxZ: geo.overhangMaxZ || 0 });
      const fmt = r => r ? r.layers + ' layers · ' + Math.floor(r.minutes/60) + 'h ' + (r.minutes%60) + 'm · ' + r.grams + 'g' : '—';
      out.innerHTML = '<div class="card" style="margin-top:8px"><span class="tag">SLICED</span><div class="small" style="margin-top:7px">Before: ' + fmt(before) + '<br>After preset: ' + fmt(after) + '</div></div>';
    };
    document.getElementById('doneBtn').onclick = () => { flow = null; screen = 'home'; render(); };
  }

  function saveSetup() {
    if (flow.savedId) return flow.savedId;
    const setup = {
      id: uid(), title: suggestedPresetName(), printType: flow.answers.printType || '',
      date: new Date().toISOString().slice(0, 10),
      fileName: flow.parsed ? flow.parsed.fileName : '',
      filamentSummary: flow.filamentSummary, answers: { ...flow.answers },
      changes: flow.changes.map(c => ({ ...c })), alreadyRight: [...flow.alreadyRight],
      warnings: [], slotMap: flow.slotMap ? [...flow.slotMap] : [], outcome: null, failureReason: '', failureNote: '', presetId: null,
      presetName: suggestedPresetName()
    };
    state.history.unshift(setup);
    flow.savedId = setup.id;
    save();
    toast('Setup saved to History');
    return setup.id;
  }

  // ---------- Live camera ----------
  function cameraPlugin() {
    return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.PrinterCamera;
  }
  function stopCamera() {
    const cam = cameraPlugin();
    if (cam) cam.stop().catch(() => {});
  }
  function renderLive() {
    const st = state.settings;
    shell(`
      <h2>Live</h2>
      <div id="camBox" style="width:100%;aspect-ratio:16/9;background:#000;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#9fb3b0" class="small">Connecting to camera…</div>
      <p class="sub" id="camHint" style="margin-top:12px;display:none">Needs <b>LAN mode liveview</b> ON: printer screen → Settings → LAN Only. Same Wi-Fi as the printer.</p>
      <div id="camTemps" style="min-height:96px"></div>
      <div id="camProgress"></div>
      <div id="camAms"></div>
      <div id="camStatus" class="card muted small" style="display:none"></div>
      <button class="btn" id="camRetry" style="display:none">Reconnect camera</button>
    `);
    const start = () => {
      const cam = cameraPlugin();
      const box = document.getElementById('camBox');
      if (!cam) { box.textContent = 'Camera needs the installed app.'; return; }
      if (!st.printerIp || !st.printerAccessCode) {
        box.textContent = 'Add printer IP + LAN code in Settings → Printer connection.';
        return;
      }
      if (cam.addListener) cam.addListener('cameraError', e => {
        const el = document.getElementById('camStatus');
        if (el) if (e.message === 'Live') { const h = document.getElementById('camHint'); if (h) h.style.display = 'none'; }
        const retry = document.getElementById('camRetry');
        if (e.message === 'Live') { el.style.display = 'none'; if (retry) retry.style.display = 'none'; }
        else { el.style.display = ''; if (retry) retry.style.display = ''; const h = document.getElementById('camHint'); if (h) h.style.display = '';
          el.innerHTML = '<b>Camera error:</b> ' + esc(e.message || 'unknown'); }
      });
      const r = box.getBoundingClientRect();
      cam.start({
        url: st.go2rtcIp ? `http://${st.go2rtcIp.trim()}:1984/api/stream.m3u8?src=printer` : `rtsps://bblp:${st.printerAccessCode.trim()}@${st.printerIp.trim()}:322/streaming/live/1`,
        x: Math.round(r.left), y: Math.round(r.top),
        width: Math.round(r.width), height: Math.round(r.height)
      }).catch(e => { box.textContent = 'Camera failed: ' + e.message; });
    };
    document.getElementById('camRetry').onclick = () => { stopCamera(); setTimeout(start, 300); };
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && screen === 'live') { stopCamera(); setTimeout(start, 300); }
    });
    setTimeout(start, 60);
    const colorName = hex => {
      const f = (state.filaments || []).find(x => x.colour && hex &&
        x.colour.toLowerCase() === hex.toLowerCase());
      return f ? f.colorName || '' : '';
    };
    const brandName = sl => {
      const f = (state.filaments || []).find(x =>
        (x.material || '').toUpperCase() === (sl.type || '').toUpperCase() &&
        x.colour && sl.colour && x.colour.toLowerCase() === sl.colour.toLowerCase());
      return f ? f.name : sl.type;
    };
    const poll = () => {
      if (screen !== 'live') return;
      STBPrinter.readSlots({ ...st, timeoutMs: 6000 }).then(res => {
        if (screen !== 'live') return;
        const el = document.getElementById('camStatus');
        if (!res.ok) { if (el) { el.style.display=''; el.textContent = 'Printer status unavailable: ' + (res.reason || ''); } return; }
        const t = res.temps || {};
        const tempsEl = document.getElementById('camTemps');
        const pr0 = res.progress || {};
        if (tempsEl && t.nozzle != null) tempsEl.innerHTML = `
          <div class="statTiles">
            <div class="statTile"><div class="n">${Math.round(t.nozzle)}°</div><div class="l">NOZZLE</div><div class="muted small">target ${Math.round(t.nozzleTarget || 0)}°</div></div>
            <div class="statTile"><div class="n">${Math.round(t.bed || 0)}°</div><div class="l">BED</div><div class="muted small">target ${Math.round(t.bedTarget || 0)}°</div></div>
            <div class="statTile"><div class="n">${pr0.percent ?? '—'}%</div><div class="l">DONE</div><div class="muted small">layer ${pr0.layer ?? '—'}/${pr0.totalLayers ?? '—'}</div></div>
          </div>`;
        // Slots in use: printer's active tray only (tray_now; 254/255 = external/none)
        let inUse = [];
        if (res.trayNow !== '' && res.trayNow !== '255') {
          if (res.trayNow === '254') {
            const ext = res.slots.find(x => x.external && !x.empty);
            if (ext) inUse = [ext];
          } else {
            const idx = parseInt(res.trayNow, 10);
            const active = !isNaN(idx) ? res.slots.filter(x => !x.empty)[idx] || res.slots[idx] : null;
            if (active) inUse = [active];
          }
        }
        const pr = res.progress || {};
        const progEl = document.getElementById('camProgress');
        if (progEl && (pr.layer != null || pr.percent != null)) {
          const rem = pr.remainingMin != null
            ? (pr.remainingMin >= 60 ? Math.floor(pr.remainingMin/60) + 'h ' + (pr.remainingMin%60) + 'm' : pr.remainingMin + 'm')
            : '—';
          const STAGES = {0:'Idle',1:'Auto bed leveling',2:'Heating heatbed',3:'Sweeping XY mech mode',
            4:'Changing filament',5:'M400 pause',6:'Paused (filament runout)',7:'Heating nozzle',
            8:'Calibrating extrusion',9:'Scanning bed surface',10:'Inspecting first layer',
            11:'Identifying build plate',12:'Calibrating Micro Lidar',13:'Homing toolhead',
            14:'Cleaning nozzle tip',15:'Checking extruder temperature',16:'Paused (user)',
            17:'Paused (front cover fell off)',18:'Calibrating Micro Lidar',19:'Calibrating extrusion flow',
            20:'Paused (nozzle temperature malfunction)',21:'Paused (heatbed temperature malfunction)'};
          const stageTxt = pr.state === 'RUNNING' && (pr.stage == null || pr.stage === -1 || pr.stage === 255 || pr.stage === 0)
            ? 'Printing' : (STAGES[pr.stage] || (pr.state ? pr.state.charAt(0) + pr.state.slice(1).toLowerCase() : '—'));
          progEl.innerHTML = `<div class="progress" style="margin-top:14px"><i style="width:${Math.max(0,Math.min(100,pr.percent||0))}%"></i></div>
            <div style="display:flex;justify-content:space-between;color:var(--muted);font-size:12px;margin-top:6px"><span>${esc(stageTxt)} · Layer ${pr.layer ?? '—'}/${pr.totalLayers ?? '—'}</span><span>${rem} left</span></div>`;
        }
        const amsEl = document.getElementById('camAms');
        if (amsEl) amsEl.innerHTML = inUse.length ? inUse.map(sl =>
          `<div class="trayPill"><span class="swatch" style="background:${esc(sl.colour || '#888')}"></span> <b>${esc(sl.label)}</b> · ${esc(brandName(sl))} — printing now</div>`).join('') : '';
        
      }).finally(() => { if (screen === 'live') setTimeout(poll, 2000); });
    };
    poll();
  }

  function exportProcessPreset(name, changes, printerModel) {
    const keyFor = { 'Layer height':'layer_height','Ironing':'ironing_type','Sparse infill density':'sparse_infill_density','Sparse infill pattern':'sparse_infill_pattern','Top shell layers':'top_shell_layers','Bottom shell layers':'bottom_shell_layers','Outer wall speed':'outer_wall_speed','Initial layer speed':'initial_layer_speed','Enable support':'enable_support','Support type':'support_type','Support style':'support_style','Tree branch diameter':'tree_support_branch_diameter','Tree tip diameter':'tree_support_tip_diameter','Tree branch distance':'tree_support_branch_distance','Top Z distance':'support_top_z_distance','Bottom Z distance':'support_bottom_z_distance','Top interface layers':'support_interface_top_layers','Support/object XY distance':'support_object_xy_distance','Brim type':'brim_type','Wall loops':'wall_loops','Seam position':'seam_position','Elephant foot compensation':'elefant_foot_compensation' };
    const short = printerModel.replace('Bambu Lab ','');
    const out = { type:'process', name, from:'User', inherits:'0.20mm Standard @BBL ' + short,
      print_settings_id:name, compatible_printers:[printerModel + ' 0.4 nozzle'], version:'2.9.0.93' };
    for (const c of changes || []) {
      const k = keyFor[c.setting]; if (!k) continue;
      let v = String(c.to);
      if (c.setting === 'Ironing') v = /top/i.test(v) ? 'top' : 'no ironing';
      else if (c.setting === 'Support type') v = /tree/i.test(v) ? 'tree(auto)' : v;
      else if (c.setting === 'Brim type') v = /outer/i.test(v) ? 'outer_only' : /no/i.test(v) ? 'no_brim' : 'auto_brim';
      else { const m = v.match(/-?\d+(\.\d+)?/); if (m) v = m[0] + (/%/.test(v) ? '%' : ''); }
      out[k] = v;
    }
    if ((changes || []).some(c => c.tab === 'Support' && c.setting !== 'Enable support'))
      out.enable_support = '1';
    downloadBlob(new Blob([JSON.stringify(out, null, 4)], { type:'application/json' }), cleanName(name) + '.json');
    toast('Preset exported — Studio: File > Import > Import Configs');
  }
  // ---------- Learning database (on-phone) ----------
  function recordLearning(setup, outcome) {
    const rec = { date: new Date().toISOString().slice(0,10), outcome,
      filament: setup.filamentSummary || '', presetName: setup.presetName || setup.title || '',
      failureReason: setup.failureReason || '',
      conditions: (setup.changes || []).length,
      changes: (setup.changes || []).map(c => ({ tab: c.tab, setting: c.setting, to: c.to })) };
    const key = rec.presetName + '|' + outcome + '|' + rec.failureReason;
    state.learning = state.learning.filter(r => (r.presetName + '|' + r.outcome + '|' + r.failureReason) !== key);
    state.learning.push(rec);
  }
  function learningAdvice(filamentName) {
    const out = [];
    const rel = state.learning.filter(r => !filamentName ||
      (r.filament && filamentName && r.filament.toLowerCase().includes(filamentName.split(' ')[0].toLowerCase())));
    const fails = rel.filter(r => r.outcome === 'failed' && r.failureReason);
    const wins = rel.filter(r => r.outcome === 'success');
    for (const f of fails.filter(r => (r.conditions || 0) <= 6)) {
      const fix = (FAILURE_FIXES[f.failureReason] || [])[0];
      if (fix) out.push(['LEARNED — PREVENT ' + f.failureReason.toUpperCase(),
        'This failed before with ' + (f.filament || 'this filament') + '. Prevention: ' + fix.label + '.']);
    }
    if (wins.length) out.push(['LEARNED — PROVEN',
      wins.length + ' successful print(s) with this filament. Proven settings are reused in recommendations.']);
    return out;
  }
  // ---------- History / setup detail ----------
  function renderHistory() {
    shell(`<h2>History</h2><p class="sub">Saved setups. Mark outcomes so reprints learn from them.</p>
      ${state.history.length ? state.history.map(setupCard).join('') : '<div class="card muted">No saved setups yet.</div>'}`);
    bindSetupCards();
  }

  let editingSetup = false;
  function renderSetup() {
    const s = state.history.find(x => x.id === viewingSetupId);
    if (!s) { screen = 'history'; return render(); }
    shell(`
      <h2>${esc(s.title)}</h2>
      <p class="sub">${esc(s.date)} · ${esc(s.fileName || '')} · ${esc(s.filamentSummary || '')}${s.fileName ? ' · ' + esc(s.fileName) : ''}</p>
      <div>${outcomeTag(s)}</div>
      ${changesByTab(s.changes).map((g, gi) => `<div class="card"><span class="tag" data-collapse="${gi}" style="cursor:pointer">${esc((caps().bambu ? g.tab : (GENERIC_GROUPS[g.tab] || g.tab)).toUpperCase())} ▾</span>
        <div data-collapse-body="${gi}" style="display:${editingSetup ? 'block' : 'none'}">${g.items.map(c => `<div class="row"><span>${esc(c.setting)}</span><span class="v">${c.from ? `<span class="muted">${esc(c.from)} →</span> ` : ''}${editingSetup ? `<input data-edit-setting="${esc(c.setting)}" value="${esc(c.to)}" style="width:90px;text-align:right">` : esc(c.to)}</span></div>`).join('')}</div></div>`).join('')}
      <button class="btn ${editingSetup ? 'primary' : ''}" id="editSetup">${editingSetup ? 'Save edits' : 'Edit options'}</button>
      ${s.alreadyRight && s.alreadyRight.length ? `<div class="card"><b>Already right — no change needed</b><div class="muted small" style="margin-top:6px">${s.alreadyRight.map(esc).join(' · ')}</div></div>` : ''}
      <h2>How did it print?</h2>
      <div class="btnrow">
        <button class="btn" id="markSuccess">Successful</button>
        <button class="btn" id="markFailed">Failed</button>
      </div>
      <div id="failForm">${s.outcome === 'failed' ? failFormHtml(s) : ''}</div>
      <button class="btn" id="exportSetup">Export preset for Studio (.json)</button>
      <button class="btn" id="deleteSetup">Delete setup</button>
    `);
    document.getElementById('exportSetup').onclick = () => exportProcessPreset(s.presetName || s.title, s.changes, state.settings.printerModel);
    const setOutcome = outcome => {
      s.outcome = outcome;
      recordLearning(s, outcome);
      if (outcome === 'success' && !s.presetId && s.presetName) {
        let preset = state.presets.find(x => x.name === s.presetName);
        if (!preset) {
          preset = { id: uid(), name: s.presetName, kind: 'process',
            filament: s.filamentSummary || '', printer: state.settings.printerModel,
            date: new Date().toISOString().slice(0, 10), status: 'proven',
            flowRatio: '', kFactor: '', notes: '',
            changes: (s.changes || []).map(c => ({ ...c })), linkedSetups: [] };
          state.presets.unshift(preset);
        }
        preset.status = 'proven';
        if (!preset.linkedSetups.includes(s.id)) preset.linkedSetups.push(s.id);
        s.presetId = preset.id;
        toast('Preset added: ' + preset.name);
      }
      if (s.presetId) {
        const preset = state.presets.find(p => p.id === s.presetId);
        if (preset) preset.status = outcome === 'success' ? 'proven' : 'failed';
      }
      if (outcome === 'success') {
        state.history = state.history.filter(x => x.id !== s.id);
        save(); screen = 'presets'; render(); return;
      }
      save(); render();
    };
    document.getElementById('editSetup').onclick = () => {
      if (editingSetup) {
        document.querySelectorAll('[data-edit-setting]').forEach(inp => {
          const c = s.changes.find(x => x.setting === inp.dataset.editSetting);
          if (c) c.to = inp.value.trim();
        });
        const preset = state.presets.find(x => x.id === s.presetId || x.name === s.presetName);
        if (preset) preset.changes = s.changes.map(c => ({ ...c }));
        save(); toast('Options updated');
      }
      editingSetup = !editingSetup; render();
    };
    document.getElementById('markSuccess').onclick = () => setOutcome('success');
    document.getElementById('markFailed').onclick = () => {
      s.outcome = 'failed'; save();
      document.getElementById('failForm').innerHTML = failFormHtml(s);
      bindFailForm(s);
    };
    if (s.outcome === 'failed') bindFailForm(s);

    document.getElementById('deleteSetup').onclick = () => {
      state.history = state.history.filter(x => x.id !== s.id);
      save(); screen = 'history'; render();
    };
  }

  function failFormHtml(s) {
    const checked = s.failureReasons || (s.failureReason ? [s.failureReason] : []);
    return `<div class="card"><label class="f">What happened? (check all that apply)</label>
      ${Object.keys(FAILURE_FIXES).map(r => `<label style="display:flex;gap:10px;align-items:center;padding:7px 0"><input type="checkbox" class="failCheck" value="${esc(r)}" ${checked.includes(r) ? 'checked' : ''} style="width:20px;height:20px"><span>${esc(r)}</span></label>`).join('')}
      <div id="confirmArea"></div>
      <label class="f">Notes</label>
      <textarea id="failNote" placeholder="What you saw">${esc(s.failureNote || '')}</textarea>
      <button class="btn primary" id="saveFail">Save failure info</button>
      ${s.outsidePending ? `<div class="card" style="margin-top:10px"><b>Do this, then reprint:</b><div class="small" style="margin-top:6px">${esc(s.outsidePending.instruction)}</div>
        <button class="btn primary" id="outsideDone" style="margin-top:10px">I did this and it still failed — next step</button></div>`
      : `<button class="btn primary" id="redoWalk">Redo walkthrough with fix</button>`}</div>`;
  }
  function bindFailForm(s) {
    const b = document.getElementById('saveFail');
    if (!b) return;
    const readChecks = () => [...document.querySelectorAll('.failCheck:checked')].map(x => x.value);
    b.onclick = () => {
      s.failureReasons = readChecks(); s.failureReason = s.failureReasons[0] || '';
      s.failureNote = document.getElementById('failNote').value.trim();
      if (s.presetId) {
        const preset = state.presets.find(p => p.id === s.presetId);
        if (preset) preset.status = 'failed';
      }
      recordLearning(s, 'failed'); save(); toast('Failure recorded'); render();
    };
    const od = document.getElementById('outsideDone');
    if (od) od.onclick = () => {
      const round = (s.outsidePending.round || 0) + 1;
      s.outsidePending = null; save();
      startRedo(s, round);
    };
    const redo = document.getElementById('redoWalk');
    if (redo) redo.onclick = () => {
      const prev = s.failureReasons || (s.failureReason ? [s.failureReason] : []);
      const now = readChecks();
      s.failureNote = document.getElementById('failNote').value.trim();
      const unchecked = prev.filter(r => !now.includes(r));
      if (unchecked.length && !s.confirmDone) {
        const area = document.getElementById('confirmArea');
        area.innerHTML = unchecked.map(r => `<div class="card" style="margin-top:10px"><b>${esc(r)}</b> — now successful?
          <div class="btnrow" style="margin-top:8px"><button class="btn" data-confirm-ok="${esc(r)}">Successful</button>
          <button class="btn" data-confirm-bad="${esc(r)}">Still unsuccessful</button></div></div>`).join('');
        let remaining = unchecked.length;
        const finish = () => { if (--remaining <= 0) { s.confirmDone = true; s.failureReasons = now; s.failureReason = now[0] || ''; save(); startRedo(s, 0); } };
        area.querySelectorAll('[data-confirm-ok]').forEach(btn => btn.onclick = () => {
          recordLearning({ ...s, failureReason: btn.dataset.confirmOk }, 'success');
          btn.closest('.card').innerHTML = '<b>' + esc(btn.dataset.confirmOk) + '</b> — marked successful, settings locked proven.';
          save(); finish();
        });
        area.querySelectorAll('[data-confirm-bad]').forEach(btn => btn.onclick = () => {
          if (!now.includes(btn.dataset.confirmBad)) now.push(btn.dataset.confirmBad);
          btn.closest('.card').innerHTML = '<b>' + esc(btn.dataset.confirmBad) + '</b> — re-added to walkthrough.';
          finish();
        });
        return;
      }
      s.confirmDone = false;
      s.failureReasons = now; s.failureReason = now[0] || '';
      save(); startRedo(s, 0);
    };
  }
  function startRedo(s, round) {
      const base = (s.presetName || s.title).replace(/-update\d+$/, '');
      const n = state.history.filter(x => (x.presetName || x.title).replace(/-update\d+$/, '') === base).length;
      flow = { parsed: null, step: 'questions', qi: 0, plan: null, answers: { past: 'adjust' },
        warnings: [], slots: null, slotsError: null, changes: [], alreadyRight: [],
        converted: null, projectFilaments: s.projectFilaments || [], pastSetup: s, pastChecked: true,
        savedId: null, geoFlags: [], updateName: base + '-update' + n, redoFrom: s };
      const reasons = (s.failureReasons && s.failureReasons.length) ? s.failureReasons : [s.failureReason].filter(Boolean);
      flow.fixRound = round;
      flow.plan = reasons.map((r, ri) => ({ id: 'failureFix' + ri, type: 'choice', reason: r,
        q: 'Fix for: ' + r + (round ? ' (step ' + (round + 1) + ')' : ''),
        options: (FAILURE_FIXES[r] || []).slice(round).map((o, i) => ({ v: String(round + i), label: o.label, rec: i === 0 })) }))
        .filter(q => q.options.length);
      screen = 'flow'; render();
  }

  // ---------- Presets ----------
  function statusTag(st) {
    return st === 'proven' ? '<span class="tag good">PROVEN</span>'
      : st === 'failed' ? '<span class="tag bad">FAILED</span>'
      : '<span class="tag warn">ONGOING</span>';
  }
  let editingPresets = null;
  const expandedPresets = new Set();
  function renderPresets() {
    const processPresets = state.presets.filter(p => p.kind === 'process');
    shell(`
      <h2>Process presets</h2>
      <div class="card">
        ${processPresets.length ? processPresets.map(p => `
        <div style="padding:12px 0;border-top:1px solid var(--border)">
          <div class="flexbetween" data-toggle-preset="${p.id}" style="cursor:pointer"><div style="font-weight:800">${esc(p.name)}</div></div>
          ${expandedPresets.has(p.id) ? `
          <div class="flexbetween" style="margin-top:8px"><div></div>${statusTag(p.status)}</div>
          <div class="muted small" style="margin-top:5px">${esc(p.filament || '')} · ${esc(p.printer || '')} · ${esc(p.date || '')}</div>
          ${(p.changes || []).map(c => `<div class="row"><span>${esc(c.setting)}</span><span class="v">${esc(c.to)}</span></div>`).join('')}
          <div class="btnrow" style="margin-top:10px">
            <button class="btn" data-export-one="${p.id}">Export</button>
            <button class="btn" data-edit-preset="${p.id}">${editingPresets === p.id ? 'Done' : 'Edit'}</button>
            ${editingPresets === p.id ? `<button class="btn" data-delete-preset="${p.id}">Delete</button>` : ''}
          </div>` : ''}
        </div>`).join('') : '<div class="muted small">None yet. Mark a saved setup Successful to add its preset here.</div>'}
      </div>

    `);
    $app.querySelectorAll('[data-toggle-preset]').forEach(el => el.onclick = () => {
      const id = el.dataset.togglePreset;
      expandedPresets.has(id) ? expandedPresets.delete(id) : expandedPresets.add(id);
      render();
    });
    $app.querySelectorAll('[data-edit-preset]').forEach(b => b.onclick = () => {
      editingPresets = editingPresets === b.dataset.editPreset ? null : b.dataset.editPreset; render();
    });
    $app.querySelectorAll('[data-delete-preset]').forEach(b => b.onclick = () => {
      state.presets = state.presets.filter(x => x.id !== b.dataset.deletePreset);
      save(); render();
    });
    $app.querySelectorAll('[data-export-one]').forEach(b => b.onclick = () => {
      const p = state.presets.find(x => x.id === b.dataset.exportOne);
      if (!p) return;
      const keyFor = {
        'Layer height': 'layer_height', 'Ironing': 'ironing_type',
        'Sparse infill density': 'sparse_infill_density',
        'Sparse infill pattern': 'sparse_infill_pattern',
        'Top shell layers': 'top_shell_layers',
        'Bottom shell layers': 'bottom_shell_layers',
        'Outer wall speed': 'outer_wall_speed',
        'Initial layer speed': 'initial_layer_speed',
        'Enable support': 'enable_support', 'Support type': 'support_type',
        'Tree branch diameter': 'tree_support_branch_diameter', 'Support style': 'support_style', 'Tree tip diameter': 'tree_support_tip_diameter', 'Tree branch distance': 'tree_support_branch_distance', 'Top Z distance': 'support_top_z_distance', 'Bottom Z distance': 'support_bottom_z_distance', 'Top interface layers': 'support_interface_top_layers', 'Support/object XY distance': 'support_object_xy_distance',
        'Brim type': 'brim_type'
      };
      const out = { type: 'process', name: p.name, from: 'User', print_settings_id: p.name,
        compatible_printers: [p.printer],
        _spoolTheBeans: { filament: p.filament, status: p.status, date: p.date, notes: p.notes, changes: p.changes } };
      for (const c of p.changes || []) {
        const k = keyFor[c.setting];
        if (k) out[k] = String(c.to).replace(/\s*(mm\/s|mm)\s*$/, '');
      }
      downloadBlob(new Blob([JSON.stringify(out, null, 4)], { type: 'application/json' }),
        (p.name || 'preset').replace(/[^\w\- ]+/g, '') + '.json');
    });
  }

  function renderPresetEdit() {
    const p = state.presets.find(x => x.id === editingPresetId);
    if (!p) { screen = 'presets'; return render(); }
    shell(`
      <h2>Preset</h2>
      <div>${statusTag(p.status)}</div>
      <label class="f">Name</label><input type="text" id="pName" value="${esc(p.name)}">
      <label class="f">Kind</label>
      <select id="pKind"><option value="filament" ${p.kind === 'filament' ? 'selected' : ''}>Filament</option><option value="process" ${p.kind === 'process' ? 'selected' : ''}>Process</option></select>
      <label class="f">Filament</label><input type="text" id="pFilament" value="${esc(p.filament)}">
      <label class="f">Printer</label><input type="text" id="pPrinter" value="${esc(p.printer)}">
      <label class="f">Status</label>
      <select id="pStatus">${['ongoing', 'proven', 'failed'].map(s => `<option ${p.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
      <label class="f">Flow ratio</label><input type="text" id="pFlow" value="${esc(p.flowRatio)}">
      <label class="f">K factor</label><input type="text" id="pK" value="${esc(p.kFactor)}">
      <label class="f">Notes</label><textarea id="pNotes">${esc(p.notes)}</textarea>
      ${p.changes && p.changes.length ? `<h2>Changes</h2>` + changesByTab(p.changes).map(g => `
        <div class="card" id="tab-${esc(g.tab)}"><span class="tag">${esc((caps().bambu ? g.tab : (GENERIC_GROUPS[g.tab] || g.tab)).toUpperCase())}</span>
        ${g.items.map(c => `<div class="row"><span>${esc(c.setting)}</span><span class="v">${c.from ? `<span class="muted">${esc(c.from)} →</span> ` : ''}${esc(c.to)}</span></div>`).join('')}</div>`).join('') : ''}
      ${p.linkedSetups && p.linkedSetups.length ? `<p class="muted small" style="margin-top:12px">Linked setups: ${p.linkedSetups.map(id => { const s = state.history.find(x => x.id === id); return s ? esc(s.title) + (s.outcome ? ' (' + s.outcome + ')' : '') : 'deleted'; }).join(', ')}</p>` : ''}
      <button class="btn primary" id="savePreset">Save</button>
      <button class="btn" id="exportPreset">Export preset file (.json)</button>
      <button class="btn" id="deletePreset">Delete preset</button>
      <button class="btn" id="backPresets">Back</button>
    `);
    const collect = () => {
      p.name = document.getElementById('pName').value.trim();
      p.kind = document.getElementById('pKind').value;
      p.filament = document.getElementById('pFilament').value.trim();
      p.printer = document.getElementById('pPrinter').value.trim();
      p.status = document.getElementById('pStatus').value;
      p.flowRatio = document.getElementById('pFlow').value.trim();
      p.kFactor = document.getElementById('pK').value.trim();
      p.notes = document.getElementById('pNotes').value.trim();
    };
    document.getElementById('savePreset').onclick = () => { collect(); save(); toast('Preset saved'); screen = presetReturn; render(); };
    document.getElementById('exportPreset').onclick = () => {
      collect(); save();
      // Bambu Studio-style filament preset JSON (importable via Studio's
      // import configs), plus app fields under _spoolTheBeans.
      const out = {
        type: p.kind === 'process' ? 'process' : 'filament',
        name: p.name, from: 'User',
        filament_settings_id: [p.name],
        filament_flow_ratio: p.flowRatio ? [p.flowRatio] : undefined,
        pressure_advance: p.kFactor ? [p.kFactor] : undefined,
        compatible_printers: [p.printer],
        _spoolTheBeans: { filament: p.filament, status: p.status, date: p.date, notes: p.notes, changes: p.changes }
      };
      downloadBlob(new Blob([JSON.stringify(out, null, 4)], { type: 'application/json' }),
        (p.name || 'preset').replace(/[^\w\- ]+/g, '') + '.json');
    };
    document.getElementById('deletePreset').onclick = () => {
      state.presets = state.presets.filter(x => x.id !== p.id);
      save(); screen = presetReturn; render();
    };
    document.getElementById('backPresets').onclick = () => { screen = presetReturn; render(); };
  }

  async function importPresetFile(file) {
    try {
      const data = JSON.parse(await file.text());
      const stb = data._spoolTheBeans || {};
      const p = {
        id: uid(), name: data.name || file.name.replace(/\.json$/i, ''),
        kind: data.type === 'process' ? 'process' : 'filament',
        filament: stb.filament || '', printer: (data.compatible_printers || [state.settings.printerModel])[0],
        date: stb.date || new Date().toISOString().slice(0, 10),
        status: stb.status || 'ongoing',
        flowRatio: (data.filament_flow_ratio || [''])[0] || '',
        kFactor: (data.pressure_advance || [''])[0] || '',
        notes: stb.notes || '', changes: stb.changes || [], linkedSetups: []
      };
      state.presets.unshift(p); save();
      toast('Preset imported: ' + p.name);
      screen = 'presets'; render();
    } catch (e) { toast('Could not import preset: ' + e.message); }
  }

  function colorFromName(name) {
    const n = String(name || '').toLowerCase();
    const map = [
      ['vivid yellow', '#f5c518'], ['yellow', '#f5c518'], ['gold', '#d4af37'],
      ['sunny orange', '#f98c36'], ['orange', '#f98c36'], ['brick red', '#a83a32'],
      ['red', '#d63a2f'], ['lavender', '#b497d6'], ['purple', '#7d4fa6'],
      ['klein blue', '#1f4fa8'], ['midnight', '#1b2a4a'], ['blue', '#2f6fd6'],
      ['olive', '#6b7c3a'], ['forest green', '#2e6b3e'], ['green', '#3a9e4f'],
      ['ashen concrete', '#9aa0a6'], ['shadow storm', '#3c4148'], ['grey', '#8a929c'],
      ['gray', '#8a929c'], ['bone white', '#e8e0d0'], ['white', '#f2f2f2'],
      ['black', '#161616'], ['skin tone', '#d9a37e'], ['cherry wood', '#7a3b2e'],
      ['maple', '#c8a165'], ['teak', '#a97c50'], ['oak', '#b08954'],
      ['rosewood', '#6e3b2a'], ['birch', '#d8c49a'], ['wood', '#8a5a33'],
      ['brown', '#8a5a33'], ['silver', '#c0c8d0'], ['clear', '#b8c4ce'],
      ['pink', '#e88bb0'], ['teal', '#14b8a6']
    ];
    for (const [k, v] of map) if (n.includes(k)) return v;
    return null;
  }

  function linkedPresetFor(filName) {
    const f = state.filaments.find(x => x.name === filName && x.presetLink)
      || state.filaments.find(x => x.name === filName);
    if (f && f.presetLink) return state.presets.find(x => x.name === f.presetLink) || null;
    // Auto-link brand+type by name match
    const norm = n => (n||'').toLowerCase().replace(/\s*@.*$/,'').replace(/\s*-\s*calibrated.*$/i,'').replace(/\s+\d+(\.\d+)?\s*$/,'').trim();
    const base = norm(filName);
    return state.presets.find(x => x.kind === 'filament' && /calibrated/i.test(x.name) && norm(x.name) === base) || null;
  }
  function renderFilamentEdit() {
    const f = state.filaments.find(x => x.id === editingFilamentId);
    if (!f) { screen = 'filamentTypes'; return render(); }
    shell(`
      <h2>Filament type</h2>
      <label class="f">Name</label><input type="text" id="fName" value="${esc(f.name)}">
      <label class="f">Material</label><input type="text" id="fMaterial" value="${esc(f.material)}">
      <label class="f">Color name</label><input type="text" id="fColorName" value="${esc(f.colorName || '')}">
      <label class="f">Color</label><input type="color" id="fColor" value="${esc(f.color || '#3a4652')}" style="width:100%;height:52px;background:none;border:1px solid var(--border);border-radius:14px;padding:6px">
      <label class="f">Linked preset</label>
      <select id="fPresetLink"><option value="">None</option>
      ${state.presets.filter(x=>x.kind==='filament').map(x=>`<option value="${esc(x.name)}" ${(f.presetLink|| (linkedPresetFor(f.name)||{}).name)===x.name?'selected':''}>${esc(x.name)}</option>`).join('')}
      </select>
      <button class="btn primary" id="saveFilament">Save</button>
      <button class="btn" id="deleteFilament">Delete</button>
      <button class="btn" id="backPresets">Back</button>
    `);
    const autoColor = () => {
      const c = colorFromName(document.getElementById('fColorName').value)
        || colorFromName(document.getElementById('fName').value);
      if (c) document.getElementById('fColor').value = c;
    };
    document.getElementById('fColorName').addEventListener('input', autoColor);
    document.getElementById('fName').addEventListener('input', autoColor);
    document.getElementById('saveFilament').onclick = () => {
      f.name = document.getElementById('fName').value.trim();
      f.material = document.getElementById('fMaterial').value.trim();
      f.color = document.getElementById('fColor').value;
      f.colorName = document.getElementById('fColorName').value.trim();
      f.presetLink = document.getElementById('fPresetLink').value || null;
      save(); screen = 'filamentTypes'; render();
    };
    document.getElementById('deleteFilament').onclick = () => {
      state.filaments = state.filaments.filter(x => x.id !== f.id);
      save(); screen = 'filamentTypes'; render();
    };
    document.getElementById('backPresets').onclick = () => { screen = 'filamentTypes'; render(); };
  }


  // ---------- Printer picker ----------
  function pickPrinter(entry) {
    const s = state.settings;
    s.printerPicked = true;
    s.printerId = entry.id;
    s.printerModel = entry.model;
    s.printerLabel = entry.label || entry.model;
    s.printerFeatures = { bambu: !!entry.bambu, ams: !!entry.ams, dual: !!entry.dual };
    if (entry.volume) s.buildVolume = { x: entry.volume[0], y: entry.volume[1], z: entry.volume[2] };
    if (entry.bambu) {
      if (!s.plate) { s.plate = 'Textured PEI'; s.plateConfig = 'Textured PEI Plate'; }
      if (!s.nozzleType) s.nozzleType = 'Standard';
    } else {
      s.plate = ''; s.plateConfig = ''; s.nozzleType = '';
      s.printerIp = ''; s.printerSerial = ''; s.printerAccessCode = '';
    }
    save();
    screen = pickerReturn;
    pickerReturn = 'home';
    render();
  }

  function renderPrinterPicker() {
    const q = pickerQuery.trim().toLowerCase();
    const list = STBPrinters.PRINTERS.filter(x => !q || x.model.toLowerCase().includes(q));
    const brands = [...new Set(list.map(x => x.brand))];
    const firstRun = !state.settings.printerPicked;
    $app.innerHTML = `
      <header class="top"><div class="logo">Spool the Beans<span>!</span></div></header>
      <h1>${firstRun ? 'Pick your printer' : 'Change printer'}</h1>
      <p class="sub">${firstRun ? 'First time here — choose your 3D printer. Everything else adapts to it only where it matters.' : 'Pick a different printer. Your history and presets stay.'}</p>
      <input type="text" id="pickerSearch" placeholder="Search printers…" value="${esc(pickerQuery)}" style="margin-top:14px">
      ${brands.map(brand => `<h2>${esc(brand)}</h2>` + list.filter(x => x.brand === brand).map(x => `
        <button class="opt" data-printer="${x.id}">${esc(x.model)}
          <small>${x.volume ? x.volume.join(' × ') + ' mm' : ''}${x.dual ? ' · dual nozzle' : ''}${x.ams ? ' · AMS' : ''}${state.settings.printerId === x.id ? ' · current' : ''}</small>
        </button>`).join('')).join('')}
      ${list.length ? '' : '<div class="card muted">No printers match that search.</div>'}
      <h2>Other / custom</h2>
      <div class="card">
        <label class="f">Printer name</label><input type="text" id="customName" placeholder="e.g. My custom CoreXY">
        <label class="f">Build volume X × Y × Z (mm)</label>
        <div style="display:flex;gap:8px">
          <input type="number" id="customX" value="220"><input type="number" id="customY" value="220"><input type="number" id="customZ" value="250">
        </div>
        <label class="f"><input type="checkbox" id="customDual" style="width:auto"> Dual nozzle</label>
        <button class="btn primary" id="customPick">Use this printer</button>
      </div>
      ${firstRun ? '' : '<button class="btn" id="pickerCancel">Cancel</button>'}
    `;
    const search = document.getElementById('pickerSearch');
    search.oninput = () => {
      pickerQuery = search.value;
      const pos = search.selectionStart;
      renderPrinterPicker();
      const again = document.getElementById('pickerSearch');
      again.focus(); again.setSelectionRange(pos, pos);
    };
    $app.querySelectorAll('[data-printer]').forEach(b => b.onclick = () =>
      pickPrinter(STBPrinters.PRINTERS.find(x => x.id === b.dataset.printer)));
    document.getElementById('customPick').onclick = () => {
      const name = document.getElementById('customName').value.trim();
      if (!name) return toast('Give your printer a name');
      pickPrinter({
        id: 'custom', model: name, label: name,
        volume: [+document.getElementById('customX').value || 220,
                 +document.getElementById('customY').value || 220,
                 +document.getElementById('customZ').value || 250],
        bambu: false, ams: false, dual: document.getElementById('customDual').checked
      });
    };
    const cancel = document.getElementById('pickerCancel');
    if (cancel) cancel.onclick = () => { screen = pickerReturn; pickerReturn = 'home'; render(); };
    window.scrollTo(0, 0);
  }


  function renderPrinterEdit() {
    const s = state.settings;
    shell(`
      <h2>Printer preset</h2>
      <div class="card">
        <label class="f">Name</label><input type="text" id="sLabel" value="${esc(s.printerLabel)}">
        <label class="f">Model${caps().bambu ? ' (as in 3MF files)' : ''}</label><input type="text" id="sModel" value="${esc(s.printerModel)}">
        <button class="btn" id="changePrinter">Change printer</button>
        <label class="f">Nozzle size</label><input type="text" id="sNozzle" value="${esc(s.nozzle)}">
        <label class="f">Nozzle type</label><input type="text" id="sNozzleType" value="${esc(s.nozzleType)}">
        ${caps().bambu ? `<label class="f">Plate</label><input type="text" id="sPlate" value="${esc(s.plate)}">
        <label class="f">Plate name in Bambu Studio</label><input type="text" id="sPlateConfig" value="${esc(s.plateConfig)}">` : ''}
        <label class="f">Build volume X × Y × Z (mm)</label>
        <div style="display:flex;gap:8px">
          <input type="number" id="sBvX" value="${s.buildVolume.x}">
          <input type="number" id="sBvY" value="${s.buildVolume.y}">
          <input type="number" id="sBvZ" value="${s.buildVolume.z}">
        </div>
      </div>
      <button class="btn primary" id="savePrinter">Save printer preset</button>
      <button class="btn" id="backPresets2">Back</button>
    `);
    const collect = () => {
      s.printerLabel = document.getElementById('sLabel').value.trim();
      s.printerModel = document.getElementById('sModel').value.trim();
      s.nozzle = document.getElementById('sNozzle').value.trim();
      s.nozzleType = document.getElementById('sNozzleType').value.trim();
      const plateEl = document.getElementById('sPlate');
      if (plateEl) s.plate = plateEl.value.trim();
      const plateCfgEl = document.getElementById('sPlateConfig');
      if (plateCfgEl) s.plateConfig = plateCfgEl.value.trim();
      s.buildVolume = { x: +document.getElementById('sBvX').value || 256, y: +document.getElementById('sBvY').value || 256, z: +document.getElementById('sBvZ').value || 256 };
    };
    document.getElementById('savePrinter').onclick = () => { collect(); save(); toast('Printer preset saved'); screen = 'presets'; render(); };
    document.getElementById('changePrinter').onclick = () => {
      collect(); save(); pickerReturn = 'printerEdit'; pickerQuery = ''; screen = 'printerPicker'; render();
    };
    document.getElementById('backPresets2').onclick = () => { screen = 'settings'; render(); };
  }

  // ---------- Settings ----------
  function settingsButton(id, label) {
    return `<div class="card listitem" id="${id}" style="display:flex;justify-content:space-between;align-items:center">
      <div style="font-weight:700">${label}</div><div class="muted" style="font-size:20px">\u203a</div></div>`;
  }

  function renderSettings() {
    shell(`
      <h2>Settings</h2>
      <div class="card" data-no-collapse="1">
        <div id="readmeHead" style="display:flex;align-items:center;cursor:pointer"><span class="tag">README</span><span style="flex:1"></span><span id="readmeArrow"></span></div>
        <div id="readmeBody" style="display:none" class="small">
          <p><b>How It Works</b></p><p>The app learns from your successes and failures and only gets better the more you use it. Mark every print outcome in History.</p>
<div class="card" data-no-collapse="1" style="background:rgba(255,255,255,.04)"><div class="partHead" style="display:flex;cursor:pointer"><b>Part 1 — Print Preparation &amp; Optimization</b><span style="flex:1"></span><span class="partArrow"></span></div><div class="partBody" style="display:none">
<p><b>1. Upload Your Model</b><br>Upload a 3MF or STL file, preview your model, and select the plate you want to print.</p>
<p><b>2. Analyze Your Print</b><br>The app evaluates your model's printing requirements against your printer, nozzle, build plate, filament, and standard slicer presets.</p>
<p><b>3. Customize Your Print</b><br>Answer guided questions and receive model-specific recommendations for print speed, filament selection, nozzle size, and build plate type as needed.<br>• Import your calibrated filament profiles for more accurate recommendations.<br>• Assign one or more filament calibration profiles to their respective slots. The app considers all selected profiles when optimizing your print.</p>
<p><b>4. Get Optimized Settings</b><br>The app determines which settings should be adjusted to improve print quality and reliability.<br>• Shows only the settings that need changing, including original and recommended values.<br>• Groups changes by their corresponding tabs under Process in your slicer.<br>• Provides additional model-specific printing advice.<br>If a standard or previously saved preset is already the best option, the app recommends using it instead of creating a new one.</p>
<p><b>5. Save &amp; Print</b><br>Save your setup to History and download the updated 3MF with your settings already applied. Open it in your slicer, confirm the preset mapping, and slice.</p>
</div></div><div class="card" data-no-collapse="1" style="background:rgba(255,255,255,.04)"><div class="partHead" style="display:flex;cursor:pointer"><b>Part 2 — Print Results &amp; Continuous Learning</b><span style="flex:1"></span><span class="partArrow"></span></div><div class="partBody" style="display:none">
<p><b>6. Record Your Results</b><br>After printing, select your saved setup in History and record the outcome.<br>• Successful — Moves your setup to Presets, permanently saving it for future use.<br>• Failed — Record what went wrong and provide additional notes.<br>• Not Marked — The print outcome has not been recorded.</p>
<p><b>7. Learn From Every Print</b><br>The app uses your successes and failures to refine future recommendations, building a personalized library of proven presets.<br>Failed setups offer a redo walkthrough with fix choices. The app learns from your successes and failures and only gets better the more you use it — mark every outcome in History.</p>
<p><b>8. Monitor Your Printer</b><br>Use the Live tab to view your printer's camera, temperatures, print progress, and active filament slot in real time.</p></div></div>
          <p><b>Import your filament list</b><br>Settings \u2192 Filament types owned \u2192 Add .csv. Two columns: Brand and filament, Color name. One filament per row. This replaces your previous list.</p>
          <p><b>Import a filament preset</b><br>Settings \u2192 Filament presets \u2192 Import preset file (.json). Use the .json exported from Bambu Studio. Name it with \u201cCalibrated\u201d and the app recommends it automatically.</p>
          <p><b>Your updated 3MF</b><br>When you Save a setup to History, the updated 3MF downloads to your phone's Downloads folder, named preset-file.3mf (e.g. sunlu-pla+2.0-0.4-slow-toolbox.3mf).</p>
          <p><b>Add it to the slicer</b><br>Open Bambu Studio \u2192 File \u2192 Open Project (Ctrl+O) \u2192 pick the downloaded .3mf. Don't use Import \u2014 that loads geometry only and drops the settings. Confirm the plate and filament mapping, then slice.</p>
        </div>
      </div>
      ${settingsButton('goPrinter', 'Printer')}
      ${settingsButton('goFilamentTypes', 'Filament types owned')}
      ${settingsButton('goFilamentPresets', 'Filament presets')}
      ${caps().bambu && caps().ams ? settingsButton('goConnection', 'Printer connection') : ''}
      <h2>App</h2>
      <div class="card">
        <div class="row"><span class="k">App version</span><span class="v">${esc(appVersion)}</span></div>
        <button class="btn" id="checkUpdate">Check for update</button>
        <div id="updateResult"></div>
      </div>
      <div class="card listitem" id="changelogCard">
        <div class="row"><span class="k">Changelog</span><span class="v">${esc(CHANGELOG[0].version)}</span></div>
        <div id="changelogBody" style="display:none">
          ${CHANGELOG.slice(0, 3).map(c => `<div style="margin-top:12px"><b>${esc(c.version)}</b> <span class="muted small">${esc(c.date)}</span>
            ${c.notes.map(n => `<div class="small" style="margin-top:6px">${esc(n)}</div>`).join('')}</div>`).join('')}
        </div>
      </div>
    `);
    document.getElementById('goPrinter').onclick = () => { screen = 'printerEdit'; render(); };
    document.getElementById('goFilamentTypes').onclick = () => { screen = 'filamentTypes'; render(); };
    document.getElementById('goFilamentPresets').onclick = () => { screen = 'filamentPresets'; render(); };
    const gc = document.getElementById('goConnection');
    if (gc) gc.onclick = () => { screen = 'connection'; render(); };
    $app.querySelectorAll('.partHead').forEach(h => h.onclick = () => {
      const b = h.nextElementSibling, a = h.querySelector('.partArrow');
      const open = b.style.display !== 'none';
      b.style.display = open ? 'none' : 'block';
      a.textContent = '';
    });
    const rh = document.getElementById('readmeHead');
    if (rh) rh.onclick = () => {
      const b = document.getElementById('readmeBody');
      const open = b.style.display !== 'none';
      b.style.display = open ? 'none' : 'block';
      
    };
    document.getElementById('checkUpdate').onclick = () => checkForUpdate(true);
    document.getElementById('changelogCard').onclick = () => {
      const body = document.getElementById('changelogBody');
      const open = body.style.display === 'none';
      body.style.display = open ? 'block' : 'none';
      
    };
  }


  const FILAMENT_DEFAULT_COLORS = {
    'SUNLU PLA+ 2.0': ['#f5c518', 'Vivid Yellow'], 'SUNLU PLA+': ['#8a929c', 'Grey'],
    'Amolen Silk PLA': ['#3a7bd5', 'Blue / Green'], 'SUNLU Marble PLA': ['#9aa0a6', 'Ashen Concrete'],
    'SUNLU Wood PLA': ['#8a5a33', 'Wood'], 'ELEGOO Wood PLA': ['#a97c50', 'Teak'],
    'Polymaker PETG': ['#161616', 'Black'], 'Inland PETG': ['#3a4652', 'Grey'],
    'Kexcelled PETG': ['#eef2f4', 'Translucent White'], 'Creality Hyper PLA-CF': ['#161616', 'Black'],
    'HIRIWESYPA Matte PLA': ['#d9a37e', 'Skin Tone'], 'Generic PLA': ['#e8eef2', 'White'],
    'Generic PETG': ['#b8c4ce', 'Clear']
  };
  function renderFilamentTypes() {
    let changed = false;
    for (const f of state.filaments) {
      const d = FILAMENT_DEFAULT_COLORS[f.name];
      if (d && !f.color) { f.color = d[0]; changed = true; }
      if (d && !f.colorName) { f.colorName = d[1]; changed = true; }
    }
    if (changed) save();
    shell(`
      <h2>Filament types owned</h2>
      ${(() => { const groups = {}; state.filaments.forEach(f => { (groups[f.name] = groups[f.name] || []).push(f); });
        return Object.entries(groups).map(([name, list]) => `
      <div class="card">
        <div class="listitem" data-group="${esc(name)}" style="display:flex;align-items:center;gap:10px;cursor:pointer">
          <span style="flex:1;font-weight:800">${esc(name)}</span>
          <span class="muted small">${list.length} color${list.length>1?'s':''}${linkedPresetFor(name) ? ' \u00b7 ' + esc(linkedPresetFor(name).name) : ''}</span>
          
        </div>
        <div data-group-body style="display:none">
        ${list.map(f => `
        <div class="listitem" data-filament="${f.id}" style="padding:12px 0;border-top:1px solid var(--border);display:flex;align-items:center;gap:14px">
          <span style="width:18px;height:18px;border-radius:5px;flex:none;background:${esc(f.color || '#3a4652')};border:1px solid rgba(255,255,255,.25)"></span>
          <span style="flex:1;font-weight:700">${esc(f.colorName || f.material)}</span>
        </div>`).join('')}
        </div>
      </div>`).join(''); })()}
      <button class="btn primary" id="addFilament">Add filament type</button>
      <button class="btn" id="addCsv">Add .csv</button>
      <button class="btn" id="backSettings">Back</button>
    `);
    $app.querySelectorAll('[data-group]').forEach(c => c.onclick = () => {
      const bodyEl = c.parentElement.querySelector('[data-group-body]');
      const open = bodyEl.style.display !== 'none';
      bodyEl.style.display = open ? 'none' : 'block';
      
    });
    $app.querySelectorAll('[data-filament]').forEach(c => c.onclick = () => { editingFilamentId = c.dataset.filament; screen = 'filamentEdit'; render(); });
    document.getElementById('addFilament').onclick = () => {
      const f = { id: uid(), name: '', material: 'PLA', color: '#14b8a6' };
      state.filaments.push(f); save();
      editingFilamentId = f.id; screen = 'filamentEdit'; render();
    };
    document.getElementById('addCsv').onclick = showCsvPopup;
    document.getElementById('backSettings').onclick = () => { screen = 'settings'; render(); };
  }

  function showCsvPopup() {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:20px';
    modal.innerHTML = `<div class="card" style="max-width:420px;width:100%;margin:0;background:#1a2129">
      <b>Add filament list (.csv)</b>
      <p class="sub" style="margin:10px 0">Two columns, one filament per row:</p>
      <div class="card" style="margin:0 0 10px;font-family:monospace;font-size:13px">
        Brand and filament,Color name<br>
        SUNLU PLA+ 2.0,Vivid Yellow<br>
        Polymaker PETG,Black
      </div>
      <p class="sub" style="margin:0 0 6px">Header row optional. Colors auto-populate from the color name; tap any filament after to change it.</p>
      <p style="color:#f5c518;font-weight:700;margin:10px 0">Warning: your previous list will be deleted and replaced with this one.</p>
      <button class="btn primary" id="csvPick">Choose .csv file</button>
      <button class="btn" id="csvCancel">Cancel</button>
    </div>`;
    document.body.appendChild(modal);
    modal.onclick = e => { if (e.target === modal) modal.remove(); };
    modal.querySelector('#csvCancel').onclick = () => modal.remove();
    modal.querySelector('#csvPick').onclick = () => { modal.remove(); document.getElementById('csvInput').click(); };
  }

  async function importFilamentCsv(file) {
    try {
      const text = await file.text();
      const rows = text.split(/\r?\n/).map(r => r.trim()).filter(Boolean);
      const out = [];
      for (const row of rows) {
        const parts = row.split(',').map(x => x.trim().replace(/^"|"$/g, ''));
        if (parts.length < 2 || !parts[0]) continue;
        if (/brand/i.test(parts[0]) && /color/i.test(parts[1])) continue; // header
        const name = parts[0], colorName = parts.slice(1).join(', ');
        out.push({ id: uid(), name, colorName,
          material: /PETG/i.test(name) ? 'PETG' : /TPU/i.test(name) ? 'TPU' : /ABS/i.test(name) ? 'ABS' : /ASA/i.test(name) ? 'ASA' : 'PLA',
          color: colorFromName(colorName) || colorFromName(name) || '#3a4652' });
      }
      if (!out.length) return toast('No filaments found in that .csv');
      state.filaments = out;
      save();
      toast('Imported ' + out.length + ' filament(s)');
      screen = 'filamentTypes'; render();
    } catch (e) { toast('Could not import .csv: ' + e.message); }
  }

  function renderFilamentPresets() {
    const filamentPresets = state.presets.filter(p => p.kind !== 'process');
    shell(`
      <h2>Filament presets</h2>
      <div class="card">
        <p class="sub" style="margin-top:0">Calibrated and ongoing filament presets. Status updates from print outcomes.</p>
        ${filamentPresets.length ? filamentPresets.map(p => `
        <div class="listitem" data-preset="${p.id}" style="padding:12px 0;border-top:1px solid var(--border)">
          <div class="flexbetween"><div style="font-weight:750">${esc(p.name)}</div>${statusTag(p.status)}</div>
          <div class="muted small" style="margin-top:5px">${esc(p.filament || '')} \u00b7 ${esc(p.printer || '')} \u00b7 ${esc(p.date || '')}</div>
        </div>`).join('') : '<div class="muted small">None yet.</div>'}
      </div>
      <button class="btn primary" id="addFilamentPreset">Add preset</button>
      <button class="btn" id="importPreset2">Import preset file (.json)</button>
      <button class="btn" id="backSettings">Back</button>
    `);
    $app.querySelectorAll('[data-preset]').forEach(c => c.onclick = () => { editingPresetId = c.dataset.preset; presetReturn = 'filamentPresets'; screen = 'presetEdit'; render(); });
    document.getElementById('addFilamentPreset').onclick = () => {
      const p = { id: uid(), name: '', kind: 'filament', filament: '', printer: state.settings.printerModel,
        date: new Date().toISOString().slice(0, 10), status: 'ongoing', flowRatio: '', kFactor: '', notes: '', changes: [], linkedSetups: [] };
      state.presets.unshift(p); save();
      editingPresetId = p.id; presetReturn = 'filamentPresets'; screen = 'presetEdit'; render();
    };
    document.getElementById('importPreset2').onclick = () => document.getElementById('presetInput').click();
    document.getElementById('backSettings').onclick = () => { screen = 'settings'; render(); };
  }

  function renderConnection() {
    const s = state.settings;
    shell(`
      <h2>Printer connection</h2>
      <div class="card">
        <label class="f">Printer IP</label><input type="text" id="sIp" value="${esc(s.printerIp)}" placeholder="192.168.1.x">
        <label class="f">Serial number</label><input type="text" id="sSerial" value="${esc(s.printerSerial)}">
        <label class="f">LAN access code</label><div style="position:relative"><input type="password" id="sCode" value="${esc(s.printerAccessCode)}" style="padding-right:52px"><button type="button" id="sCodeEye" aria-label="Show code" style="position:absolute;right:6px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--muted);font-size:20px;padding:8px">\U0001f441</button></div>
        <label class="f">go2rtc relay IP (optional, for Live camera)</label><input type="text" id="sRelay" value="${esc(s.go2rtcIp || '')}" placeholder="192.168.1.x">
        <button class="btn" id="testPrinter">Test connection</button>
        <div id="testResult"></div>
        <button class="btn primary" id="saveSettings">Save connection</button>
        <button class="btn" id="backSettings">Back</button>
      </div>
    `);
    const collect = () => {
      s.printerIp = document.getElementById('sIp').value.trim();
      s.printerSerial = document.getElementById('sSerial').value.trim();
      s.printerAccessCode = document.getElementById('sCode').value.trim();
      s.go2rtcIp = document.getElementById('sRelay').value.trim();
      save();
    };
    document.getElementById('saveSettings').onclick = () => { collect(); toast('Connection saved'); screen = 'settings'; render(); };
    document.getElementById('testPrinter').onclick = async () => {
      collect();
      const el = document.getElementById('testResult');
      el.innerHTML = '<div class="card muted">Connecting\u2026</div>';
      const res = await STBPrinter.readSlots(state.settings);
      el.innerHTML = res.ok
        ? `<div class="card"><span class="tag good">CONNECTED</span><div class="small" style="margin-top:7px">${res.slots.map(x => `${esc(x.label)}: ${x.empty ? 'empty' : esc(x.type) + ' ' + esc(x.colour)}`).join('<br>')}</div></div>`
        : `<div class="card bad"><span class="tag bad">FAILED</span><div class="small" style="margin-top:7px">${esc(res.reason)}</div></div>`;
    };
    document.getElementById('sCodeEye').onclick = () => {
      const i = document.getElementById('sCode');
      i.type = i.type === 'password' ? 'text' : 'password';
    };
    document.getElementById('backSettings').onclick = () => { screen = 'settings'; render(); };
  }

  // ---------- Update check ----------
  function versionParts(v) { return String(v).replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0); }
  function isNewer(a, b) {
    const pa = versionParts(a), pb = versionParts(b);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0);
    }
    return false;
  }
  let pendingUpdate = null;
  function showUpdatePopup(latest, apkUrl) {
    pendingUpdate = { latest, apkUrl };
    if (document.getElementById('updateModal')) return;
    const modal = document.createElement('div');
    modal.id = 'updateModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box';
    modal.innerHTML = `<div class="card" style="max-width:420px;width:100%;margin:0;background:#1a2129">
      <div>Version <b>${esc(latest)}</b> is ready.</div>
      <div id="updateProgress" class="small" style="margin-top:10px;display:none"></div>
      <button class="btn primary" id="updateNow" style="margin-top:14px">Update now</button>
    </div>`;
    document.body.appendChild(modal);
    document.getElementById('updateNow').onclick = async () => {
      const btn = document.getElementById('updateNow');
      const prog = document.getElementById('updateProgress');
      const plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AppUpdate;
      if (!plugin) { window.location.href = apkUrl; return; }
      btn.disabled = true; btn.textContent = 'Downloading…';
      prog.style.display = 'block'; prog.textContent = 'Downloading update… 0%';
      let handle = null;
      try {
        handle = await plugin.addListener('downloadProgress', ev => {
          prog.textContent = 'Downloading update… ' + ev.percent + '%';
        });
        await plugin.downloadAndInstall({ url: apkUrl, version: latest });
        prog.style.display = 'none';
        btn.textContent = 'Installing…';
      } catch (e) {
        prog.textContent = e.message || 'Update failed';
        btn.disabled = false; btn.textContent = 'Try again';
      } finally {
        if (handle && handle.remove) handle.remove();
      }
    };
  }
  async function checkForUpdate(manual) {
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error('GitHub returned ' + res.status);
      const rel = await res.json();
      const latestFull = (rel.tag_name || '').replace(/^v/, '');
      const latest = latestFull.split('.').slice(0, 3).join('.');
      const apk = (rel.assets || []).find(a => /\.apk$/i.test(a.name));
      const upd = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AppUpdate;
      if (latest && isNewer(latest, appVersion) && apk) {
        if (upd && upd.notifyUpdate) upd.notifyUpdate({ version: latest });
        showUpdatePopup(latest, apk.browser_download_url);
      } else {
        if (upd && upd.clearUpdateNotification) upd.clearUpdateNotification();
        if (manual) {
          const slot = document.getElementById('updateResult');
          if (slot) slot.innerHTML = `<div class="card muted">You're on the latest version (${esc(appVersion)}).</div>`;
        }
      }
    } catch (e) {
      if (manual) {
        const slot = document.getElementById('updateResult');
        if (slot) slot.innerHTML = `<div class="card warn">Update check failed: ${esc(e.message)}</div>`;
      }
    }
  }

  function renderConnectionSetup() {
    const s = state.settings;
    $app.innerHTML = `
      <header class="top"><div class="logo">Spool the Beans<span>!</span></div></header>
      <h1>Connect your printer</h1>
      <p class="sub">One-time setup. This lets the app read your AMS/external slots live and catch slot/nozzle mapping mistakes before you print. Phone and printer must be on the same Wi-Fi.</p>
      <div class="card">
        <div class="small"><b>Step 1 —</b> On the printer touchscreen, tap the gear icon, then <b>Settings → LAN Only</b>. Don't turn LAN Only mode on — Enter <b>IP Address</b> and <b>LAN Code</b>:</div>
        <label class="f">Printer IP</label><input type="text" id="cIp" value="${esc(s.printerIp)}" placeholder="192.168.1.x">
        <label class="f">LAN access code</label><div style="position:relative"><input type="password" id="cCode" value="${esc(s.printerAccessCode)}" style="padding-right:52px"><button type="button" id="cCodeEye" aria-label="Show code" style="position:absolute;right:6px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--muted);font-size:20px;padding:8px">👁</button></div>
        <div class="small" style="margin-top:16px"><b>Step 2 —</b> Still in settings, open <b>Device and Serial Number</b> and enter the serial number from the <b>Bambu Lab X2D</b> row (not the AMS, buffer, or fan rows):</div>
        <label class="f">Serial number</label><input type="text" id="cSerial" value="${esc(s.printerSerial)}">
        <button class="btn" id="cTest">Test connection</button>
        <div id="cResult"></div>
        <button class="btn primary" id="cSave">Save and finish</button>
        <button class="btn" id="cSkip">Skip for now</button>
      </div>`;
    document.getElementById('cCodeEye').onclick = () => {
      const i = document.getElementById('cCode');
      i.type = i.type === 'password' ? 'text' : 'password';
    };
    const read = () => {
      s.printerIp = document.getElementById('cIp').value.trim();
      s.printerSerial = document.getElementById('cSerial').value.trim();
      s.printerAccessCode = document.getElementById('cCode').value.trim();
    };
    document.getElementById('cTest').onclick = async () => {
      read(); save();
      const el = document.getElementById('cResult');
      el.innerHTML = '<div class="card muted">Connecting…</div>';
      const res = await STBPrinter.readSlots(state.settings);
      el.innerHTML = res.ok
        ? `<div class="card"><span class="tag good">CONNECTED</span><div class="small" style="margin-top:7px">${res.slots.map(x => `${esc(x.label)}: ${x.empty ? 'empty' : esc(x.type) + ' ' + esc(x.colour)}`).join('<br>')}</div></div>`
        : `<div class="card bad"><span class="tag bad">FAILED</span><div class="small" style="margin-top:7px">${esc(res.reason)}</div></div>`;
    };
    document.getElementById('cSave').onclick = () => {
      read();
      if (!s.printerIp || !s.printerSerial || !s.printerAccessCode)
        return toast('Enter IP, serial, and access code — or Skip for now');
      s.connectionSetupDone = true; save(); screen = 'home'; render();
    };
    document.getElementById('cSkip').onclick = () => {
      s.connectionSetupDone = true; save(); screen = 'home'; render();
    };
  }

  function render() {
    setTimeout(() => {
      if (pendingUpdate && !document.getElementById('updateModal'))
        showUpdatePopup(pendingUpdate.latest, pendingUpdate.apkUrl);
    }, 0);
    if (!state.settings.printerPicked) return renderPrinterPicker();
    if (caps().bambu && caps().ams && !state.settings.connectionSetupDone
        && !state.settings.printerIp) return renderConnectionSetup();
    if (screen === 'printerPicker') renderPrinterPicker();
    else if (screen === 'home') renderHome();
    else if (screen === 'flow') renderFlow();
    else if (screen === 'live') renderLive();
    else if (screen === 'history') renderHistory();
    else if (screen === 'setup') renderSetup();
    else if (screen === 'presets') renderPresets();
    else if (screen === 'presetEdit') renderPresetEdit();
    else if (screen === 'filamentEdit') renderFilamentEdit();
    else if (screen === 'printerEdit') renderPrinterEdit();
    else if (screen === 'settings') renderSettings();
    else if (screen === 'filamentPresets') renderFilamentPresets();
    else if (screen === 'filamentTypes') renderFilamentTypes();
    else if (screen === 'connection') renderConnection();
    window.scrollTo(0, 0);
  }

  document.getElementById('fileInput').addEventListener('change', e => {
    if (e.target.files.length) handleFiles([...e.target.files]);
    e.target.value = '';
  });
  document.getElementById('csvInput').addEventListener('change', e => {
    if (e.target.files[0]) importFilamentCsv(e.target.files[0]);
    e.target.value = '';
  });
  document.getElementById('presetInput').addEventListener('change', e => {
    if (e.target.files[0]) importPresetFile(e.target.files[0]);
    e.target.value = '';
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkForUpdate(false);
  });
  fetch('version.json').then(r => r.ok ? r.json() : null)
    .then(v => { if (v && v.version) appVersion = v.version.split('.').slice(0,3).join('.'); })
    .catch(() => {})
    .finally(() => { render(); checkForUpdate(false); });
})();
