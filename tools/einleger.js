#!/usr/bin/env node
/*
 * Einleger für den Schachteldeckel (Spielkartenbox 1, Deckel innen ca. 94 × 127 mm): Kurzanleitung DE/CZ
 * mit QR-Code zur Spielseite. Erzeugt ein A4-PDF zum Selbstdrucken mit drei Einlegern à 90 × 123 mm
 * (alle auf einer Seite), dünne Schnittlinie außen.
 *   NODE_PATH=.studio-werkzeug/node_modules:$(npm root -g) node tools/einleger.js [ziel.pdf]
 */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright'); const QRCode = require('qrcode');
const ROOT = path.join(__dirname, '..'), ZIEL = path.resolve(process.argv[2] || 'Czechster_Einleger.pdf');
const URL = 'https://fammarek.github.io/Czechster/';
const font = (fam, w, f) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, 'schrift', f)).toString('base64')}) format('woff2')}`;

// Regeln nach dem Vorbild des Originals (in eigenen Worten), dazu die gemeinsame Variante.
// Regeln nach dem Vorbild des Originals (in eigenen Worten), ohne Chips und ohne Einspruch; dazu die gemeinsame Variante.
// Regeln nach dem Vorbild des Originals (in eigenen Worten), ohne Chips und ohne Einspruch; dazu die gemeinsame Variante.
// Regeln nach dem Vorbild des Originals (in eigenen Worten), ohne Chips und ohne Einspruch; dazu die gemeinsame Variante.
const TEXT = {
  de: { o: 'Original <i>(2–10 Personen)</i>', schritte: [
    'Karten mischen, Stapel mit dem <b>QR-Code nach oben</b> – die Jahre bleiben verdeckt.',
    'Lockerer Einstieg: Alle ziehen 1 Karte, <b>scannen</b> sie zum Einhören und drehen sie dann um – der Start der eigenen Zeitleiste.',
    'Wer dran ist, <b>scannt</b> die oberste Karte, hört das Lied und legt sie mit dem QR-Code nach oben in die eigene Zeitleiste: <b>davor, dahinter oder dazwischen</b>.',
    'Karte umdrehen. Richtig gelegt: <b>Karte bleibt</b>. Falsch: Karte kommt aus dem Spiel.',
    'Wer zuerst <b>10 Karten</b> in der Zeitleiste hat (Startkarte zählt mit), gewinnt.'],
    g: 'Gemeinsam', gtext: '1 Karte scannen, anhören, umdrehen und in die Mitte legen – <b>eine Zeitleiste für alle</b>. Gemeinsam das <b>Jahr schätzen</b> und die Karte in die passende <b>Lücke</b> legen. Richtig: Karte bleibt, falsch: raus. Ziel: <b>10 Karten</b> in der Zeitleiste.',
    app: 'App: QR-Code oben rechts scannen, Kamera erlauben – in Chrome oder Safari.' },
  cs: { o: 'Originál <i>(2–10 hráčů)</i>', schritte: [
    'Zamíchej karty a polož balíček <b>QR kódem nahoru</b> – roky zůstávají skryté.',
    'Volný začátek: Každý si vezme 1 kartu, <b>naskenuje</b> ji na rozehřátí a pak ji otočí – začátek vlastní časové osy.',
    'Kdo je na tahu, <b>naskenuje</b> horní kartu, poslechne si píseň a vloží kartu QR kódem nahoru do své osy: <b>před, za nebo mezi</b> ostatní karty.',
    'Otoč kartu. Správně: <b>karta zůstává</b>. Špatně: karta jde ze hry.',
    'Kdo má jako první ve své ose <b>10 karet</b> (startovní karta se počítá), vyhrává.'],
    g: 'Společně', gtext: '1 kartu naskenujte, poslechněte, otočte a položte doprostřed – <b>jedna osa pro všechny</b>. Společně <b>odhadněte rok</b> a vložte kartu do správné <b>mezery</b>. Správně: karta zůstává, špatně: jde ze hry. Cíl: <b>10 karet</b> na ose.',
    app: 'Aplikace: naskenuj QR kód vpravo nahoře, povol kameru – v Chromu nebo Safari.' }
};

(async () => {
  const qr = await QRCode.toString(URL, { type: 'svg', errorCorrectionLevel: 'M', margin: 0, color: { dark: '#1A1A1A', light: '#FFFFFF' } });
  const block = (t) => `<h2>${t.o}</h2><ol>${t.schritte.map(s => `<li>${s}</li>`).join('')}</ol><h2>${t.g}</h2><p class="g">${t.gtext}</p><p class="app">${t.app}</p>`;
  const zier = '<div class="zier"><i></i></div>';
  const einleger = `<div class="e"><div class="innen">
    <div class="kopf"><div class="tit"><h1>Czechster</h1><div class="url">Musik-Ratespiel · Hudební hra</div></div>
      <div class="qr">${qr.replace('<svg', '<svg style="width:14mm;height:14mm;display:block"')}</div></div>
    <div class="sp">${block(TEXT.de)}</div>${zier}<div class="sp">${block(TEXT.cs)}</div></div></div>`;
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
    ${font('Archivo Black', 400, 'archivo-black-latin-400-normal.woff2')}${font('Archivo Black', 400, 'archivo-black-latin-ext-400-normal.woff2')}
    ${['latin', 'latin-ext'].map(s => font('Noto Sans', 400, `noto-sans-${s}-400-normal.woff2`) + font('Noto Sans', 700, `noto-sans-${s}-700-normal.woff2`)).join('')}
    /* Farben der Kartenvorderseite */
    :root{--ocker:#C9A227;--dunkel:#A8841E;--licht:#E3C25A;--ink:#1A1A1A;--papier:#FBF4DF}
    @page{size:A4;margin:0}*{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Noto Sans',sans-serif;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .seite{width:210mm;height:297mm;display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-start;gap:8mm;padding-top:14mm}
    .seite:last-child{page-break-after:auto}
    /* Außenkante = Schnittkante: Ockerband mit Punktraster wie auf der Karte */
    .e{width:90mm;height:123mm;padding:2.6mm;background-color:var(--ocker);
      background-image:radial-gradient(circle,var(--dunkel) 0 .28mm,transparent .32mm);background-size:1.3mm 1.3mm}
    .innen{width:100%;height:100%;background:var(--papier);border-radius:2.6mm;padding:2.2mm 2.8mm 1.6mm;
      box-shadow:0 0 0 .5mm var(--ink),0 0 0 1mm var(--ocker),0 0 0 1.25mm var(--ink);display:flex;flex-direction:column;align-items:center}
    .kopf{width:100%;display:flex;align-items:center;justify-content:space-between;gap:2mm;margin-bottom:.4mm}
    .tit{flex:1;text-align:center}
    h1{font:400 8mm/1 'Archivo Black';letter-spacing:.1mm}
    .url{font-size:6.4pt;letter-spacing:.03em;font-weight:700;margin-top:1.6mm}
    .qr{flex:none;background:#fff;padding:2mm;border-radius:1.2mm;box-shadow:0 0 0 .35mm var(--ink),0 0 0 .8mm #fff,0 0 0 1mm var(--ink)}
    .zier{display:flex;align-items:center;gap:1.6mm;width:46mm;margin:.8mm auto}
    .zier::before,.zier::after{content:"";flex:1;height:.9mm;border-top:.25mm solid var(--ink);border-bottom:.25mm solid var(--ink)}
    .zier i{width:1.7mm;height:1.7mm;background:var(--ocker);transform:rotate(45deg);box-shadow:0 0 0 .3mm var(--ink)}
    .sp{width:100%}
    h2{font:700 7pt/1.15 'Noto Sans';margin:.5mm 0 .3mm;display:flex;align-items:center;gap:1.4mm}
    h2::before{content:"";width:1.5mm;height:1.5mm;background:var(--ocker);transform:rotate(45deg);box-shadow:0 0 0 .25mm var(--ink);flex:none;margin-left:.3mm}
    h2 i{font-weight:400}
    ol{padding-left:4.2mm;font-size:6.2pt;line-height:1.2}
    li{margin-bottom:.05mm}li::marker{font-weight:700}
    .g{font-size:6.2pt;line-height:1.2}
    .app{font-size:6.2pt;line-height:1.2;margin-top:.6mm;font-weight:700}
  </style></head><body>
    <div class="seite">${einleger}${einleger}${einleger}</div></body></html>`;
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  const ueber = await p.evaluate(() => Math.max(...[...document.querySelectorAll('.innen')].map(e => e.scrollHeight - e.clientHeight)) / (96 / 25.4));
  console.log(ueber > 0.1 ? `WARNUNG: Text ${ueber.toFixed(1)} mm zu lang für 90 × 123 mm` : `passt (Reserve ${(-ueber).toFixed(1)} mm)`);
  await p.pdf({ path: ZIEL, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await p.screenshot({ path: ZIEL.replace(/\.pdf$/, '-vorschau.png'), fullPage: true });
  await b.close(); console.log('PDF: ' + ZIEL);
})();
