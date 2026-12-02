'use strict';
// Figuren-Baukasten aus „Viktors Apokalypse“ (gleicher Stil: Frisuren, Gesichter, Kleidung) – automatisch übernommen
(function () {
  const T = THREE; const L = window.APO = {};
  L.GEO = { box: new T.BoxGeometry(1, 1, 1), boxB: new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), sph: new T.SphereGeometry(1, 14, 10), cyl: new T.CylinderGeometry(1, 1, 1, 12), cylB: new T.CylinderGeometry(1, 1, 1, 12).translate(0, 0.5, 0), cone: new T.ConeGeometry(1, 1, 10) };
  L.pick = (a) => a[Math.floor(Math.random() * a.length)]; L.lerp = (a, b, k) => a + (b - a) * k; L.save = {};
  let MC = {};
  L.mat = function (color, o) { const key = color + '|' + (o ? JSON.stringify(o) : ''); if (MC[key]) return MC[key]; let m;
    if (o && o.basic) { m = new T.MeshBasicMaterial({ color, transparent: !!(o.opacity || o.add), opacity: o.opacity || 1, side: o.double ? T.DoubleSide : T.FrontSide }); if (o.add) { m.blending = T.AdditiveBlending; m.depthWrite = false; } }
    else if (o && o.metal !== undefined) m = new T.MeshStandardMaterial({ color, metalness: o.metal, roughness: o.rough || 0.5, emissive: o.emissive || 0x000000 });
    else { m = new T.MeshLambertMaterial({ color }); if (o && o.emissive) { m.emissive = new T.Color(o.emissive); m.emissiveIntensity = o.ei || 1; } if (o && o.opacity) { m.transparent = true; m.opacity = o.opacity; } if (o && o.double) m.side = T.DoubleSide; }
    MC[key] = m; return m; };
  L.newMats = () => { MC = {}; };
  L.textTex = function (text, w, h, bg, fg, font) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font || 'bold ' + Math.floor(h * 0.6) + 'px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 2); return new T.CanvasTexture(c); };
  const UP = new T.Vector3(0, 1, 0);
  const G = () => L.GEO;
  function part(geo, color, sx, sy, sz, x, y, z, parent, o) {
    const m = new T.Mesh(geo, L.mat(color, o));
    m.scale.set(sx, sy, sz); m.position.set(x, y, z);
    m.castShadow = !(o && o.noShadow);
    if (parent) parent.add(m);
    return m;
  }
  const grp = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); if (parent) parent.add(g); return g; };
  function shade(hex, f) {
    const c = new T.Color(hex); c.multiplyScalar(f); c.r = Math.min(1, c.r); c.g = Math.min(1, c.g); c.b = Math.min(1, c.b);
    return '#' + c.getHexString();
  }

  // ---------- Aussehen ----------
  // Eine gemeinsame Farbpalette für alles Farbige (Haare, Augen, Kleidung, Hose, Schuhe, Kopfbedeckung, Brille)
  const PALETTE = ['#1a1a1a', '#f2f2f2', '#7a7a7a', '#4a2f1c', '#8a5a2b', '#d8b46a', '#a83a1c', '#c02a2a',
    '#e07020', '#e8c020', '#3a8a3a', '#2a6a6a', '#2a6ac0', '#1e2f5a', '#6a3a8a', '#d04a9a'];
  L.PALETTE = PALETTE;
  L.CHAR_OPTS = {
    skin: ['#f6dcc6', '#f1d2b6', '#e8c09c', '#e3b48f', '#d49e74', '#c98e65', '#b07a52', '#a46a45', '#7a4a2e', '#4e2f1e'],
    hair: ['kurz', 'fade', 'buzz', 'seitenscheitel', 'mittelscheitel', 'pony', 'tolle', 'zurueck', 'wuschel', 'stachel', 'undercut', 'irokese', 'kurzlocken', 'locken', 'wellig', 'lang', 'bob', 'wolfcut', 'mullet', 'emo', 'zopf', 'hoherzopf', 'flechtzopf', 'zoepfe', 'dutt', 'doppeldutt', 'manbun', 'cornrows', 'twists', 'dreads', 'glatze'],
    hairColor: PALETTE,
    eyes: PALETTE,
    brows: ['normal', 'duenn', 'dick', 'buschig', 'boese', 'hoch', 'traurig', 'gebogen'],
    mouth: ['normal', 'laecheln', 'grinsen', 'zaehne', 'ernst', 'schmollen', 'schief', 'offen', 'ueberrascht', 'traurig'],
    nose: ['klein', 'normal', 'gross', 'spitz', 'breit', 'stups', 'lang', 'knubbel'],
    beard: ['kein', 'stoppel', 'vollbart', 'langbart', 'schnurrbart', 'henkelbart', 'kinnbart', 'ziegenbart', 'koteletten', 'kinnstreifen'],
    glasses: ['keine', 'brille', 'rund', 'eckig', 'sonnenbrille', 'skibrille', 'monokel', 'augenklappe'],
    glassesColor: PALETTE,
    hat: ['keine', 'muetze', 'beanie', 'cap', 'cap_rueck', 'helm', 'stirnband', 'bandana', 'cowboy', 'zylinder', 'sonnenhut', 'krone'],
    hatColor: PALETTE,
    top: ['tshirt', 'oversize', 'tanktop', 'polo', 'hemd', 'flanell', 'pullover', 'hoodie', 'trainingsjacke', 'jacke', 'lederjacke', 'puffer', 'regenjacke', 'weste', 'mantel', 'anzug', 'trikot', 'kittel'],
    topColor: PALETTE,
    pants: ['jeans', 'baggy', 'baggycargo', 'skinny', 'kurz', 'cargoshorts', 'jogging', 'cargo', 'camo', 'karo', 'schlag', 'latzhose', 'zerrissen', 'anzughose', 'rock'],
    pantsColor: PALETTE,
    shoeType: ['sneaker', 'chunky', 'skate', 'hightop', 'stiefel', 'sandale', 'lackschuh', 'barfuss'],
    shoes: PALETTE,
    build: ['duenn', 'schmal', 'normal', 'kraeftig', 'muskuloes'],
    height: ['sehr_klein', 'klein', 'mittel', 'gross', 'sehr_gross'],
    scar: ['keine', 'wange', 'auge', 'stirn', 'kinn', 'kreuz']
  };
  L.DEFAULT_CHAR = {
    name: 'Überlebender', skin: '#e3b48f', hair: 'kurz', hairColor: '#4a2f1c', eyes: '#2a6ac0', brows: 'normal', mouth: 'normal', nose: 'normal',
    beard: 'kein', glasses: 'keine', glassesColor: '#1a1a1a', hat: 'keine', hatColor: '#c02a2a', top: 'jacke', topColor: '#1e2f5a',
    pants: 'jeans', pantsColor: '#1e2f5a', shoeType: 'sneaker', shoes: '#1a1a1a', build: 'normal', height: 'mittel', scar: 'keine'
  };
  L.randomAppearance = function () {
    const a = {}, O = L.CHAR_OPTS;
    for (const k in O) a[k] = L.pick(O[k]);
    if (Math.random() < 0.55) a.hat = 'keine';
    if (Math.random() < 0.6) a.glasses = 'keine';
    if (Math.random() < 0.5) a.beard = 'kein';
    if (Math.random() < 0.8) a.scar = 'keine';
    // natürliche Haar- und Augenfarben bei NPCs bevorzugen
    if (Math.random() < 0.75) a.hairColor = L.pick(['#1a1a1a', '#4a2f1c', '#8a5a2b', '#d8b46a', '#a83a1c', '#7a7a7a']);
    if (Math.random() < 0.8) a.eyes = L.pick(['#4a2f1c', '#2a6ac0', '#3a8a3a', '#7a7a7a', '#1a1a1a']);
    return a;
  };

  // Frisuren – mit Volumen, Strähnen und Farbschattierungen; „covered“ = Kopfbedeckung verdeckt den Oberkopf
  function buildHair(head, A, covered) {
    const box = G().box, sph = G().sph, cone = G().cone, cyl = G().cyl, hc = A.hairColor;
    const dk = shade(hc, 0.72), lt = '#' + new T.Color(hc).lerp(new T.Color('#ffffff'), 0.2).getHexString(), ns = { noShadow: true }, H0 = 0.295;
    const fadeC = '#' + new T.Color(hc).lerp(new T.Color(A.skin), 0.55).getHexString();
    let seed = 7; for (const ch of String(A.hair)) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const col = () => { const r = rnd(); return r < 0.5 ? hc : r < 0.8 ? dk : lt; };
    const B = (c, sx, sy, sz, x, y, z, rx, ry, rz, o) => { const m = part(box, c, sx, sy, sz, x, y, z, head, o); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); return m; };
    const S = (c, rx, ry, rz, x, y, z) => part(sph, c, rx, ry, rz, x, y, z, head);
    // Oberkopf: Grundmasse + viele kleine Strähnen-Büschel (gibt Struktur statt einer flachen Platte)
    const crown = (h, o = {}) => {
      if (covered) return;
      const w = o.w || 0.282, d = o.d || 0.292, zc = o.z || -0.004;
      B(hc, w, h, d, 0, H0 + h / 2 - 0.014, zc);
      B(hc, w - 0.05, 0.022, d - 0.05, 0, H0 + h - 0.006, zc);
      const n = o.n || 16;
      for (let i = 0; i < n; i++) {
        const x = (rnd() - 0.5) * (w - 0.07), z = zc + (rnd() - 0.5) * (d - 0.07);
        B(col(), 0.045 + rnd() * 0.04, 0.026 + rnd() * (o.messy || 0.012), 0.07 + rnd() * 0.06, x, H0 + h - 0.004 + rnd() * 0.01, z, (o.sweep || 0) + (rnd() - 0.5) * 0.35, (o.yaw || 0) + (rnd() - 0.5) * 0.6, (rnd() - 0.5) * 0.35, ns);
      }
    };
    // Seiten über den Ohren (+ Koteletten vor dem Ohr)
    const sides = (len, o = {}) => {
      for (const s of [-1, 1]) {
        B(o.c || hc, 0.03, len, o.d || 0.215, s * 0.138, H0 - len / 2 + 0.006, o.z !== undefined ? o.z : -0.03);
        if (!o.noBurn) B(o.c || hc, 0.022, 0.08, 0.03, s * 0.135, H0 - len - 0.03, 0.07, 0, 0, 0, ns);
        if (o.strands) for (let k = 0; k < 4; k++) B(col(), 0.032, 0.04 + rnd() * 0.05, 0.045, s * 0.139, H0 - len - 0.005, -0.1 + k * 0.05, 0, 0, s * 0.08, ns);
      }
    };
    // Hinterkopf mit ungleichmäßigen Spitzen
    const back = (len, o = {}) => {
      B(o.c || hc, o.w || 0.284, len, 0.04, 0, H0 - len / 2 + 0.008, -0.142);
      if (o.jag !== false) for (let k = 0; k < 6; k++) B(o.c ? o.c : col(), 0.05, 0.03 + rnd() * 0.05, 0.042, -0.115 + k * 0.046, H0 - len - 0.004, -0.142, 0, 0, (rnd() - 0.5) * 0.3, ns);
    };
    // Stirnfransen aus einzelnen schrägen Strähnen
    const fringe = (len, o = {}) => {
      const n = o.n || 6, w = o.w || 0.26;
      for (let k = 0; k < n; k++) {
        const x = -w / 2 + (k + 0.5) * w / n + (o.shift || 0);
        B(k % 2 ? hc : col(), w / n + 0.012, len * (0.75 + rnd() * 0.35), 0.035, x, H0 - len / 2 + 0.01, 0.13 + (o.out || 0), -0.08, 0, (o.tilt || 0) + (rnd() - 0.5) * 0.2, ns);
      }
    };
    // Zopf / Strähne aus sich verjüngenden Gliedern (dir: [dx,dy,dz] je Glied)
    const tail = (x, y, z, n, w, dir, braid) => {
      for (let k = 0; k < n; k++) {
        const ww = w * (1 - k * 0.07);
        const m = B(braid ? (k % 2 ? hc : dk) : col(), ww, 0.07, ww * 0.9, x + dir[0] * k, y + dir[1] * k, z + dir[2] * k, braid ? 0 : (rnd() - 0.5) * 0.2, braid ? (k % 2 ? 0.5 : -0.5) : 0, braid ? (k % 2 ? 0.25 : -0.25) : 0);
        if (braid) m.scale.set(ww * 1.15, 0.075, ww * 0.95);
      }
      B(hc, w * 0.4, 0.06, w * 0.4, x + dir[0] * n, y + dir[1] * n + 0.01, z + dir[2] * n, 0, 0, 0, ns);
    };
    const tie = (x, y, z, c) => part(cyl, c || '#c02a2a', 0.035, 0.025, 0.035, x, y, z, head, ns);
    const curl = (x, y, z, r) => { S(col(), r, r * 1.1, r, x, y, z); S(dk, r * 0.55, r * 0.6, r * 0.55, x + r * 0.5, y - r * 0.4, z + r * 0.3); };
    const partLine = (x, len) => { if (!covered) B(shade(A.skin, 0.9), 0.008, 0.004, len, x, H0 + 0.05, 0.03, 0, 0, 0, ns); };
    switch (A.hair) {
      case 'kurz':
        crown(0.045); sides(0.12); back(0.17); fringe(0.04, { n: 6 });
        break;
      case 'buzz':
        B(dk, 0.262, 0.016, 0.272, 0, H0, -0.002, 0, 0, 0, ns);
        for (const s of [-1, 1]) B(dk, 0.008, 0.1, 0.2, s * 0.128, 0.245, -0.03, 0, 0, 0, ns);
        B(dk, 0.258, 0.13, 0.008, 0, 0.235, -0.133, 0, 0, 0, ns);
        B(dk, 0.2, 0.016, 0.008, 0, 0.283, 0.131, 0, 0, 0, ns);
        break;
      case 'fade':
        crown(0.055, { w: 0.262, d: 0.28, n: 14 }); fringe(0.035, { n: 5, w: 0.22 });
        for (const s of [-1, 1]) { B(hc, 0.012, 0.04, 0.22, s * 0.13, 0.275, -0.03, 0, 0, 0, ns); B(dk, 0.01, 0.04, 0.22, s * 0.128, 0.235, -0.03, 0, 0, 0, ns); B(fadeC, 0.008, 0.04, 0.2, s * 0.127, 0.198, -0.04, 0, 0, 0, ns); }
        B(hc, 0.26, 0.04, 0.012, 0, 0.275, -0.134, 0, 0, 0, ns); B(dk, 0.258, 0.04, 0.01, 0, 0.235, -0.132, 0, 0, 0, ns); B(fadeC, 0.256, 0.05, 0.008, 0, 0.19, -0.131, 0, 0, 0, ns);
        break;
      case 'seitenscheitel':
        crown(0.05, { yaw: 0.6 }); sides(0.13); back(0.17); partLine(-0.06, 0.2);
        if (!covered) { B(hc, 0.2, 0.05, 0.27, 0.035, H0 + 0.055, 0.005, 0, 0, -0.18); B(lt, 0.1, 0.02, 0.24, 0.05, H0 + 0.08, 0.01, 0, 0, -0.2, ns); }
        for (let k = 0; k < 4; k++) B(k % 2 ? hc : dk, 0.07, 0.05, 0.035, 0.09 - k * 0.055, H0 - 0.03 + k * 0.006, 0.135, -0.1, 0, -0.45, ns);
        break;
      case 'mittelscheitel':
        crown(0.05); sides(0.16, { strands: true }); back(0.2); partLine(0, 0.22);
        for (const s of [-1, 1]) { B(hc, 0.11, 0.09, 0.036, s * 0.068, H0 - 0.035, 0.134, -0.08, 0, s * 0.28, ns); B(dk, 0.04, 0.1, 0.038, s * 0.1, H0 - 0.05, 0.136, -0.08, 0, s * 0.2, ns); }
        break;
      case 'pony':
        crown(0.05); sides(0.15, { strands: true }); back(0.2);
        B(hc, 0.27, 0.06, 0.04, 0, 0.265, 0.13);
        for (let k = 0; k < 9; k++) B(k % 2 ? hc : dk, 0.034, 0.05 + rnd() * 0.025, 0.04, -0.12 + k * 0.03, 0.225, 0.133, -0.05, 0, 0, ns);
        break;
      case 'tolle':
        sides(0.1, { c: dk, d: 0.2 }); back(0.15, { c: dk, jag: false });
        if (!covered) {
          for (let k = 0; k < 5; k++) { const h = 0.05 + k * 0.022; B(k % 2 ? hc : lt, 0.25 - k * 0.012, h, 0.07, 0, H0 + h / 2 - 0.01, -0.12 + k * 0.06, -0.25 - k * 0.06); }
          B(lt, 0.2, 0.05, 0.06, 0.01, H0 + 0.13, 0.13, -0.6, 0, 0.05);
        } else fringe(0.03, { n: 5 });
        break;
      case 'zurueck':
        if (!covered) { B(hc, 0.278, 0.045, 0.29, 0, H0 + 0.008, -0.006); for (let k = -3; k <= 3; k++) B(k % 2 ? lt : dk, 0.012, 0.006, 0.27, k * 0.035, H0 + 0.032, -0.01, 0, 0, 0, ns); }
        sides(0.12, { noBurn: false }); back(0.2, { jag: false });
        B(hc, 0.24, 0.03, 0.03, 0, H0 - 0.005, 0.128, -0.5);
        break;
      case 'wuschel':
        crown(0.06, { n: 26, messy: 0.05 }); sides(0.15, { strands: true }); back(0.19);
        for (let k = 0; k < 7; k++) B(col(), 0.045, 0.06 + rnd() * 0.05, 0.035, -0.12 + k * 0.04, H0 - 0.035, 0.135, -0.15, 0, (rnd() - 0.5) * 0.7, ns);
        break;
      case 'stachel':
        sides(0.08); back(0.12);
        if (!covered) {
          B(hc, 0.27, 0.035, 0.28, 0, H0 + 0.01, 0);
          for (let i = 0; i < 18; i++) {
            const a = i * 2.39, r = 0.025 + Math.sqrt(i / 18) * 0.105, x = Math.cos(a) * r, z = Math.sin(a) * r - 0.01;
            const c = part(cone, i % 3 ? hc : lt, 0.032, 0.09 + rnd() * 0.05, 0.032, x, H0 + 0.07, z, head); c.rotation.set(z * 3.2, 0, -x * 3.2);
          }
        } else fringe(0.035);
        break;
      case 'undercut':
        B(dk, 0.258, 0.11, 0.268, 0, 0.235, 0, 0, 0, 0, ns);
        if (!covered) {
          B(hc, 0.21, 0.07, 0.29, 0.015, H0 + 0.03, 0.005, 0, 0, -0.06);
          for (let k = 0; k < 6; k++) B(col(), 0.05, 0.03, 0.26, -0.07 + k * 0.03, H0 + 0.07, 0.01, 0, 0, -0.15, ns);
          B(hc, 0.06, 0.14, 0.2, 0.135, 0.25, 0.04, 0, 0, -0.35);
        }
        break;
      case 'irokese':
        B(dk, 0.26, 0.012, 0.27, 0, H0, 0, 0, 0, 0, ns); for (const s of [-1, 1]) B(dk, 0.006, 0.1, 0.2, s * 0.127, 0.245, -0.03, 0, 0, 0, ns);
        if (!covered) for (let i = 0; i < 8; i++) { const h = 0.16 - Math.abs(i - 3) * 0.018; B(i % 2 ? hc : lt, 0.045, h, 0.05, 0, H0 + h / 2, 0.12 - i * 0.036, -0.25 + i * 0.07); }
        else B(hc, 0.05, 0.14, 0.05, 0, 0.2, -0.145);
        break;
      case 'kurzlocken':
        for (const s of [-1, 1]) { B(dk, 0.01, 0.06, 0.21, s * 0.129, 0.26, -0.03, 0, 0, 0, ns); B(fadeC, 0.008, 0.05, 0.2, s * 0.127, 0.2, -0.04, 0, 0, 0, ns); }
        B(dk, 0.258, 0.08, 0.01, 0, 0.25, -0.132, 0, 0, 0, ns);
        if (!covered) { B(hc, 0.25, 0.04, 0.26, 0, H0 + 0.005, 0); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { if (i * i + j * j > 11) continue; curl(i * 0.036 + (rnd() - 0.5) * 0.01, H0 + 0.035 + rnd() * 0.012, j * 0.037, 0.026); } }
        for (let k = -2; k <= 2; k++) curl(k * 0.045, 0.285, 0.128, 0.022);
        break;
      case 'locken':
        crown(0.04, { n: 0 }); B(hc, 0.282, 0.2, 0.05, 0, 0.2, -0.13);
        if (!covered) for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { if (i * i + j * j > 12) continue; curl(i * 0.04, H0 + 0.035 + (3 - Math.abs(i)) * 0.004, j * 0.042, 0.032); }
        for (let k = -3; k <= 3; k++) curl(k * 0.04, 0.275, 0.128, 0.026);
        for (let i = 0; i < 12; i++) {
          const a = Math.PI * 0.42 + i * (Math.PI * 1.16 / 11), x = Math.sin(a) * 0.145, z = Math.cos(a) * 0.145 - 0.015;
          for (let k = 0; k < 5; k++) curl(x + Math.cos(k * 2) * 0.008, 0.265 - k * 0.05, z + Math.sin(k * 2) * 0.008, 0.032 - k * 0.002);
        }
        break;
      case 'wellig':
        crown(0.05); fringe(0.035, { n: 5 });
        for (let k = 0; k < 7; k++) B(k % 2 ? hc : dk, 0.284, 0.065, 0.05, (k % 2 ? 1 : -1) * 0.012, 0.29 - k * 0.058, -0.14 - (k % 2) * 0.01);
        for (const s of [-1, 1]) for (let k = 0; k < 6; k++) B(k % 2 ? hc : dk, 0.04, 0.065, 0.2, s * (0.14 + (k % 2) * 0.012), 0.28 - k * 0.058, -0.03);
        break;
      case 'lang':
        crown(0.05, { sweep: 0 }); partLine(0, 0.22);
        back(0.48); sides(0.34, { noBurn: true, strands: true });
        for (const s of [-1, 1]) { B(hc, 0.06, 0.24, 0.05, s * 0.115, 0.0, 0.085, 0, 0, s * 0.05); B(dk, 0.03, 0.2, 0.045, s * 0.09, -0.02, 0.1, 0, 0, s * 0.08, ns); }
        for (const s of [-1, 1]) B(hc, 0.08, 0.1, 0.035, s * 0.08, 0.25, 0.135, -0.08, 0, s * 0.6, ns);
        break;
      case 'bob':
        crown(0.06); back(0.25, { jag: false }); sides(0.26, { d: 0.235, noBurn: true });
        for (const s of [-1, 1]) B(dk, 0.05, 0.035, 0.235, s * 0.13, 0.045, -0.02, 0, 0, s * -0.4, ns);
        fringe(0.065, { n: 8 });
        break;
      case 'wolfcut':
        crown(0.06, { n: 24, messy: 0.04 }); fringe(0.07, { n: 7 });
        for (let k = 0; k < 3; k++) back(0.14 + k * 0.08, { w: 0.284 - k * 0.03 });
        sides(0.18, { strands: true, noBurn: true });
        break;
      case 'mullet':
        crown(0.045); sides(0.1, { c: dk }); fringe(0.035);
        B(hc, 0.24, 0.32, 0.05, 0, 0.16, -0.14); for (let k = 0; k < 5; k++) B(col(), 0.05, 0.06, 0.05, -0.1 + k * 0.05, -0.01, -0.145, 0, 0, (rnd() - 0.5) * 0.4, ns);
        break;
      case 'emo':
        crown(0.05, { yaw: -0.5 }); back(0.22); sides(0.18, { strands: true });
        B(hc, 0.2, 0.17, 0.04, 0.03, 0.2, 0.137, -0.05, 0, -0.2); B(dk, 0.06, 0.15, 0.042, 0.09, 0.17, 0.14, -0.05, 0, -0.15, ns);
        break;
      case 'zopf':
        crown(0.04, { n: 8, sweep: 0 }); sides(0.13, { noBurn: true }); back(0.15, { jag: false }); fringe(0.03, { n: 5 });
        tie(0, 0.2, -0.165); tail(0, 0.15, -0.18, 6, 0.07, [0, -0.055, -0.006]);
        break;
      case 'hoherzopf':
        crown(0.04, { n: 8 }); sides(0.13, { noBurn: true }); back(0.15, { jag: false });
        if (!covered) { tie(0, H0 + 0.04, -0.12); tail(0, H0 + 0.02, -0.16, 7, 0.07, [0, -0.05, -0.012]); } else { tie(0, 0.2, -0.165); tail(0, 0.15, -0.18, 6, 0.07, [0, -0.055, -0.006]); }
        break;
      case 'flechtzopf':
        crown(0.04, { n: 8 }); sides(0.13, { noBurn: true }); back(0.16, { jag: false }); fringe(0.03, { n: 5 });
        tail(0, 0.16, -0.17, 10, 0.065, [0, -0.052, -0.004], true); tie(0, 0.16 - 0.052 * 10 + 0.04, -0.17 - 0.04);
        break;
      case 'zoepfe':
        crown(0.04, { n: 8 }); partLine(0, 0.22); back(0.13); fringe(0.035, { n: 6 });
        for (const s of [-1, 1]) { tail(s * 0.145, 0.19, 0.0, 7, 0.055, [s * 0.004, -0.048, 0], true); tie(s * 0.15, 0.19 - 7 * 0.048 + 0.04, 0, '#2a6ac0'); }
        break;
      case 'dutt':
        crown(0.04, { n: 8 }); sides(0.12, { noBurn: true }); back(0.15, { jag: false }); fringe(0.03, { n: 5 });
        S(hc, 0.085, 0.075, 0.085, 0, covered ? 0.2 : H0 + 0.07, covered ? -0.17 : -0.09);
        for (let k = 0; k < 6; k++) { const a = k * 1.05; B(dk, 0.03, 0.02, 0.07, Math.cos(a) * 0.05, (covered ? 0.2 : H0 + 0.07) + 0.03, (covered ? -0.17 : -0.09) + Math.sin(a) * 0.05, 0, a, 0.4, ns); }
        break;
      case 'doppeldutt':
        crown(0.04, { n: 8 }); partLine(0, 0.22); sides(0.12, { noBurn: true }); back(0.15); fringe(0.035, { n: 6 });
        for (const s of [-1, 1]) { S(hc, 0.065, 0.06, 0.065, s * 0.1, covered ? 0.24 : H0 + 0.05, -0.04); S(dk, 0.04, 0.035, 0.04, s * 0.1, (covered ? 0.24 : H0 + 0.05) + 0.04, -0.04); }
        break;
      case 'manbun':
        B(dk, 0.258, 0.1, 0.268, 0, 0.24, 0, 0, 0, 0, ns);
        if (!covered) { B(hc, 0.23, 0.045, 0.28, 0, H0 + 0.012, -0.004); for (let k = -2; k <= 2; k++) B(lt, 0.012, 0.006, 0.26, k * 0.04, H0 + 0.036, -0.01, 0, 0, 0, ns); }
        S(hc, 0.06, 0.055, 0.06, 0, covered ? 0.21 : H0 + 0.03, covered ? -0.16 : -0.13); tie(0, (covered ? 0.21 : H0 + 0.03) - 0.01, covered ? -0.13 : -0.1, dk);
        break;
      case 'cornrows':
        B(dk, 0.258, 0.012, 0.268, 0, H0, 0, 0, 0, 0, ns);
        for (let k = -3; k <= 3; k++) { const m = B(k % 2 ? hc : lt, 0.022, 0.02, 0.29, k * 0.036, H0 + 0.01, -0.005, 0, 0, 0); m.rotation.z = 0; for (let j = 0; j < 6; j++) B(dk, 0.024, 0.008, 0.006, k * 0.036, H0 + 0.02, -0.12 + j * 0.05, 0, 0, 0, ns); }
        for (let k = -3; k <= 3; k++) B(k % 2 ? hc : dk, 0.022, 0.16, 0.022, k * 0.036, 0.2, -0.142, 0.1);
        break;
      case 'twists':
        crown(0.035, { n: 0 }); sides(0.1, { noBurn: true }); back(0.13, { jag: false });
        if (!covered) for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 0.02 + Math.sqrt(i / 26) * 0.11, x = Math.cos(a) * r, z = Math.sin(a) * r - 0.01; const c = part(cyl, i % 2 ? hc : dk, 0.02, 0.085, 0.02, x, H0 + 0.06, z, head); c.rotation.set(z * 2.5, 0, -x * 2.5); }
        for (let k = -3; k <= 3; k++) { const c = part(cyl, k % 2 ? hc : dk, 0.02, 0.07, 0.02, k * 0.036, 0.275, 0.13, head); c.rotation.x = 0.6; }
        break;
      case 'dreads':
        crown(0.045, { n: 0 });
        for (let i = 0; i < 16; i++) {
          const a = Math.PI * 0.38 + i * (Math.PI * 1.24 / 15), x = Math.sin(a) * 0.148, z = Math.cos(a) * 0.148 - 0.015, len = 0.26 + rnd() * 0.12;
          const d = part(cyl, i % 3 === 0 ? lt : i % 2 ? hc : dk, 0.024, len, 0.024, x * 1.04, 0.29 - len / 2, z * 1.04, head); d.rotation.set(-z * 0.5, 0, x * 0.5);
          part(sph, dk, 0.026, 0.03, 0.026, x * 1.04 + x * 0.5 * len / 2 * -0.0, 0.29 - len, z * 1.04, head, ns);
        }
        if (!covered) for (let i = 0; i < 9; i++) { const a = i * 0.7; B(i % 2 ? hc : dk, 0.03, 0.025, 0.13, Math.cos(a) * 0.06, H0 + 0.045, Math.sin(a) * 0.06, 0, a, 0); }
        break;
      default: // Glatze: nur ein kleiner Glanzpunkt
        part(box, shade(A.skin, 1.12), 0.06, 0.004, 0.06, -0.03, 0.296, 0.02, head, ns);
    }
  }
  function patt(g, w, h, d, y, kind, s) {
    const c0 = L.mat; const pcs = [];
    if (kind === 'camo') for (let k = 0; k < 5; k++) { const yy = y + (k / 4 - 0.5) * h * 0.8, ww = w * (0.35 + ((k * 37 + (s > 0 ? 11 : 0)) % 5) * 0.08); pcs.push(part(G().box, k % 2 ? '#3a4a2a' : '#6a5a3a', ww, h * 0.14, d * 1.03, ((k * 13) % 3 - 1) * w * 0.2, yy, 0, g, { noShadow: true })); }
    else { for (let k = 0; k < 4; k++) part(G().box, '#1a1a1a', w * 1.03, 0.012, d * 1.03, 0, y + (k / 3 - 0.5) * h * 0.85, 0, g, { noShadow: true }); for (const xx of [-0.3, 0.3]) part(G().box, '#1a1a1a', 0.012, h, d * 1.03, xx * w, y, 0, g, { noShadow: true }); }
    return pcs;
  }
  L.buildHuman = function (app, force) {
    const A = Object.assign({}, L.DEFAULT_CHAR, app || {});
    const bw = { duenn: 0.75, schmal: 0.87, normal: 1, kraeftig: 1.2, muskuloes: 1.32, extrem: 1.8 }[A.build] || 1;
    const hs = { sehr_klein: 0.85, klein: 0.92, mittel: 1, gross: 1.08, sehr_gross: 1.15 }[A.height] || 1;
    const root = new T.Group(), body = grp(root), hips = grp(body, 0, 0.95, 0);
    const box = G().box, sph = G().sph, cyl = G().cyl, cone = G().cone;
    const skin = A.skin, hc = A.hairColor, tc = A.topColor, pc = A.pantsColor, sc = A.shoes, ns = { noShadow: true };
    const legs = [], arms = [];

    // ---- Beine, Hose, Schuhe ----
    for (const s of [-1, 1]) {
      const leg = grp(hips, s * 0.11 * bw, 0, 0);
      const PT = A.pants, baggy = PT === 'baggy' || PT === 'baggycargo', skinny = PT === 'skinny';
      const lw = baggy ? 1.5 : skinny ? 0.86 : 1;
      part(box, PT === 'rock' ? skin : pc, 0.16 * bw * lw, 0.46, 0.17 * bw * lw, 0, -0.23, 0, leg);
      if (PT === 'camo' || PT === 'karo') patt(leg, 0.16 * bw, 0.46, 0.17 * bw, -0.23, PT, s);
      if (PT === 'baggycargo') part(box, shade(pc, 0.72), 0.035, 0.14, 0.12, s * 0.108 * bw, -0.27, 0, leg);
      if (baggy) for (let k = 0; k < 3; k++) part(box, shade(pc, 0.82), 0.244 * bw, 0.012, 0.258 * bw, 0, -0.08 - k * 0.13, 0, leg, ns);
      if (A.pants === 'cargo') part(box, shade(pc, 0.72), 0.03, 0.12, 0.1, s * 0.085 * bw, -0.26, 0, leg);
      if (A.pants === 'jogging') part(box, '#f2f2f2', 0.012, 0.46, 0.02, s * 0.081 * bw, -0.23, 0, leg, ns);
      if (A.pants === 'anzughose') part(box, shade(pc, 0.7), 0.008, 0.46, 0.005, 0, -0.23, 0.086 * bw, leg, ns);
      const knee = grp(leg, 0, -0.46, 0);
      const shortP = A.pants === 'kurz' || A.pants === 'rock';
      part(box, shortP ? skin : pc, 0.14 * bw * lw, 0.44, 0.15 * bw * lw, 0, -0.22, 0, knee);
      if (A.pants === 'camo' || A.pants === 'karo') patt(knee, 0.14 * bw, 0.44, 0.15 * bw, -0.22, A.pants, s);
      if (A.pants === 'cargoshorts') { part(box, skin, 0.13 * bw, 0.3, 0.14 * bw, 0, -0.29, 0, knee); part(box, pc, 0.18 * bw, 0.16, 0.19 * bw, 0, -0.06, 0, knee); part(box, shade(pc, 0.72), 0.03, 0.08, 0.09, s * 0.095 * bw, -0.06, 0, knee); }
      if (baggy) { part(box, shade(pc, 0.85), 0.25 * bw, 0.08, 0.27 * bw, 0, -0.36, 0.01, knee); part(box, pc, 0.24 * bw, 0.06, 0.28 * bw, 0, -0.43, 0.025, knee); part(box, shade(pc, 0.8), 0.215 * bw, 0.012, 0.23 * bw, 0, -0.18, 0, knee, ns); part(box, shade(pc, 0.8), 0.215 * bw, 0.012, 0.23 * bw, 0, -0.28, 0, knee, ns); }
      if (A.pants === 'schlag') part(box, pc, 0.21 * bw, 0.14, 0.22 * bw, 0, -0.38, 0.01, knee);
      if (A.pants === 'kurz') part(box, pc, 0.15 * bw, 0.06, 0.16 * bw, 0, -0.01, 0, knee);
      if (A.pants === 'jogging') { part(box, shade(pc, 0.8), 0.15 * bw, 0.05, 0.16 * bw, 0, -0.41, 0, knee); part(box, '#f2f2f2', 0.012, 0.36, 0.02, s * 0.071 * bw, -0.2, 0, knee, ns); }
      if (A.pants === 'cargo') part(box, shade(pc, 0.72), 0.03, 0.1, 0.09, s * 0.075 * bw, -0.15, 0, knee);
      if (A.pants === 'zerrissen') { part(box, skin, 0.08, 0.05, 0.01, 0.01, -0.03, 0.077 * bw, knee, ns); part(box, skin, 0.05, 0.03, 0.01, -0.02, 0.18, 0.086 * bw, leg, ns); }
      const st = A.shoeType;
      if (st === 'barfuss') part(box, skin, 0.13 * bw, 0.07, 0.24, 0, -0.475, 0.05, knee);
      else if (st === 'sandale') { part(box, skin, 0.13 * bw, 0.06, 0.23, 0, -0.47, 0.05, knee); part(box, sc, 0.15 * bw, 0.025, 0.26, 0, -0.505, 0.05, knee); part(box, sc, 0.14 * bw, 0.02, 0.03, 0, -0.455, 0.09, knee, ns); }
      else if (st === 'stiefel') { part(box, sc, 0.155 * bw, 0.2, 0.17 * bw, 0, -0.39, 0, knee); part(box, sc, 0.15 * bw, 0.1, 0.28, 0, -0.47, 0.05, knee); part(box, shade(sc, 0.6), 0.16 * bw, 0.03, 0.29, 0, -0.51, 0.05, knee); }
      else if (st === 'hightop') { part(box, sc, 0.155 * bw, 0.16, 0.18 * bw, 0, -0.41, 0.01, knee); part(box, sc, 0.15 * bw, 0.1, 0.27, 0, -0.47, 0.05, knee); part(box, '#f2f2f2', 0.16 * bw, 0.03, 0.28, 0, -0.51, 0.05, knee); }
      else if (st === 'chunky') { part(box, sc, 0.16 * bw, 0.11, 0.29, 0, -0.46, 0.05, knee); part(box, '#f2f2f2', 0.175 * bw, 0.07, 0.31, 0, -0.52, 0.05, knee); part(box, shade(sc, 0.7), 0.165 * bw, 0.02, 0.1, 0, -0.42, 0.12, knee, ns); }
      else if (st === 'skate') { part(box, sc, 0.165 * bw, 0.09, 0.28, 0, -0.475, 0.05, knee); part(box, '#f2f2f2', 0.17 * bw, 0.035, 0.29, 0, -0.515, 0.05, knee); part(box, '#f2f2f2', 0.168 * bw, 0.02, 0.15, 0, -0.45, 0.0, knee, ns); }
      else if (st === 'lackschuh') { part(box, sc, 0.14 * bw, 0.08, 0.27, 0, -0.48, 0.05, knee); part(box, '#ffffff', 0.05, 0.01, 0.06, 0.02, -0.438, 0.12, knee, { basic: true, noShadow: true, opacity: 0.35 }); }
      else { part(box, sc, 0.15 * bw, 0.1, 0.27, 0, -0.47, 0.05, knee); part(box, '#f2f2f2', 0.16 * bw, 0.03, 0.28, 0, -0.51, 0.05, knee); }
      legs.push({ leg, knee });
    }

    if (A.pants === 'baggy' || A.pants === 'baggycargo') { part(box, pc, 0.48 * bw, 0.2, 0.26 * bw, 0, -0.06, 0, hips); part(box, '#f2f2f2', 0.43 * bw, 0.03, 0.24 * bw, 0, 0.035, 0, hips, ns); for (let k = -2; k <= 2; k++) part(box, '#2a6ac0', 0.02, 0.031, 0.245 * bw, k * 0.07 * bw, 0.035, 0, hips, ns); }
    if (A.pants === 'rock') { part(box, pc, 0.44 * bw, 0.32, 0.27 * bw, 0, -0.14, 0, hips); part(box, shade(pc, 0.8), 0.46 * bw, 0.04, 0.29 * bw, 0, -0.29, 0, hips); for (let k = -2; k <= 2; k++) part(box, shade(pc, 0.8), 0.01, 0.3, 0.275 * bw, k * 0.08 * bw, -0.14, 0, hips, ns); }
    // ---- Oberkörper ----
    const torso = grp(hips);
    const TP = A.top, fz = 0.126 * bw;
    const coat = TP === 'lederjacke' ? shade(tc, 0.85) : tc;
    const shirtUnder = '#e8e2d4';
    const big = TP === 'oversize' ? 1.12 : TP === 'puffer' ? 1.16 : 1;
    part(box, TP === 'weste' ? shirtUnder : coat, 0.44 * bw * big, TP === 'oversize' ? 0.68 : 0.6, 0.25 * bw * big, 0, TP === 'oversize' ? 0.27 : 0.31, 0, torso);
    part(box, '#1c1c1c', 0.45 * bw, 0.06, 0.26 * bw, 0, 0.03, 0, torso);
    if (A.build === 'muskuloes' && (TP === 'tanktop' || TP === 'tshirt' || TP === 'trikot')) for (const s of [-1, 1]) part(box, shade(coat, 0.85), 0.17 * bw, 0.1, 0.01, s * 0.1 * bw, 0.47, fz + 0.002, torso, ns);
    switch (TP) {
      case 'tshirt': part(box, shade(tc, 0.8), 0.14, 0.03, 0.01, 0, 0.59, fz + 0.002, torso, ns); break;
      case 'oversize':
        part(box, shade(tc, 0.8), 0.16, 0.03, 0.01, 0, 0.59, fz * 1.12 + 0.002, torso, ns);
        part(box, shade(tc, 1.2), 0.16, 0.14, 0.01, 0, 0.38, fz * 1.12 + 0.003, torso, ns);
        part(box, shade(tc, 0.7), 0.1, 0.06, 0.012, 0, 0.38, fz * 1.12 + 0.005, torso, ns);
        break;
      case 'polo':
        for (const s of [-1, 1]) { const c = part(box, shade(tc, 0.85), 0.09, 0.05, 0.02, s * 0.045, 0.59, fz + 0.005, torso, ns); c.rotation.z = s * 0.45; }
        for (let k = 0; k < 2; k++) part(box, '#f2f2f2', 0.014, 0.014, 0.01, 0, 0.53 - k * 0.06, fz + 0.004, torso, ns);
        part(box, '#f2f2f2', 0.04, 0.03, 0.006, 0.09 * bw, 0.47, fz + 0.003, torso, ns);
        break;
      case 'flanell':
        for (let k = 0; k < 5; k++) part(box, shade(tc, 0.6), 0.442 * bw, 0.025, 0.252 * bw, 0, 0.1 + k * 0.11, 0, torso, ns);
        for (let k = -2; k <= 2; k++) part(box, shade(tc, 0.6), 0.025, 0.6, 0.252 * bw, k * 0.085 * bw, 0.31, 0, torso, ns);
        for (const s of [-1, 1]) { const c = part(box, shade(tc, 1.15), 0.08, 0.05, 0.02, s * 0.04, 0.58, fz + 0.005, torso, ns); c.rotation.z = s * 0.5; }
        for (let k = 0; k < 4; k++) part(box, '#e8e2d4', 0.015, 0.015, 0.01, 0, 0.5 - k * 0.11, fz + 0.006, torso, ns);
        break;
      case 'trainingsjacke':
        part(box, '#c8c8c8', 0.012, 0.56, 0.01, 0, 0.32, fz + 0.002, torso, ns);
        part(box, shade(tc, 0.8), 0.2, 0.06, 0.27 * bw, 0, 0.6, 0, torso);
        for (const s of [-1, 1]) part(box, '#f2f2f2', 0.015, 0.6, 0.255 * bw, s * 0.205 * bw, 0.31, 0, torso, ns);
        break;
      case 'puffer':
        for (let k = 0; k < 5; k++) part(box, shade(tc, 0.78), 0.45 * bw * big, 0.015, 0.255 * bw * big, 0, 0.08 + k * 0.12, 0, torso, ns);
        part(box, shade(tc, 0.9), 0.3, 0.1, 0.3 * bw, 0, 0.62, 0, torso);
        part(box, '#c8c8c8', 0.012, 0.56, 0.01, 0, 0.32, fz * 1.16 + 0.003, torso, ns);
        break;
      case 'mantel':
        part(box, tc, 0.46 * bw, 0.42, 0.27 * bw, 0, -0.2, 0, hips);
        for (const s of [-1, 1]) { const l = part(box, shade(tc, 0.8), 0.07, 0.3, 0.012, s * 0.08, 0.45, fz + 0.005, torso, ns); l.rotation.z = s * 0.3; }
        for (let k = 0; k < 3; k++) for (const s of [-1, 1]) part(box, '#1a1a1a', 0.018, 0.018, 0.01, s * 0.06, 0.32 - k * 0.12, fz + 0.004, torso, ns);
        part(box, shade(tc, 0.7), 0.46 * bw, 0.04, 0.28 * bw, 0, 0.12, 0, torso);
        break;
      case 'tanktop':
        for (const s of [-1, 1]) part(box, skin, 0.1 * bw, 0.09, 0.26 * bw, s * 0.17 * bw, 0.565, 0, torso);
        part(box, skin, 0.12, 0.08, 0.01, 0, 0.56, fz + 0.002, torso, ns);
        break;
      case 'hemd':
        for (const s of [-1, 1]) { const c = part(box, shade(tc, 1.15), 0.08, 0.05, 0.02, s * 0.04, 0.58, fz + 0.005, torso, ns); c.rotation.z = s * 0.5; }
        for (let k = 0; k < 4; k++) part(box, '#f2f2f2', 0.015, 0.015, 0.01, 0, 0.5 - k * 0.11, fz + 0.004, torso, ns);
        part(box, shade(tc, 0.75), 0.008, 0.52, 0.006, 0, 0.32, fz + 0.002, torso, ns);
        break;
      case 'pullover':
        part(box, shade(tc, 0.75), 0.16, 0.035, 0.01, 0, 0.6, fz + 0.002, torso, ns);
        part(box, shade(tc, 0.75), 0.45 * bw, 0.06, 0.26 * bw, 0, 0.06, 0, torso);
        for (let k = -2; k <= 2; k++) part(box, shade(tc, 0.88), 0.012, 0.4, 0.004, k * 0.06 * bw, 0.33, fz + 0.002, torso, ns);
        break;
      case 'hoodie':
        part(box, shade(tc, 0.85), 0.3, 0.2, 0.12, 0, 0.62, -0.16 * bw, torso);
        part(box, shade(tc, 0.7), 0.24 * bw, 0.14, 0.02, 0, 0.18, fz + 0.002, torso);
        for (const s of [-1, 1]) part(box, '#f2f2f2', 0.008, 0.1, 0.008, s * 0.04, 0.52, fz + 0.006, torso, ns);
        break;
      case 'jacke':
        part(box, shade(tc, 0.6), 0.02, 0.56, 0.01, 0, 0.32, fz + 0.002, torso, ns);
        part(box, shade(tc, 0.8), 0.46 * bw, 0.07, 0.27 * bw, 0, 0.6, 0, torso);
        for (const s of [-1, 1]) part(box, shade(tc, 0.7), 0.08, 0.06, 0.01, s * 0.12 * bw, 0.2, fz + 0.003, torso, ns);
        break;
      case 'lederjacke':
        for (const s of [-1, 1]) { const l = part(box, shade(coat, 0.7), 0.1, 0.22, 0.015, s * 0.07, 0.5, fz + 0.004, torso, ns); l.rotation.z = s * 0.35; }
        { const z = part(box, '#c8c8c8', 0.01, 0.45, 0.008, 0.03, 0.3, fz + 0.006, torso, ns); z.rotation.z = 0.12; }
        break;
      case 'regenjacke':
        part(box, shade(tc, 0.85), 0.3, 0.1, 0.28 * bw, 0, 0.62, 0, torso);
        part(box, shade(tc, 0.6), 0.02, 0.5, 0.01, 0, 0.34, fz + 0.002, torso, ns);
        for (const s of [-1, 1]) { part(box, shade(tc, 0.75), 0.1, 0.08, 0.012, s * 0.12 * bw, 0.18, fz + 0.004, torso, ns); part(box, '#f2f2f2', 0.008, 0.1, 0.008, s * 0.04, 0.55, fz + 0.008, torso, ns); }
        break;
      case 'weste':
        for (const s of [-1, 1]) part(box, tc, 0.19 * bw, 0.55, 0.27 * bw, s * 0.125 * bw, 0.32, 0, torso);
        part(box, tc, 0.44 * bw, 0.55, 0.02, 0, 0.32, -0.125 * bw, torso);
        for (let k = 0; k < 3; k++) part(box, '#d8b46a', 0.015, 0.015, 0.01, 0.035, 0.42 - k * 0.1, fz + 0.012, torso, ns);
        break;
      case 'anzug':
        part(box, shirtUnder, 0.12, 0.3, 0.01, 0, 0.45, fz + 0.002, torso, ns);
        part(box, '#8a1a1a', 0.04, 0.28, 0.012, 0, 0.44, fz + 0.006, torso, ns);
        for (const s of [-1, 1]) { const l = part(box, shade(tc, 0.75), 0.06, 0.26, 0.012, s * 0.08, 0.46, fz + 0.005, torso, ns); l.rotation.z = s * 0.3; }
        for (let k = 0; k < 2; k++) part(box, '#1a1a1a', 0.015, 0.015, 0.01, 0.03, 0.22 - k * 0.08, fz + 0.004, torso, ns);
        break;
      case 'trikot':
        for (const s of [-1, 1]) part(box, '#f2f2f2', 0.035, 0.6, 0.256 * bw, s * 0.16 * bw, 0.31, 0, torso, ns);
        part(box, '#f2f2f2', 0.06, 0.12, 0.01, -0.035, 0.38, fz + 0.003, torso, ns);
        part(box, '#f2f2f2', 0.06, 0.12, 0.01, 0.045, 0.38, fz + 0.003, torso, ns);
        part(box, tc, 0.025, 0.08, 0.012, 0.045, 0.38, fz + 0.006, torso, ns);
        break;
      case 'kittel':
        part(box, tc, 0.46 * bw, 0.3, 0.27 * bw, 0, -0.13, 0, hips);
        part(box, shade(tc, 0.8), 0.015, 0.8, 0.006, 0, 0.17, fz + 0.004, torso, ns);
        for (let k = 0; k < 4; k++) part(box, shade(tc, 0.6), 0.016, 0.016, 0.01, 0.025, 0.5 - k * 0.14, fz + 0.006, torso, ns);
        for (const s of [-1, 1]) part(box, shade(tc, 0.85), 0.09, 0.07, 0.01, s * 0.12 * bw, 0.15, fz + 0.004, torso, ns);
        break;
    }

    if (A.pants === 'latzhose') {
      part(box, pc, 0.26 * bw, 0.3, 0.02, 0, 0.2, fz + 0.012, torso);
      part(box, shade(pc, 0.75), 0.1, 0.07, 0.01, 0, 0.24, fz + 0.024, torso, ns);
      for (const s of [-1, 1]) { part(box, pc, 0.045, 0.32, 0.02, s * 0.1 * bw, 0.46, fz + 0.012, torso); part(box, pc, 0.045, 0.62, 0.02, s * 0.1 * bw, 0.31, -0.126 * bw - 0.01, torso); part(box, '#d8b46a', 0.03, 0.03, 0.01, s * 0.1 * bw, 0.34, fz + 0.024, torso, ns); }
      part(box, pc, 0.45 * bw, 0.1, 0.26 * bw, 0, 0.06, 0, torso);
    }
    // ---- Arme mit passenden Ärmeln ----
    const sleeve = { tshirt: 'short', trikot: 'short', tanktop: 'none', weste: 'short', oversize: 'short', polo: 'short' }[TP] || 'long';
    const slc = TP === 'weste' ? shirtUnder : coat;
    let hand = null;
    for (const s of [-1, 1]) {
      const arm = grp(torso, s * (0.22 * bw + 0.06), 0.55, 0);
      if (sleeve === 'long') part(box, slc, 0.12 * bw, 0.32, 0.13 * bw, 0, -0.16, 0, arm);
      else if (sleeve === 'short') { part(box, slc, (TP === 'oversize' ? 0.16 : 0.125) * bw, TP === 'oversize' ? 0.27 : 0.15, (TP === 'oversize' ? 0.17 : 0.135) * bw, 0, TP === 'oversize' ? -0.12 : -0.075, 0, arm); part(box, skin, 0.105 * bw, 0.18, 0.115 * bw, 0, -0.23, 0, arm); }
      else part(box, skin, 0.105 * bw, 0.32, 0.115 * bw, 0, -0.16, 0, arm);
      const elbow = grp(arm, 0, -0.32, 0);
      part(box, sleeve === 'long' ? slc : skin, 0.11 * bw, 0.3, 0.12 * bw, 0, -0.15, 0, elbow);
      if (sleeve === 'long' && (TP === 'pullover' || TP === 'hoodie' || TP === 'regenjacke' || TP === 'trainingsjacke')) part(box, shade(slc, 0.75), 0.115 * bw, 0.04, 0.125 * bw, 0, -0.28, 0, elbow);
      if (TP === 'trainingsjacke') { part(box, '#f2f2f2', 0.016, 0.32, 0.13 * bw, s * 0.062 * bw, -0.16, 0, arm, ns); part(box, '#f2f2f2', 0.016, 0.26, 0.125 * bw, s * 0.057 * bw, -0.13, 0, elbow, ns); }
      if (TP === 'puffer') { part(box, slc, 0.15 * bw, 0.3, 0.16 * bw, 0, -0.16, 0, arm); for (let k = 0; k < 3; k++) part(box, shade(slc, 0.78), 0.155 * bw, 0.012, 0.165 * bw, 0, -0.05 - k * 0.1, 0, arm, ns); }
      if (TP === 'flanell') for (let k = 0; k < 3; k++) part(box, shade(slc, 0.6), 0.123 * bw, 0.02, 0.133 * bw, 0, -0.06 - k * 0.1, 0, arm, ns);
      part(box, skin, 0.09, 0.1, 0.1, 0, -0.34, 0, elbow);
      arms.push({ arm, elbow });
      if (s === -1) hand = grp(elbow, 0, -0.36, 0.03);
    }

    // extremer Muskel-Körperbau: Bizeps, Schultern, Brust, Nacken, Bauchmuskeln
    if (A.build === 'extrem') {
      for (const a of arms) {
        part(sph, sleeve === 'long' ? slc : skin, 0.11, 0.13, 0.12, 0, -0.14, 0.05, a.arm);
        part(sph, sleeve === 'long' ? slc : skin, 0.13, 0.12, 0.13, 0, -0.02, 0, a.arm);
        part(sph, skin, 0.09, 0.12, 0.09, 0, -0.08, 0.03, a.elbow);
      }
      const chest = TP === 'tanktop' ? coat : coat;
      for (const s2 of [-1, 1]) {
        part(sph, chest, 0.17 * bw * 0.6, 0.12, 0.08, s2 * 0.1 * bw, 0.45, fz + 0.02, torso);
        part(sph, skin, 0.09, 0.07, 0.12, s2 * 0.13 * bw, 0.62, -0.02, torso);
      }
      if (TP === 'tanktop') for (let k = 0; k < 3; k++) for (const s2 of [-1, 1]) part(box, shade(coat, 0.8), 0.07, 0.05, 0.02, s2 * 0.045, 0.28 - k * 0.08, fz + 0.012, torso, { noShadow: true });
    }
    // ---- Kopf und Gesicht ----
    const neck = grp(torso, 0, 0.62, 0);
    part(box, skin, 0.1, 0.08, 0.1, 0, 0.02, 0, neck);
    const head = grp(neck, 0, 0.04, 0);
    part(box, skin, 0.25, 0.29, 0.26, 0, 0.15, 0, head);
    for (const s of [-1, 1]) part(box, shade(skin, 0.9), 0.025, 0.06, 0.05, s * 0.135, 0.16, -0.01, head, ns);
    const fz2 = 0.131;
    for (const s of [-1, 1]) {
      part(box, '#f4f4f0', 0.06, 0.04, 0.01, s * 0.058, 0.18, fz2, head, ns);
      part(box, A.eyes, 0.03, 0.034, 0.012, s * 0.058, 0.18, fz2 + 0.004, head, ns);
      part(box, '#0a0a0a', 0.012, 0.016, 0.013, s * 0.058, 0.18, fz2 + 0.006, head, ns);
      const b = A.brows;
      const bh = { dick: 0.03, duenn: 0.008, buschig: 0.036 }[b] || 0.016, bwid = b === 'buschig' ? 0.082 : 0.07;
      const by = b === 'hoch' ? 0.237 : b === 'gebogen' ? 0.225 : 0.218;
      const br = part(box, b === 'buschig' ? shade(hc, 0.85) : hc, bwid, bh, 0.012, s * 0.058, by, fz2 + 0.004, head, ns);
      if (b === 'boese') br.rotation.z = s * 0.3;
      if (b === 'traurig') br.rotation.z = -s * 0.3;
      if (b === 'gebogen') { br.scale.x = 0.04; br.position.x = s * 0.048; const b2 = part(box, hc, 0.035, bh, 0.012, s * 0.08, by - 0.008, fz2 + 0.004, head, ns); b2.rotation.z = -s * 0.5; }
    }
    // Nase
    if (A.nose === 'knubbel') part(sph, shade(skin, 0.9), 0.034, 0.03, 0.032, 0, 0.13, fz2 + 0.02, head, ns);
    else {
      const n = { klein: [0.03, 0.04, 0.03, 0.135], normal: [0.04, 0.06, 0.04, 0.135], gross: [0.055, 0.08, 0.06, 0.13], spitz: [0.03, 0.07, 0.07, 0.135],
        breit: [0.07, 0.05, 0.04, 0.13], stups: [0.04, 0.035, 0.035, 0.13], lang: [0.035, 0.1, 0.05, 0.13] }[A.nose] || [0.04, 0.06, 0.04, 0.135];
      const np = part(box, shade(skin, 0.9), n[0], n[1], n[2], 0, n[3], fz2 + n[2] / 2 - 0.005, head, ns);
      if (A.nose === 'stups') np.rotation.x = -0.4;
    }
    // Mund
    const mc = '#6a2a2a', m = A.mouth;
    if (m === 'laecheln' || m === 'grinsen' || m === 'traurig') {
      part(box, mc, m === 'grinsen' ? 0.09 : 0.07, 0.016, 0.01, 0, 0.075, fz2, head, ns);
      for (const s of [-1, 1]) { const c = part(box, mc, 0.03, 0.014, 0.01, s * (m === 'grinsen' ? 0.055 : 0.045), m === 'traurig' ? 0.068 : 0.083, fz2, head, ns); c.rotation.z = (m === 'traurig' ? -1 : 1) * s * 0.5; }
      if (m === 'grinsen') part(box, '#f0f0f0', 0.075, 0.012, 0.012, 0, 0.08, fz2 + 0.002, head, ns);
    } else if (m === 'zaehne') { part(box, '#3a1010', 0.08, 0.035, 0.01, 0, 0.075, fz2, head, ns); part(box, '#f4f4f0', 0.07, 0.013, 0.012, 0, 0.085, fz2 + 0.002, head, ns); }
    else if (m === 'offen') part(box, '#3a1010', 0.06, 0.04, 0.01, 0, 0.075, fz2, head, ns);
    else if (m === 'ueberrascht') part(box, '#3a1010', 0.032, 0.045, 0.01, 0, 0.072, fz2, head, ns);
    else if (m === 'schmollen') part(box, shade('#b05050', 0.9), 0.05, 0.03, 0.02, 0, 0.075, fz2 + 0.004, head, ns);
    else if (m === 'schief') { const c = part(box, mc, 0.085, 0.016, 0.01, 0.01, 0.078, fz2, head, ns); c.rotation.z = 0.25; }
    else part(box, m === 'ernst' ? '#4a2020' : mc, 0.09, m === 'ernst' ? 0.011 : 0.016, 0.01, 0, 0.078, fz2, head, ns);
    // Bart
    const bd = A.beard;
    if (bd === 'stoppel') part(box, shade(skin, 0.72), 0.256, 0.1, 0.266, 0, 0.06, 0, head, ns);
    if (bd === 'vollbart' || bd === 'langbart') { part(box, hc, 0.27, 0.13, 0.28, 0, 0.055, 0.005, head); part(box, hc, 0.16, 0.08, 0.06, 0, 0.0, 0.12, head); }
    if (bd === 'langbart') part(box, shade(hc, 0.9), 0.13, 0.2, 0.06, 0, -0.12, 0.12, head);
    if (bd === 'schnurrbart' || bd === 'ziegenbart') part(box, hc, 0.11, 0.025, 0.02, 0, 0.1, fz2 + 0.006, head, ns);
    if (bd === 'henkelbart') { part(box, hc, 0.1, 0.022, 0.02, 0, 0.1, fz2 + 0.006, head, ns); for (const s of [-1, 1]) { const e = part(box, hc, 0.045, 0.018, 0.02, s * 0.065, 0.115, fz2 + 0.006, head, ns); e.rotation.z = s * 0.7; } }
    if (bd === 'kinnbart' || bd === 'ziegenbart') part(box, hc, 0.06, bd === 'ziegenbart' ? 0.1 : 0.07, 0.04, 0, bd === 'ziegenbart' ? 0.0 : 0.03, 0.12, head, ns);
    if (bd === 'kinnstreifen') part(box, hc, 0.018, 0.05, 0.015, 0, 0.04, fz2 + 0.004, head, ns);
    if (bd === 'koteletten') for (const s of [-1, 1]) part(box, hc, 0.03, 0.12, 0.05, s * 0.128, 0.16, 0.05, head, ns);
    // Narben
    const scarC = '#8a3a3a';
    if (A.scar === 'wange') part(box, scarC, 0.012, 0.07, 0.01, 0.08, 0.12, fz2 + 0.002, head, ns);
    if (A.scar === 'auge') part(box, scarC, 0.012, 0.1, 0.01, -0.058, 0.18, fz2 + 0.009, head, ns);
    if (A.scar === 'stirn') { const sc2 = part(box, scarC, 0.09, 0.012, 0.01, 0.02, 0.255, fz2 + 0.002, head, ns); sc2.rotation.z = 0.2; }
    if (A.scar === 'kinn') part(box, scarC, 0.04, 0.01, 0.01, 0.02, 0.03, fz2 + 0.002, head, ns);
    if (A.scar === 'kreuz') for (const r of [0.7, -0.7]) { const c = part(box, scarC, 0.012, 0.07, 0.01, -0.08, 0.12, fz2 + 0.003, head, ns); c.rotation.z = r; }
    // Brille
    const gc = A.glassesColor, gl = A.glasses;
    if (gl === 'brille' || gl === 'eckig' || gl === 'sonnenbrille') {
      const t = gl === 'eckig' ? 0.014 : 0.008;
      for (const s of [-1, 1]) {
        const x = s * 0.058, y = 0.18, z = fz2 + 0.014;
        part(box, gl === 'sonnenbrille' ? '#0a0a0a' : '#bfe3ff', 0.07, 0.048, 0.004, x, y, z, head, gl === 'sonnenbrille' ? ns : { noShadow: true, opacity: 0.35 });
        part(box, gc, 0.078, t, 0.008, x, y + 0.026, z, head, ns); part(box, gc, 0.078, t, 0.008, x, y - 0.026, z, head, ns);
        part(box, gc, t, 0.056, 0.008, x - 0.037, y, z, head, ns); part(box, gc, t, 0.056, 0.008, x + 0.037, y, z, head, ns);
        part(box, gc, 0.008, 0.008, 0.13, s * 0.128, y + 0.01, 0.07, head, ns);
      }
      part(box, gc, 0.04, 0.008, 0.008, 0, 0.19, fz2 + 0.014, head, ns);
    } else if (gl === 'rund' || gl === 'monokel') {
      const ring = L._ringGeo || (L._ringGeo = new T.TorusGeometry(0.032, 0.006, 6, 16));
      for (const s of (gl === 'monokel' ? [-1] : [-1, 1])) {
        const r = new T.Mesh(ring, L.mat(gc)); r.position.set(s * 0.058, 0.18, fz2 + 0.014); head.add(r);
        part(cyl, '#bfe3ff', 0.03, 0.003, 0.03, s * 0.058, 0.18, fz2 + 0.013, head, { noShadow: true, opacity: 0.35 }).rotation.x = Math.PI / 2;
        if (gl === 'rund') part(box, gc, 0.008, 0.008, 0.13, s * 0.128, 0.19, 0.07, head, ns);
      }
      if (gl === 'rund') part(box, gc, 0.05, 0.008, 0.008, 0, 0.19, fz2 + 0.014, head, ns);
      else part(box, gc, 0.006, 0.12, 0.006, -0.085, 0.11, fz2 + 0.01, head, ns);
    } else if (gl === 'skibrille') {
      part(box, '#f2a020', 0.2, 0.055, 0.01, 0, 0.185, fz2 + 0.014, head, { noShadow: true, opacity: 0.75 });
      part(box, gc, 0.21, 0.065, 0.012, 0, 0.185, fz2 + 0.008, head, ns);
      part(box, gc, 0.265, 0.03, 0.275, 0, 0.185, 0, head, ns);
    } else if (gl === 'augenklappe') {
      part(box, '#0a0a0a', 0.06, 0.05, 0.01, 0.058, 0.18, fz2 + 0.012, head, ns);
      const st = part(box, '#0a0a0a', 0.3, 0.01, 0.01, 0, 0.21, fz2 + 0.008, head, ns); st.rotation.z = -0.3;
      part(box, '#0a0a0a', 0.262, 0.01, 0.272, 0, 0.23, 0, head, ns);
    }
    // Kopfbedeckung und Frisur
    const hat = A.hat, hcol = A.hatColor;
    const covered = ['muetze', 'beanie', 'cap', 'cap_rueck', 'helm', 'bandana', 'cowboy', 'zylinder', 'sonnenhut'].includes(hat);
    buildHair(head, A, covered);
    if (hat === 'muetze' || hat === 'beanie') {
      part(box, hcol, 0.28, 0.13, 0.29, 0, 0.34, 0, head);
      part(box, shade(hcol, 0.75), 0.29, 0.045, 0.3, 0, 0.285, 0, head);
      if (hat === 'beanie') part(sph, '#f2f2f2', 0.05, 0.05, 0.05, 0, 0.43, 0, head);
    }
    if (hat === 'cap' || hat === 'cap_rueck') {
      part(box, hcol, 0.27, 0.07, 0.28, 0, 0.33, 0, head);
      part(box, hcol, 0.22, 0.02, 0.12, 0, 0.3, hat === 'cap' ? 0.18 : -0.18, head);
      part(box, shade(hcol, 0.7), 0.03, 0.015, 0.03, 0, 0.37, 0, head, ns);
    }
    if (hat === 'helm') { part(box, hcol, 0.31, 0.2, 0.32, 0, 0.3, 0, head); part(box, '#101820', 0.27, 0.09, 0.02, 0, 0.2, 0.155, head, { opacity: 0.75 }); }
    if (hat === 'stirnband') part(box, hcol, 0.265, 0.04, 0.275, 0, 0.27, 0, head);
    if (hat === 'bandana') {
      part(box, hcol, 0.27, 0.06, 0.28, 0, 0.32, 0, head); part(box, shade(hcol, 0.8), 0.272, 0.04, 0.282, 0, 0.28, 0, head);
      for (const s of [-1, 1]) { const t = part(box, hcol, 0.03, 0.09, 0.02, s * 0.02, 0.24, -0.15, head); t.rotation.z = s * 0.3; }
    }
    if (hat === 'cowboy') { part(cyl, hcol, 0.24, 0.015, 0.24, 0, 0.3, 0, head); part(box, hcol, 0.18, 0.12, 0.2, 0, 0.37, 0, head); part(box, shade(hcol, 0.5), 0.185, 0.025, 0.205, 0, 0.32, 0, head, ns); part(box, shade(hcol, 0.8), 0.02, 0.03, 0.2, 0, 0.43, 0, head, ns); }
    if (hat === 'zylinder') { part(cyl, hcol, 0.17, 0.012, 0.17, 0, 0.3, 0, head); part(cyl, hcol, 0.11, 0.22, 0.11, 0, 0.415, 0, head); part(cyl, shade(hcol, 0.5), 0.112, 0.03, 0.112, 0, 0.33, 0, head, ns); }
    if (hat === 'sonnenhut') { part(cyl, hcol, 0.27, 0.012, 0.27, 0, 0.3, 0, head); part(sph, hcol, 0.14, 0.08, 0.14, 0, 0.32, 0, head); part(cyl, shade(hcol, 0.6), 0.142, 0.025, 0.142, 0, 0.32, 0, head, ns); }
    if (hat === 'krone') {
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2;
        part(box, hcol, 0.06, 0.04, 0.012, Math.sin(a) * 0.12, 0.31, Math.cos(a) * 0.12, head).rotation.y = a;
        part(cone, hcol, 0.02, 0.05, 0.02, Math.sin(a) * 0.12, 0.355, Math.cos(a) * 0.12, head);
      }
      part(sph, '#c02a2a', 0.015, 0.015, 0.015, 0, 0.31, 0.125, head, ns);
    }
    root.scale.setScalar(hs);
    root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return { root, body, hips, torso, neck, head, legs, arms, hand, held: null, heldType: null, app: A, kind: 'human' };
  };
  const VIK = {
    grey: { body: '#8a867d', dark: '#4b4842', face: '#d8d1c1', hat: true },
    red: { body: '#7b2a24', dark: '#40140f', face: '#cdbfae', scarf: true },
    blue: { body: '#3b4e68', dark: '#1c2738', face: '#c6cbd3', tilt: 0.35 },
    lange: { body: '#2c2925', dark: '#141210', face: '#ebe5d8' }
  };
  let badgeTex = null, danielTex = null;
  L.buildViktor = function (v) {
    const V = VIK[v] || VIK.grey, s = v === 'lange' ? 1.25 : 1;
    const box = G().box, sph = G().sph;
    const root = new T.Group(), body = grp(root), hips = grp(body, 0, 1.46 * s, 0);
    const legs = [], arms = [];
    for (const sd of [-1, 1]) {
      const leg = grp(hips, sd * 0.07 * s, 0, 0);
      part(box, V.body, 0.065 * s, 0.73 * s, 0.065 * s, 0, -0.365 * s, 0, leg);
      const knee = grp(leg, 0, -0.73 * s, 0);
      part(box, V.body, 0.055 * s, 0.73 * s, 0.055 * s, 0, -0.365 * s, 0, knee);
      part(box, V.dark, 0.07 * s, 0.04 * s, 0.22 * s, 0, -0.74 * s, 0.07 * s, knee);
      legs.push({ leg, knee });
    }
    const torso = grp(hips);
    part(box, V.body, 0.1 * s, 0.5 * s, 0.075 * s, 0, 0.25 * s, 0, torso);
    part(box, V.body, 0.19 * s, 0.42 * s, 0.085 * s, 0, 0.68 * s, 0, torso);
    for (let i = 0; i < 4; i++) part(box, V.dark, 0.12 * s, 0.014 * s, 0.087 * s, 0, (0.12 + i * 0.09) * s, 0, torso, { noShadow: true });
    if (!badgeTex) badgeTex = L.textTex('VIKTOR', 128, 40, '#d9d3c3', '#111', 'bold 26px monospace');
    const badge = new T.Mesh(new T.PlaneGeometry(0.17 * s, 0.055 * s), new T.MeshLambertMaterial({ map: badgeTex }));
    badge.position.set(0, 0.78 * s, 0.044 * s); torso.add(badge);
    const neck = grp(torso, 0, 0.9 * s, 0);
    part(box, V.face, 0.035 * s, 0.3 * s, 0.035 * s, 0, 0.15 * s, 0, neck);
    const head = grp(neck, 0, 0.29 * s, 0);
    part(sph, V.face, 0.075 * s, 0.19 * s, 0.08 * s, 0, 0.17 * s, 0, head);
    part(sph, shade(V.face, 0.75), 0.05 * s, 0.18 * s, 0.07 * s, 0.03 * s, 0.17 * s, -0.01 * s, head, { noShadow: true });
    for (const sd of [-1, 1]) {
      const sock = part(sph, '#050404', 0.022 * s, 0.052 * s, 0.014 * s, sd * 0.032 * s, 0.24 * s, 0.07 * s, head, { noShadow: true });
      sock.rotation.z = sd * 0.15;
      part(sph, '#fffae6', 0.008 * s, 0.008 * s, 0.006 * s, sd * 0.032 * s, 0.232 * s, 0.083 * s, head, { basic: true, noShadow: true });
    }
    const mouth = part(sph, '#050404', 0.02 * s, 0.02 * s, 0.012 * s, 0, 0.085 * s, 0.075 * s, head, { noShadow: true });
    const teeth = grp(head, 0, 0.085 * s, 0.085 * s);
    for (let k = -3; k <= 3; k++) part(box, '#e9e2cf', 0.006 * s, 0.014 * s, 0.004 * s, k * 0.009 * s, 0, 0, teeth, { noShadow: true });
    teeth.visible = false;
    if (V.hat) {
      part(G().cyl, '#121010', 0.11 * s, 0.012 * s, 0.11 * s, 0, 0.355 * s, 0, head);
      part(G().cyl, '#121010', 0.07 * s, 0.2 * s, 0.07 * s, 0, 0.46 * s, 0, head);
    }
    if (V.scarf) {
      part(box, '#4a120e', 0.1 * s, 0.07 * s, 0.1 * s, 0, 0.03 * s, 0, neck);
      part(box, '#4a120e', 0.04 * s, 0.32 * s, 0.02 * s, 0.035 * s, -0.12 * s, 0.05 * s, neck);
    }
    for (const sd of [-1, 1]) {
      const arm = grp(torso, sd * 0.11 * s, 0.88 * s, 0);
      part(box, V.body, 0.048 * s, 0.84 * s, 0.048 * s, 0, -0.42 * s, 0, arm);
      const elbow = grp(arm, 0, -0.84 * s, 0);
      part(box, V.body, 0.042 * s, 1.1 * s, 0.042 * s, 0, -0.55 * s, 0, elbow);
      const hand = grp(elbow, 0, -1.1 * s, 0);
      const fingers = [];
      for (let f = 0; f < 4; f++) {
        const fg = grp(hand, (f - 1.5) * 0.02 * s, 0, 0);
        part(box, V.body, 0.013 * s, 0.24 * s, 0.013 * s, 0, -0.12 * s, 0, fg);
        fg.rotation.z = (f - 1.5) * 0.1; fingers.push(fg);
      }
      arms.push({ arm, elbow, hand, fingers });
    }
    return { root, body, hips, torso, neck, head, legs, arms, mouth, teeth, s, tilt: V.tilt || 0, kind: 'viktor' };
  };
  L.part = part; L.grp = grp; L.shade = shade;
})();
