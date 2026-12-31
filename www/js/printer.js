// Live printer slot reading via the native BambuMqtt Capacitor plugin
// (LAN MQTT over TLS, port 8883). Read-only: subscribes to the status report
// topic and requests a full push. Never fabricates slot data — if the plugin
// or printer is unavailable, it reports that and the flow continues.
(function () {
  function plugin() {
    return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BambuMqtt) || null;
  }

  // Returns { ok:true, slots:[{id,label,type,colour,remain,external}], raw }
  // or { ok:false, reason }
  async function readSlots(settings) {
    const p = plugin();
    if (!p) return { ok: false, reason: 'Native printer plugin not available in this build (web preview).' };
    if (!settings.printerIp || !settings.printerSerial || !settings.printerAccessCode)
      return { ok: false, reason: 'Printer IP / serial / access code not set in Settings.' };
    try {
      const res = await p.readReport({
        ip: settings.printerIp.trim(),
        serial: settings.printerSerial.trim(),
        accessCode: settings.printerAccessCode.trim(),
        timeoutMs: settings.timeoutMs || 12000
      });
      const report = JSON.parse(res.report);
      const print = (report && report.print) || {};
      return { ok: true, slots: extractSlots(report), raw: report,
        temps: { nozzle: print.nozzle_temper, nozzleTarget: print.nozzle_target_temper,
                 bed: print.bed_temper, bedTarget: print.bed_target_temper },
        trayNow: print.ams ? String(print.ams.tray_now ?? '') : '',
        trayTar: print.ams ? String(print.ams.tray_tar ?? '') : '',
        progress: { layer: print.layer_num, totalLayers: print.total_layer_num,
                    percent: print.mc_percent, remainingMin: print.mc_remaining_time,
                    state: print.gcode_state, stage: print.stg_cur } };
    } catch (e) {
      return { ok: false, reason: 'Printer unreachable: ' + (e && e.message ? e.message : e) };
    }
  }

  function traySlot(tray, label, external) {
    if (!tray) return null;
    const type = tray.tray_type || '';
    if (!type && !tray.tray_color) return { id: label, label, type: '', colour: '', remain: null, external: !!external, empty: true };
    let colour = tray.tray_color || '';
    if (colour && !colour.startsWith('#')) colour = '#' + colour.slice(0, 6);
    else if (colour.length > 7) colour = colour.slice(0, 7);
    return {
      id: label, label, type, colour,
      remain: typeof tray.remain === 'number' ? tray.remain : null,
      external: !!external, empty: false
    };
  }

  function extractSlots(report) {
    const print = (report && report.print) || {};
    const slots = [];
    const amsUnits = (print.ams && print.ams.ams) || [];
    amsUnits.forEach((unit, ui) => {
      (unit.tray || []).forEach((tray, ti) => {
        const label = String.fromCharCode(65 + ui) + (ti + 1); // A1..A4, B1..
        const s = traySlot(tray, label, false);
        if (s) slots.push(s);
      });
    });
    const vtList = [...(Array.isArray(print.vt_tray) ? print.vt_tray : (print.vt_tray ? [print.vt_tray] : [])), ...(Array.isArray(print.vir_slot) ? print.vir_slot : (print.vir_slot ? [print.vir_slot] : []))];
    for (const vt of vtList) {
      const s = traySlot(vt, 'Ext', true);
      if (s) slots.push(s);
    }
    return slots;
  }

  // Compare project filaments against live slots. Project filament:
  // {type, colour, nozzle: 'main'|'aux'|null}
  function mappingWarnings(projectFilaments, slots) {
    const warnings = [];
    const loaded = slots.filter(s => !s.empty);
    const ext = loaded.find(s => s.external);
    const colourClose = (a, b) => {
      if (!a || !b) return false;
      const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
      const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
      if (pa.some(isNaN) || pb.some(isNaN)) return a.toLowerCase() === b.toLowerCase();
      return Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]) < 60;
    };
    for (const f of projectFilaments) {
      const inAms = loaded.find(s => !s.external && colourClose(s.colour, f.colour) &&
        (!f.type || !s.type || s.type.toUpperCase().includes(f.type.toUpperCase().split(' ')[0])));
      if (f.nozzle === 'aux' && inAms) {
        warnings.push(`A project filament (${f.type || ''} ${f.colour || ''}) is assigned to the auxiliary nozzle, but a matching spool is in AMS slot ${inAms.label}. The auxiliary nozzle only prints the external spool${ext ? ` (${ext.type} ${ext.colour})` : ''}. Regroup both filaments to the main nozzle before printing.`);
      }
      if (f.nozzle === 'aux' && ext && f.colour && !colourClose(ext.colour, f.colour)) {
        warnings.push(`Auxiliary nozzle filament colour ${f.colour} does not match the external spool (${ext.type} ${ext.colour}). That colour will print in the external spool's filament.`);
      }
      if (f.colour && !inAms && !(ext && colourClose(ext.colour, f.colour))) {
        warnings.push(`No loaded slot matches project filament ${f.type || ''} ${f.colour}. Check the AMS/external spool before printing.`);
      }
    }
    return warnings;
  }

  window.STBPrinter = { readSlots, extractSlots, mappingWarnings };
})();
