// Printer catalog for the first-run picker (and Settings → Change printer).
// volume = [x, y, z] mm. Features drive printer-specific logic only:
//   bambu — Bambu Studio tabs, 3MF conversion, live MQTT slot reading
//   ams   — AMS/external slot mapping checks
//   dual  — dual-nozzle / auxiliary-nozzle mapping checks
(function () {
  const B = (model, volume, extra) => Object.assign(
    { brand: 'Bambu Lab', model: 'Bambu Lab ' + model, volume, bambu: true, ams: true, dual: false }, extra || {});
  const P = (brand, model, volume, extra) => Object.assign(
    { brand, model: brand + ' ' + model, volume, bambu: false, ams: false, dual: false }, extra || {});

  const PRINTERS = [
    // Bambu Lab
    B('X2D', [256, 256, 260], { dual: true }),
    B('X1 Carbon', [256, 256, 256]),
    B('X1E', [256, 256, 256]),
    B('P2S', [256, 256, 256]),
    B('P1S', [256, 256, 256]),
    B('P1P', [256, 256, 256]),
    B('A1', [256, 256, 256]),
    B('A1 mini', [180, 180, 180]),
    B('H2S', [340, 320, 340]),
    B('H2D', [325, 320, 325], { dual: true }),
    B('H2D Pro', [325, 320, 325], { dual: true }),
    B('H2C', [305, 320, 325], { dual: true }),
    // Prusa
    P('Prusa', 'CORE One', [250, 220, 270]),
    P('Prusa', 'MK4S', [250, 210, 220]),
    P('Prusa', 'MK4', [250, 210, 220]),
    P('Prusa', 'MK3S+', [250, 210, 210]),
    P('Prusa', 'MINI+', [180, 180, 180]),
    P('Prusa', 'XL', [360, 360, 360]),
    // Creality
    P('Creality', 'K2 Plus', [350, 350, 350]),
    P('Creality', 'K1 Max', [300, 300, 300]),
    P('Creality', 'K1C', [220, 220, 250]),
    P('Creality', 'K1', [220, 220, 250]),
    P('Creality', 'Ender-3 V3', [220, 220, 250]),
    P('Creality', 'Ender-3 V3 KE', [220, 220, 240]),
    P('Creality', 'Ender-3 V3 SE', [220, 220, 250]),
    P('Creality', 'Ender-3 S1', [220, 220, 270]),
    P('Creality', 'Ender-5 S1', [220, 220, 280]),
    // Elegoo
    P('Elegoo', 'Centauri Carbon', [256, 256, 256]),
    P('Elegoo', 'Neptune 4', [225, 225, 265]),
    P('Elegoo', 'Neptune 4 Pro', [225, 225, 265]),
    P('Elegoo', 'Neptune 4 Plus', [320, 320, 385]),
    P('Elegoo', 'Neptune 4 Max', [420, 420, 480]),
    P('Elegoo', 'Neptune 3 Pro', [225, 225, 280]),
    // Anycubic
    P('Anycubic', 'Kobra S1', [250, 250, 250]),
    P('Anycubic', 'Kobra 3', [250, 250, 260]),
    P('Anycubic', 'Kobra 2 Pro', [220, 220, 250]),
    P('Anycubic', 'Kobra Max', [400, 400, 450]),
    // Flashforge
    P('Flashforge', 'Adventurer 5M', [220, 220, 220]),
    P('Flashforge', 'Adventurer 5M Pro', [220, 220, 220]),
    P('Flashforge', 'Creator Pro 2', [200, 148, 150], { dual: true }),
    // Qidi
    P('Qidi', 'Plus4', [305, 305, 280]),
    P('Qidi', 'Q1 Pro', [245, 245, 245]),
    P('Qidi', 'X-Max 3', [325, 325, 315]),
    P('Qidi', 'X-Plus 3', [280, 280, 270]),
    // Voron (self-built; common sizes)
    P('Voron', '2.4 (350)', [350, 350, 340]),
    P('Voron', '2.4 (300)', [300, 300, 290]),
    P('Voron', '2.4 (250)', [250, 250, 240]),
    P('Voron', 'Trident (300)', [300, 300, 250]),
    P('Voron', '0.2', [120, 120, 120]),
    // Sovol / Artillery
    P('Sovol', 'SV08', [350, 350, 345]),
    P('Sovol', 'SV06', [220, 220, 250]),
    P('Artillery', 'Sidewinder X4 Plus', [300, 300, 400])
  ];
  PRINTERS.forEach(p => { p.id = p.model.toLowerCase().replace(/[^a-z0-9]+/g, '-'); });

  window.STBPrinters = { PRINTERS };
})();
