'use strict';
// Figuren für 5 NÄCHTE MIT RUSLAN – runde, detaillierte Körper (Gesicht mit echten Augen, Nase, Mund, Ohren, Händen mit Fingern, Kleidung mit Stoff-Textur)
// Jede Menschen-Figur: { g, hips, torso, neck, head, legs[{l,k}], arms[{a,e}], mouth, s, anim(mode, dt, spd) }
// Animationen: idle, walk, run, crouch (= schleichen), sneak, bend (bücken), crawl (krabbeln), search
(function () {
  const T = THREE;
  const C = window.CH = {};
  const CACHE = {};
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .75 }, o || {}));
  function tex(key, w, h, fn, rep) { if (CACHE[key]) return CACHE[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } CACHE[key] = t; return t; }
  const rgb = (n) => '#' + ('00000' + n.toString(16)).slice(-6);
  const shade = (n, k) => { const r = Math.min(255, ((n >> 16) & 255) * k) | 0, g = Math.min(255, ((n >> 8) & 255) * k) | 0, b = Math.min(255, (n & 255) * k) | 0; return `rgb(${r},${g},${b})`; };
  // Stoff: Gewebe, Falten, Nähte, Schmutz
  function cloth(col, o) { o = o || {}; const key = 'cl' + col + JSON.stringify(o); return std(0xffffff, { map: tex(key, 256, 256, (g, w, h) => {
    g.fillStyle = rgb(col); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.035)'; g.fillRect(Math.random() * w, Math.random() * h, 1, 1 + Math.random() * 2); }
    for (let y = 0; y < h; y += 2) { g.fillStyle = 'rgba(0,0,0,.035)'; g.fillRect(0, y, w, 1); }
    for (let i = 0; i < 14; i++) { const x = Math.random() * w; const gr = g.createLinearGradient(x - 10, 0, x + 10, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(0,0,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 10, Math.random() * h * .5, 20, h * (.3 + Math.random() * .5)); }
    if (o.seam) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.setLineDash([3, 2]); g.beginPath(); g.moveTo(w * .25, 0); g.lineTo(w * .25, h); g.moveTo(w * .75, 0); g.lineTo(w * .75, h); g.stroke(); g.setLineDash([]); }
    if (o.stripes) for (const sy of o.stripes) { g.fillStyle = '#c8ccd0'; g.fillRect(0, h * sy, w, h * .06); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, h * sy + 2, w, 2); }
    if (o.dirt) for (let i = 0; i < o.dirt; i++) { const x = Math.random() * w, y = Math.random() * h, r = 4 + Math.random() * 22; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, Math.random() < .35 ? 'rgba(150,145,135,.55)' : 'rgba(40,30,20,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    if (o.blood) for (let i = 0; i < o.blood; i++) { const x = Math.random() * w, y = Math.random() * h; g.fillStyle = 'rgba(70,4,6,.75)'; g.beginPath(); g.ellipse(x, y, 1 + Math.random() * 5, 1 + Math.random() * 4, Math.random() * 3, 0, 7); g.fill(); if (Math.random() < .4) g.fillRect(x - 1, y, 2, 6 + Math.random() * 20); }
  }), roughness: o.rough || .88, emissive: o.stripes ? 0x111111 : 0x000000 }); }
  // Haut mit Poren, Wangen, Bartstoppeln, Augenringen (Kugel-UV: Gesicht bei u = .25)
  function skinTex(col, o) { o = o || {}; const key = 'sk' + col + JSON.stringify(o); return tex(key, 512, 256, (g, w, h) => {
    g.fillStyle = rgb(col); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(80,30,20,.05)' : 'rgba(255,240,230,.04)'; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); }
    const fx = w * .25; const blob = (x, y, rx, ry, c) => { const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(x, y); g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); g.translate(-x, -y); g.fillStyle = gr; g.fillRect(x - Math.max(rx, ry), y - Math.max(rx, ry), Math.max(rx, ry) * 2, Math.max(rx, ry) * 2); g.restore(); };
    blob(fx - 34, h * .58, 22, 14, o.pale ? 'rgba(120,120,130,.25)' : 'rgba(210,90,80,.22)'); blob(fx + 34, h * .58, 22, 14, o.pale ? 'rgba(120,120,130,.25)' : 'rgba(210,90,80,.22)');
    if (o.rings) { blob(fx - 24, h * .47, 16, 9, 'rgba(40,20,30,' + o.rings + ')'); blob(fx + 24, h * .47, 16, 9, 'rgba(40,20,30,' + o.rings + ')'); }
    if (o.stubble) { for (let i = 0; i < 2600; i++) { const a = Math.random() * Math.PI * 2, r = Math.random(); const x = fx + Math.cos(a) * 60 * r, y = h * .74 + Math.sin(a) * 26 * r; if (y < h * .6) continue; g.fillStyle = 'rgba(30,20,15,' + (.25 + Math.random() * .3) + ')'; g.fillRect(x, y, 1, 1); } }
    if (o.dirt) for (let i = 0; i < o.dirt; i++) blob(Math.random() * w, h * (.3 + Math.random() * .6), 6 + Math.random() * 16, 4 + Math.random() * 10, 'rgba(60,45,35,.35)');
    if (o.scar) { g.strokeStyle = 'rgba(120,50,50,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx + 20, h * .4); g.lineTo(fx + 40, h * .62); g.stroke(); }
    if (o.veins) { g.strokeStyle = 'rgba(70,60,110,.35)'; for (let i = 0; i < 18; i++) { g.beginPath(); let x = fx + (Math.random() - .5) * 120, y = h * (.3 + Math.random() * .5); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (Math.random() - .5) * 14; y += (Math.random() - .5) * 14; g.lineTo(x, y); } g.stroke(); } }
  }); }
  function hairTex(col) { return tex('hr' + col, 128, 128, (g, w, h) => { g.fillStyle = rgb(col); g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.strokeStyle = Math.random() < .5 ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.08)'; const x = Math.random() * w; g.beginPath(); g.moveTo(x, Math.random() * h); g.lineTo(x + (Math.random() - .5) * 6, Math.random() * h); g.stroke(); } }, [2, 1]); }
  // ---------- Geometrie-Bausteine ----------
  // Glieder: weich zulaufender Zylinder mit runden Gelenken (kein Kasten mehr)
  function limb(par, r1, r2, len, m) { const c = new T.Mesh(new T.CylinderGeometry(r2, r1, len, 18, 3), m); c.position.y = -len / 2; par.add(c); const j = new T.Mesh(new T.SphereGeometry(r1, 16, 12), m); par.add(j); return c; }
  function ell(par, rx, ry, rz, m, x, y, z, seg) { const o = new T.Mesh(new T.SphereGeometry(1, seg || 18, Math.max(8, (seg || 18) * .7 | 0)), m); o.scale.set(rx, ry, rz); o.position.set(x, y, z); par.add(o); return o; }
  function piv(par, x, y, z) { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; }
  // Rumpf als Drehkörper; Bauch wird nur vorne glatt ausgebeult (kein Ball!)
  function torsoGeo(s, o, grow) { const k = grow || 1, W2 = o.w || 1; const P = (o.fem ? [[.14, 0], [.16, .07], [.135, .19], [.15, .3], [.17, .4], [.185, .5], [.15, .56], [.06, .6]] : [[.15, 0], [.155, .08], [.145, .19], [.16, .3], [.185, .42], [.2, .5], [.16, .565], [.06, .6]]).map(([r, y]) => new T.Vector2(r * s * k * W2, y * s));
    const geo = new T.LatheGeometry(P, 28); const p = geo.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const yy = v.y / s; v.z *= .62 * (o.d || 1); if (o.belly && v.z > 0) { const b = Math.exp(-Math.pow((yy - .2) / .13, 2)) * o.belly; v.z *= 1 + b * Math.pow(Math.max(0, v.z) / (.12 * s * k), 1.2) * .9; } if (o.fem && v.z > 0) { const b = Math.exp(-Math.pow((yy - .44) / .06, 2)) * .5; v.z *= 1 + b; } p.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals(); return geo; }
  // Kopf: Kugel mit Kiefer, Kinn und flacherem Gesicht
  function headGeo(r, o) { const geo = new T.SphereGeometry(r, 36, 28); const p = geo.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const ny = v.y / r; v.x *= .86; v.y *= 1.1; if (ny < 0) { const t = -ny; v.x *= 1 - t * t * (o.jaw ? .25 : .38); v.z *= 1 - t * .1; if (v.z > 0) v.z *= 1 + t * .08; } if (v.z < 0) v.z *= 1.05; if (v.z > 0 && ny > .2) v.z *= .97; p.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals(); return geo; }
  function hand(par, s, m, big) { const k = big || 1; const h = piv(par, 0, 0, 0); ell(h, .036 * s * k, .045 * s * k, .017 * s * k, m, 0, -.04 * s * k, 0, 12);
    for (let i = 0; i < 4; i++) { const f = new T.Mesh(new T.CylinderGeometry(.0075 * s * k, .0085 * s * k, .045 * s * k, 6), m); f.position.set((-.022 + i * .0147) * s * k, -.098 * s * k, .004 * s * k); f.rotation.x = .25; h.add(f); }
    const th = new T.Mesh(new T.CylinderGeometry(.008 * s * k, .009 * s * k, .04 * s * k, 6), m); th.position.set(.034 * s * k * (par.userData.sd || 1) * -1, -.05 * s * k, .015 * s * k); th.rotation.z = .6 * (par.userData.sd || 1); h.add(th); return h; }
  function shoe(par, s, m, sole, boot) { const g = piv(par, 0, 0, 0); ell(g, .048 * s, boot ? .055 * s : .04 * s, .12 * s, m, 0, -.005 * s, .04 * s, 14); if (boot) { const sh = new T.Mesh(new T.CylinderGeometry(.052 * s, .05 * s, .1 * s, 14), m); sh.position.y = .03 * s; g.add(sh); ell(g, .046 * s, .035 * s, .05 * s, std(0x5a5e62, { metalness: .6, roughness: .4 }), 0, -.008 * s, .12 * s, 10); }
    const so = new T.Mesh(new T.BoxGeometry(.1 * s, .022 * s, .26 * s), sole); so.position.set(0, -.04 * s, .04 * s); g.add(so); return g; }
  // ---------- Gesicht in 3D ----------
  function face3d(head, r, o, skinM) {
    const F = {}; const ez = r * .78, ey = r * .14, ex = r * .33;
    const white = std(o.eyeWhite || 0xf2ece4, { roughness: .25 }), iris = new T.MeshStandardMaterial({ color: o.eye || 0x4a3020, roughness: .3, emissive: o.eyeGlow || 0x000000 }), pup = new T.MeshBasicMaterial({ color: 0x050505 }), shine = new T.MeshBasicMaterial({ color: 0xffffff });
    const sock = new T.MeshStandardMaterial({ color: o.socket || 0x000000, transparent: true, opacity: o.socket ? (o.sockA || .55) : 0, roughness: 1, depthWrite: false });
    F.eyes = [-1, 1].map((sd) => { const e = piv(head, sd * ex, ey, ez); const er = r * .155 * (o.eyeSize || 1);
      if (o.socket) { const so = ell(e, er * 1.7, er * 1.35, er * .4, sock, 0, 0, -er * .35, 16); void so; }
      const ball = ell(e, er, er, er, white, 0, 0, 0, 16); void ball;
      const ir = new T.Mesh(new T.CircleGeometry(er * (o.irisK || .55), 20), iris); ir.position.z = er * .98; e.add(ir); const pp = new T.Mesh(new T.CircleGeometry(er * (o.pupilK || .25), 16), pup); pp.position.z = er * .99; e.add(pp);
      const sh = new T.Mesh(new T.CircleGeometry(er * .09, 8), shine); sh.position.set(er * .18, er * .18, er); e.add(sh);
      const lid = new T.Mesh(new T.SphereGeometry(er * 1.08, 16, 10, 0, Math.PI * 2, 0, Math.PI * (o.lid || .32)), skinM); lid.rotation.x = -.35; e.add(lid);
      const low = new T.Mesh(new T.SphereGeometry(er * 1.06, 16, 8, 0, Math.PI * 2, Math.PI * .78, Math.PI * .22), skinM); e.add(low);
      if (o.lashes) { const la = new T.Mesh(new T.TorusGeometry(er * 1.05, er * .1, 4, 12, Math.PI), new T.MeshBasicMaterial({ color: 0x120a08 })); la.rotation.set(-.2, 0, 0); la.position.z = er * .15; e.add(la); }
      return e; });
    const browM = std(o.brow || 0x2a1a10, { roughness: 1 }); F.brows = [-1, 1].map((sd) => { const b = new T.Mesh(new T.BoxGeometry(r * .36, r * .065, r * .08), browM); b.position.set(sd * ex, ey + r * .27, ez + r * .04); b.rotation.z = sd * (o.browAng || 0); b.rotation.y = sd * -.2; head.add(b); return b; });
    // Nase: Rücken + Spitze + Nasenflügel
    const nb = ell(head, r * .07, r * .2, r * .1, skinM, 0, -r * .04, r * .9, 12); nb.rotation.x = -.25; ell(head, r * .095 * (o.nose || 1), r * .08, r * .085, skinM, 0, -r * .2, r * .96, 12); for (const sd of [-1, 1]) ell(head, r * .06, r * .05, r * .06, skinM, sd * r * .08, -r * .23, r * .9, 10);
    const nos = new T.MeshBasicMaterial({ color: 0x1a0a08 }); for (const sd of [-1, 1]) ell(head, r * .025, r * .015, r * .02, nos, sd * r * .045, -r * .275, r * .955, 6);
    // Mund
    const mouthIn = new T.MeshBasicMaterial({ color: 0x1a0204 }); const lipM = std(o.lip || 0xa05a50, { roughness: .45 });
    const mouth = piv(head, 0, -r * .45, r * .8); const mo = ell(mouth, r * .2 * (o.mouthW || 1), r * .035, r * .05, mouthIn, 0, 0, 0, 14);
    const up = ell(mouth, r * .22 * (o.mouthW || 1), r * .045, r * .07, lipM, 0, r * .04, .01 * r, 14); const lo = ell(mouth, r * .2 * (o.mouthW || 1), r * .05, r * .07, lipM, 0, -r * .045, .005 * r, 14);
    if (o.teeth) { const te = new T.Mesh(new T.BoxGeometry(r * .3 * (o.mouthW || 1), r * .05, r * .02), std(0xd8d0b0, { roughness: .4 })); te.position.set(0, r * .012, r * .03); mouth.add(te); const te2 = te.clone(); te2.position.y = -r * .03; mouth.add(te2); }
    F.mouth = mouth; F.mouthParts = { mo, up, lo }; F.gape = (k) => { mo.scale.y = r * .035 + r * .2 * k; up.position.y = r * .04 + r * .1 * k; lo.position.y = -r * .045 - r * .12 * k; };
    if (o.grin) { mo.visible = false; up.scale.x *= 1.25; lo.scale.x *= 1.25; const sm = new T.Mesh(new T.TorusGeometry(r * .3, r * .05, 8, 24, Math.PI * .8), mouthIn); sm.rotation.z = Math.PI + Math.PI * .1; sm.position.set(0, r * .26, -r * .02); sm.scale.set(1, .55, .6); mouth.add(sm); const tt = new T.Mesh(new T.TorusGeometry(r * .3, r * .022, 6, 24, Math.PI * .7), std(0xd8ccaa, { roughness: .35 })); tt.rotation.z = Math.PI + Math.PI * .15; tt.position.set(0, r * .27, r * .01); tt.scale.set(1, .55, .6); mouth.add(tt); }
    if (o.ridge) { const br = ell(head, r * .62, r * .12, r * .2, skinM, 0, ey + r * .2, ez - r * .02, 16); void br; }
    // Ohren
    for (const sd of [-1, 1]) { const e = ell(head, r * .07, r * .2, r * .13, skinM, sd * r * .87, -.02 * r, -r * .05, 12); e.rotation.y = sd * .3; ell(head, r * .03, r * .1, r * .06, new T.MeshStandardMaterial({ color: 0x5a2a20, roughness: 1 }), sd * r * .91, -.02 * r, -r * .02, 8); }
    return F;
  }
  // ---------- Menschliche Figur ----------
  function human(o) {
    const g = new T.Group(), H = o.h, s = H / 1.75, kid = !!o.kid;
    const skinM = std(0xffffff, { map: skinTex(o.skin, o.skinO), roughness: .55 }); const skinHand = o.glove ? std(o.glove, { roughness: .9 }) : skinM;
    const top = o.topM || cloth(o.top, o.topO), pants = o.pantsM || cloth(o.pants, o.pantsO || { seam: true }), shoeM = std(o.shoe || 0x1a1a1a, { roughness: .6 }), soleM = std(o.sole || 0x0c0c0c, { roughness: .9 });
    const hairM = std(0xffffff, { map: hairTex(o.hair || 0x2a1a10), roughness: .85 });
    const legL = kid ? .42 : .45, shinL = kid ? .4 : .43, hipH = legL + shinL + .045;
    const hips = piv(g, 0, hipH * s, 0);
    ell(hips, .14 * s * (o.w || 1), .095 * s, .098 * s * (o.d || 1), pants, 0, .015 * s, 0, 20);
    const legs = [-1, 1].map((sd) => { const l = piv(hips, sd * .085 * s, -.02 * s, 0); limb(l, .085 * s * (o.thigh || 1), .058 * s, legL * s, pants); const k = piv(l, 0, -legL * s, 0); limb(k, .058 * s, .043 * s, shinL * s, o.bareLegs ? skinM : pants); if (o.kneePad) ell(k, .055 * s, .065 * s, .035 * s, std(0x1a1a1a, { roughness: .6 }), 0, -.02 * s, .045 * s, 12);
      const f = shoe(k, s, shoeM, soleM, o.boot); f.position.y = -(shinL + .005) * s; return { l, k, foot: f }; });
    if (o.skirt) { const sk = new T.Mesh(new T.CylinderGeometry(.16 * s, .27 * s, .62 * s, 24, 1, true), Object.assign(cloth(o.skirt), { side: T.DoubleSide })); sk.position.y = -.28 * s; hips.add(sk); }
    const torso = piv(hips, 0, .04 * s, 0);
    const tg = torsoGeo(s, o); const chest = new T.Mesh(tg, top); torso.add(chest);
    if (o.vest) { const vg = new T.LatheGeometry([[.152, .1], [.148, .19], [.165, .3], [.19, .42], [.205, .5], [.18, .55]].map(([r, y]) => new T.Vector2(r * s * 1.05 * (o.w || 1), y * s)), 28, .32, Math.PI * 2 - .64); const p = vg.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const yy = v.y / s; v.z *= .62 * (o.d || 1); if (o.belly && v.z > 0) { const b = Math.exp(-Math.pow((yy - .2) / .13, 2)) * o.belly; v.z *= 1 + b * Math.pow(Math.max(0, v.z) / (.12 * s), 1.2) * .9; } v.z *= 1.04; p.setXYZ(i, v.x, v.y, v.z); } vg.computeVertexNormals(); const vm = cloth(o.vest, { stripes: [.32, .62], dirt: 30, blood: o.bloody || 0 }); vm.side = T.DoubleSide; torso.add(new T.Mesh(vg, vm)); }
    if (o.belt) { const bl = new T.Mesh(new T.TorusGeometry(.152 * s * (o.w || 1), .018 * s, 6, 28), std(0x2a1c10, { roughness: .6 })); bl.rotation.x = Math.PI / 2; bl.scale.y = .66 * (o.d || 1) * 1.05; bl.position.y = .02 * s; torso.add(bl); }
    if (o.hood) { const hd = new T.Mesh(new T.TorusGeometry(.09 * s, .04 * s, 8, 16, Math.PI * 1.3), top); hd.position.set(0, .56 * s, -.05 * s); hd.rotation.set(Math.PI / 2 + .4, 0, -Math.PI * .15 + Math.PI); torso.add(hd); }
    const neck = piv(torso, 0, .545 * s, 0); const nk = new T.Mesh(new T.CylinderGeometry(.056 * s * (o.neckK || 1), .066 * s * (o.neckK || 1), .1 * s, 16), skinM); nk.position.y = .03 * s; neck.add(nk);
    if (o.collar) { const cl = new T.Mesh(new T.TorusGeometry(.062 * s, .016 * s, 6, 18), top); cl.rotation.x = Math.PI / 2; cl.position.y = .015 * s; neck.add(cl); }
    
    const head = piv(neck, 0, .065 * s, 0); const hr = .108 * s * (kid ? 1.16 : 1) * (o.headK || 1);
    const hd = new T.Mesh(headGeo(hr, o), skinM); hd.position.y = hr * .95; head.add(hd); const hc = piv(head, 0, hr * .95, 0);
    const F = face3d(hc, hr, o, skinM);
    // Haare
    const hs = o.hairStyle || 'short';
    if (hs !== 'none') { const cap = new T.Mesh(new T.SphereGeometry(hr * 1.045, 32, 16, 0, Math.PI * 2, 0, hs === 'short' ? 1.25 : 1.5), hairM); cap.scale.set(.88, 1.1, 1.02); cap.rotation.x = -.42; cap.position.set(0, hr * .04, -hr * .03); hc.add(cap);
      if (hs === 'kid' || hs === 'bun' || hs === 'long' || hs === 'string') { const fr = new T.Mesh(new T.SphereGeometry(hr * 1.05, 24, 8, Math.PI * .1, Math.PI * .8, .45, .5), hairM); fr.scale.set(.9, 1.08, 1.05); fr.rotation.y = 0; hc.add(fr); }
      if (hs === 'bun') ell(hc, hr * .38, hr * .34, hr * .34, hairM, 0, hr * .45, -hr * .85, 14);
      if (hs === 'long' || hs === 'string') { const n = hs === 'string' ? 26 : 1; if (n === 1) { const bk = new T.Mesh(new T.CylinderGeometry(hr * .85, hr * 1.0, hr * 2.6, 20, 1, true, Math.PI * .55, Math.PI * .9), Object.assign(hairM.clone(), { side: T.DoubleSide })); bk.position.set(0, -hr * .9, -hr * .1); bk.rotation.y = Math.PI; hc.add(bk); } else for (let i = 0; i < n; i++) { const a = Math.PI * .15 + (i / n) * Math.PI * 1.7, L = hr * (1.2 + Math.random() * 1.8); const st = new T.Mesh(new T.CylinderGeometry(hr * .03, hr * .015, L, 4), hairM); st.position.set(Math.sin(a + Math.PI) * hr * .82, -L / 2 + hr * .2, Math.cos(a + Math.PI) * hr * .82); st.rotation.z = (Math.random() - .5) * .2; hc.add(st); } }
      if (hs === 'short' && o.stubbleHair) { /* kurz rasiert */ } }
    // Arme mit Händen und Fingern
    const armK = o.armK || 1;
    const arms = [-1, 1].map((sd) => { const sx = sd * .205 * s * (o.w || 1); ell(torso, .06 * s, .056 * s, .06 * s, top, sx * .95, .485 * s, 0, 14); const a = piv(torso, sx, .48 * s, 0); a.userData.sd = sd; limb(a, .056 * s, .046 * s, .29 * s * armK, top); const e = piv(a, 0, -.29 * s * armK, 0); e.userData.sd = sd; limb(e, .046 * s, .036 * s, .26 * s * armK, o.bare ? skinM : top); if (!o.bare && o.cuff) { const cf = new T.Mesh(new T.CylinderGeometry(.04 * s, .04 * s, .03 * s, 12), std(o.cuff)); cf.position.y = -.25 * s * armK; e.add(cf); }
      const hp = piv(e, 0, -.27 * s * armK, 0); hp.userData.sd = sd; hand(hp, s, skinHand, o.bigHands); return { a, e, hand: hp }; });
    g.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } });
    const R = { g, hips, legs, torso, neck, head, hc, arms, s, ph: 0, mouth: F.mouth, face: F, hipH: hipH * s, legL: legL * s, armL: [.29 * s * armK, .27 * s * armK], baseTZ: 0, skinM, top, pants };
    R.anim = (mode, dt, spd) => animate(R, mode, dt, spd);
    return R;
  }
  // ---------- Animationen (weich überblendet) ----------
  function animate(R, mode, dt, spd) {
    const s = R.s, HH = R.hipH; spd = spd || 1; dt = Math.min(dt, .1);
    const rate = { run: 9.5, walk: 6.2, crouch: 4.2, sneak: 3.6, crawl: 3.4, bend: 1.6, idle: 1.3, search: 1.1 }[mode] || 6;
    R.ph += dt * spd * rate; const p = R.ph, sn = Math.sin(p), cs = Math.cos(p);
    const t = { hy: HH, tx: 0, ty: 0, tz: R.baseTZ, hx: 0, hy2: 0, l0: 0, k0: .05, l1: 0, k1: .05, a0: 0, e0: -.12, a1: 0, e1: -.12, z0: -.07, z1: .07, f0: 0, f1: 0 };
    if (mode === 'idle') { const b = Math.sin(p * 1.6); t.tx = b * .015; t.a0 = b * .03; t.a1 = -b * .03; t.hy = HH - .005 * s; t.hy2 = Math.sin(p * .4) * .12; if (R.isRuslan) { t.hx = .12; t.hy2 = Math.sin(p * .25) * .25; } }
    else if (mode === 'walk') { const A = .5; t.l0 = sn * A; t.l1 = -sn * A; t.k0 = .08 + Math.max(0, -cs) * .95; t.k1 = .08 + Math.max(0, cs) * .95; t.f0 = -t.l0 * .4; t.f1 = -t.l1 * .4; t.a0 = -sn * .42; t.a1 = sn * .42; t.e0 = -.25 - Math.max(0, -sn) * .25; t.e1 = -.25 - Math.max(0, sn) * .25; t.ty = sn * .09; t.tz += cs * .025; t.hy = HH - .02 * s + Math.abs(cs) * .025 * s; t.tx = .04; if (R.isRuslan) { t.tx = .14; t.hx = .1; } }
    else if (mode === 'run') { const A = .85; t.l0 = sn * A; t.l1 = -sn * A; t.k0 = .2 + Math.max(0, -cs) * 1.5; t.k1 = .2 + Math.max(0, cs) * 1.5; t.a0 = -sn * .8; t.a1 = sn * .8; t.e0 = t.e1 = -1.35; t.ty = sn * .14; t.tx = .26; t.hx = -.12; t.hy = HH - .05 * s + Math.abs(cs) * .06 * s; t.z0 = -.15; t.z1 = .15; }
    else if (mode === 'crouch' || mode === 'sneak') { const A = mode === 'sneak' ? .22 : .28; t.hy = HH * .74; t.l0 = -.85 + sn * A; t.l1 = -.85 - sn * A; t.k0 = 1.5 + Math.max(0, -cs) * .3; t.k1 = 1.5 + Math.max(0, cs) * .3; t.f0 = t.f1 = -.55; t.tx = .52; t.hx = -.38; t.a0 = -.55 - sn * .15; t.a1 = -.55 + sn * .15; t.e0 = t.e1 = -.95; t.z0 = -.18; t.z1 = .18; t.ty = sn * .05; }
    else if (mode === 'bend') { t.hy = HH * .95; t.l0 = t.l1 = -.3; t.k0 = t.k1 = .6; t.f0 = t.f1 = -.25; t.tx = 1.15; t.hx = -.55; t.a0 = -1.1 + sn * .18; t.a1 = -1.2 - sn * .22; t.e0 = t.e1 = -.3; t.ty = sn * .08; }
    else if (mode === 'crawl') { t.hy = R.legL + .055 * s; t.l0 = sn * .32; t.l1 = -sn * .32; t.k0 = 1.55 - Math.max(0, cs) * .25; t.k1 = 1.55 - Math.max(0, -cs) * .25; t.f0 = t.f1 = .6; t.tx = 1.42; t.hx = -1.15; t.a0 = -1.98 - sn * .32; t.a1 = -1.98 + sn * .32; t.e0 = -.15 - Math.max(0, sn) * .4; t.e1 = -.15 - Math.max(0, -sn) * .4; t.z0 = -.12; t.z1 = .12; t.ty = sn * .06; t.tz += sn * .04; }
    else if (mode === 'search') { t.hy2 = Math.sin(p * 1.4) * .9; t.ty = Math.sin(p * 1.4) * .35; t.tx = .12; t.hx = .05; t.a0 = -.15; t.a1 = -.15; t.e0 = t.e1 = -.4; }
    const k = Math.min(1, dt * (mode === 'run' ? 14 : 10)); const D = (o, key, v) => { o[key] += (v - o[key]) * k; };
    D(R.hips.position, 'y', t.hy); D(R.torso.rotation, 'x', t.tx); D(R.torso.rotation, 'y', t.ty); D(R.torso.rotation, 'z', t.tz);
    D(R.head.rotation, 'x', t.hx); D(R.head.rotation, 'y', t.hy2);
    D(R.legs[0].l.rotation, 'x', t.l0); D(R.legs[1].l.rotation, 'x', t.l1); D(R.legs[0].k.rotation, 'x', t.k0); D(R.legs[1].k.rotation, 'x', t.k1); D(R.legs[0].foot.rotation, 'x', t.f0); D(R.legs[1].foot.rotation, 'x', t.f1);
    D(R.arms[0].a.rotation, 'x', t.a0); D(R.arms[1].a.rotation, 'x', t.a1); D(R.arms[0].e.rotation, 'x', t.e0); D(R.arms[1].e.rotation, 'x', t.e1); D(R.arms[0].a.rotation, 'z', t.z0); D(R.arms[1].a.rotation, 'z', t.z1);
    // Augen blinzeln (nicht bei Ruslan – der starrt)
    if (!R.isRuslan && R.face && R.face.eyes) { R.blink = (R.blink || 2 + Math.random() * 3) - dt; const sc = R.blink < .12 ? .15 : 1; if (R.blink < 0) R.blink = 2 + Math.random() * 4; for (const e of R.face.eyes) e.scale.y = sc; }
  }
  C.animate = animate;
  // ---------- Kinder ----------
  C.kid = function (who) {
    const D = { krueck: { top: 0x2f5a2a, pants: 0x2e3442, hair: 0x6a4a2a, eye: 0x3a6a2a, h: 1.4, shoe: 0x6a6a6a, hs: 'kid' }, viktor: { top: 0x34343e, pants: 0x1c1c24, hair: 0x141414, eye: 0x2a2018, h: 1.5, skin: 0xe2d6c6, rings: .35, hs: 'kid' }, richard: { top: 0x24486e, pants: 0x3a3028, hair: 0x2a1a10, eye: 0x4a2a1a, h: 1.42, hs: 'kid' } }[who] || {};
    const R = human({ kid: true, h: D.h || 1.4, skin: D.skin || 0xe8c4a0, skinO: { rings: D.rings || .12 }, top: D.top, topO: { dirt: 6 }, pants: D.pants, pantsO: { seam: true, dirt: 8 }, hair: D.hair, hairStyle: D.hs, eye: D.eye, shoe: D.shoe || 0x2a2a30, sole: 0xe8e8e0, hood: true, cuff: 0x111111, lashes: true, eyeSize: 1.15, lid: .28, brow: D.hair, lip: 0xc07a70 });
    if (who === 'krueck') for (const sd of [-1, 1]) { const c = new T.Group(); c.position.set(sd * .3, .72, .1); R.g.add(c); const met = std(0x9a9ea2, { metalness: .75, roughness: .3 }); const tb = new T.Mesh(new T.CylinderGeometry(.016, .016, 1.1, 10), met); tb.position.y = -.15; c.add(tb); const cf = new T.Mesh(new T.TorusGeometry(.05, .012, 6, 12, Math.PI * 1.3), std(0x333333)); cf.position.y = .4; cf.rotation.x = Math.PI / 2; c.add(cf); const gp = new T.Mesh(new T.CylinderGeometry(.018, .018, .12, 8), std(0x222222)); gp.rotation.x = Math.PI / 2; gp.position.set(0, .2, .04); c.add(gp); const tip = new T.Mesh(new T.CylinderGeometry(.022, .022, .04, 8), std(0x111111)); tip.position.y = -.72; c.add(tip); R.crutch = R.crutch || []; R.crutch.push(c); }
    R.who = who; return R;
  };
  // ---------- Ruslan: 3 m, Bauarbeiter – Warnweste voller Zement und Blut, Arbeitshose mit Knieschonern, Stahlkappen-Stiefel, Werkzeuggürtel, Staubmaske am Hals
  //            blass, tiefe dunkle Augenhöhlen, starre kleine Pupillen, zu breites Grinsen, kurze dunkelbraune Haare, Bartstoppeln, zu lange Arme
  C.ruslan = function () {
    const R = human({ h: 3.0, skin: 0xcdb6a2, skinO: { pale: true, rings: .75, stubble: true, dirt: 10, scar: true }, top: 0x5a5852, topO: { dirt: 40, blood: 12 }, vest: 0xd8661a, bloody: 26, pants: 0x3a3f46, pantsO: { seam: true, dirt: 55, blood: 8 }, shoe: 0x3a2a1c, sole: 0x111111, boot: true, kneePad: true, belt: true, collar: true,
      hair: 0x3a2412, hairStyle: 'short', eye: 0x4a2a12, eyeGlow: 0x1a0800, irisK: .42, pupilK: .14, socket: 0x0a0204, sockA: .85, ridge: true, headK: 1.1, neckK: 1.25, eyeSize: 1.2, lid: .22, brow: 0x24140a, browAng: .32, lip: 0x7a4a44, mouthW: 1.25, teeth: true, grin: true, belly: .55, w: 1.08, armK: 1.13, bigHands: 1.25, glove: 0x8a8470, jaw: true, nose: 1.2 });
    R.isRuslan = true; R.face.gape(.18);
    // Werkzeuggürtel: Hammer, Maßband, Tasche, Bauhelm hängt hinten
    const s = R.s, tor = R.torso;
    const hm = new T.Group(); hm.position.set(-.17 * s, -.02 * s, .04 * s); tor.add(hm); const hh = new T.Mesh(new T.CylinderGeometry(.012 * s, .012 * s, .2 * s, 8), std(0x7a5228)); hh.position.y = -.08 * s; hm.add(hh); const hd = new T.Mesh(new T.BoxGeometry(.03 * s, .03 * s, .1 * s), std(0x6a6e72, { metalness: .8, roughness: .35 })); hm.add(hd);
    const tape = new T.Mesh(new T.BoxGeometry(.05 * s, .05 * s, .03 * s), std(0xe8c020, { roughness: .5 })); tape.position.set(.16 * s, -.01 * s, .07 * s); tor.add(tape);
    const pouch = new T.Mesh(new T.BoxGeometry(.08 * s, .09 * s, .05 * s), std(0x4a3420, { roughness: .9 })); pouch.position.set(.13 * s, -.04 * s, -.08 * s); tor.add(pouch);
    const helm = new T.Mesh(new T.SphereGeometry(.12 * s, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(0xd8b020, { roughness: .45 })); helm.position.set(-.05 * s, -.06 * s, -.15 * s); helm.rotation.x = -1.3; tor.add(helm);
    R.g.traverse((q) => { if (q.isMesh) { q.castShadow = true; } });
    return R; };
  // Nina 2 – die Backrooms-Oma: entstellt, Windel, schief, schwerhörig
  C.nina2 = function () { const R = human({ h: 1.55, fem: true, skin: 0xb0a090, skinO: { pale: true, rings: .7, veins: true, dirt: 20, scar: true }, top: 0x8a7a6a, topO: { dirt: 30, blood: 6 }, pants: 0xe8e4d8, hair: 0xd8d8d0, hairStyle: 'string', bare: true, bareLegs: true, eye: 0xc8c8c0, eyeWhite: 0xd8d0b0, irisK: .8, pupilK: .08, eyeSize: 1.35, lid: .15, socket: 0x200808, mouthW: 1.2, lip: 0x6a3a38, teeth: true, shoe: 0x8a7a6a, sole: 0x5a4a3a, brow: 0xc8c8c0 });
    R.face.gape(.7); R.face.eyes[1].scale.set(.6, .6, .6);
    const dia = new T.Mesh(new T.SphereGeometry(.2, 16, 12), cloth(0xeeeae0, { dirt: 20 })); dia.scale.set(1.0, .62, .8); dia.position.set(0, -.04, 0); R.hips.add(dia); R.baseTZ = .25; R.torso.rotation.z = .25; R.head.rotation.z = .5; R.isNina2 = true; return R; };
  // Die wahre Carolina
  C.carolina = function () { const R = human({ h: 2.6, fem: true, skin: 0xe2d0c4, skinO: { pale: true, veins: true, rings: .8 }, top: 0x141418, pants: 0x141418, hair: 0x0e0e12, hairStyle: 'long', eye: 0x000000, eyeWhite: 0x050505, irisK: .9, pupilK: .3, eyeSize: 1.4, lid: .1, mouthW: 1.4, teeth: true, belly: .9, w: 1.35, d: 1.35, bare: true, lip: 0x3a1010 });
    R.face.gape(.6); R.isCaro = true; return R; };
  // Nina (die echte, mit Besen) für die Filme
  C.nina = function () { const R = human({ h: 1.6, fem: true, skin: 0xe8c4a6, skinO: { rings: .2 }, top: 0xa04a6a, topO: { dirt: 4 }, pants: 0x4a3a5a, skirt: 0x4a3a5a, hair: 0xc8c8cc, hairStyle: 'bun', eye: 0x3a5a7a, lashes: true, lid: .3, brow: 0x8a8a8a, lip: 0xb06070, cuff: 0xa04a6a, shoe: 0x3a2a2a });
    const br = new T.Group(); br.position.set(0, -.08, .04); R.arms[1].hand.add(br); const st = new T.Mesh(new T.CylinderGeometry(.018, .018, 1.4, 10), std(0x8a5a2a, { roughness: .6 })); st.position.y = -.3; br.add(st); const bh = new T.Mesh(new T.CylinderGeometry(.06, .22, .4, 14), std(0xe0bc5a, { roughness: .95 })); bh.position.y = -1.15; br.add(bh); R.broom = br; R.isNina = true; return R; };
  // Pusha: kleine graue Hündin
  C.pusha = function () { const g = new T.Group(), f = std(0xffffff, { map: tex('fur', 64, 64, (q, w, h) => { q.fillStyle = '#5d5e66'; q.fillRect(0, 0, w, h); for (let i = 0; i < 800; i++) { q.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.1)'; q.fillRect(Math.random() * w, Math.random() * h, 1, 3); } }), roughness: .95 }), d = std(0x2a2b30);
    const body = ell(g, .15, .14, .3, f, 0, .34, 0); void body; const chest = ell(g, .13, .13, .13, f, 0, .36, .18); void chest;
    const head = piv(g, 0, .48, .3); ell(head, .11, .1, .11, f, 0, 0, 0); ell(head, .06, .05, .08, f, 0, -.03, .1); ell(head, .025, .02, .02, d, 0, -.01, .18, 8);
    for (const sd of [-1, 1]) { const e = ell(head, .03, .07, .015, d, sd * .07, .09, -.02, 8); e.rotation.z = sd * .35; ell(head, .018, .018, .012, new T.MeshBasicMaterial({ color: 0x050505 }), sd * .045, .02, .1, 8); }
    const legs = []; for (const [x, z] of [[-.08, .2], [.08, .2], [-.08, -.18], [.08, -.18]]) { const l = piv(g, x, .26, z); limb(l, .035, .028, .24, f); legs.push(l); }
    const tail = piv(g, 0, .42, -.28); const tl = new T.Mesh(new T.CylinderGeometry(.02, .012, .22, 6), f); tl.position.y = .1; tail.add(tl); tail.rotation.x = -.7;
    g.traverse((q) => { if (q.isMesh) q.castShadow = true; });
    const R = { g, head, legs, tail, ph: 0 }; R.anim = (mode, dt, spd) => { R.ph += dt * (spd || 1) * 10; legs.forEach((l, i) => l.rotation.x = mode === 'idle' ? 0 : Math.sin(R.ph + (i % 2 ? Math.PI : 0)) * .6); tail.rotation.z = Math.sin(R.ph * 1.5) * .6; }; return R; };
  // Bernhard (für das Verschlucker-Ende)
  C.bernhard = function () { const g = new T.Group(), sk = std(0xffffff, { map: skinTex(0x8a7468, { veins: true, dirt: 30 }), roughness: .6 }), fl = std(0x5a0c0c, { roughness: .4 }), dk = new T.MeshBasicMaterial({ color: 0x050000 }); const S1 = new T.SphereGeometry(1, 32, 24); const body = new T.Mesh(S1, sk); body.scale.set(1.45, 1.5, 1.25); body.position.y = 2; g.add(body); for (let i = 0; i < 4; i++) { const rl = new T.Mesh(new T.TorusGeometry(1.35 - Math.abs(i - 1.5) * .12, .12, 10, 32), sk); rl.rotation.x = Math.PI / 2; rl.position.y = 1.2 + i * .45; rl.scale.set(1.05, 1, .85); g.add(rl); } const hole = new T.Mesh(new T.CircleGeometry(.9, 32), dk); hole.position.set(0, 1.85, 1.26); hole.scale.set(.85, 1.2, 1); g.add(hole); const lip = new T.Mesh(new T.TorusGeometry(.9, .14, 10, 32), fl); lip.position.copy(hole.position); lip.scale.set(.85, 1.2, 1); g.add(lip); const head = new T.Mesh(new T.SphereGeometry(.2, 16, 12), sk); head.position.set(0, 3.6, .2); g.add(head); for (const s of [-1, 1]) { const l = new T.Mesh(new T.CylinderGeometry(.24, .2, .82, 14), sk); l.position.set(s * .62, .4, 0); g.add(l); } g.traverse((q) => { if (q.isMesh) q.castShadow = true; }); return { g }; };
  // Walross
  C.walross = function () { const g = new T.Group(), sk = std(0xffffff, { map: skinTex(0x6a5048, { dirt: 30 }), roughness: .7 }), bone = std(0xf0ead6, { roughness: .4 }); const b = new T.Mesh(new T.SphereGeometry(1, 24, 18), sk); b.scale.set(.8, .58, 1.05); b.position.y = .55; g.add(b); const h = ell(g, .32, .27, .28, sk, 0, .82, .85, 18); void h; ell(g, .2, .13, .12, sk, 0, .7, 1.08, 12); for (const s of [-1, 1]) { const t = new T.Mesh(new T.ConeGeometry(.05, .6, 8), bone); t.position.set(s * .1, .4, 1.1); t.rotation.x = Math.PI; g.add(t); ell(g, .035, .035, .02, new T.MeshBasicMaterial({ color: 0x050505 }), s * .14, .92, 1.08, 8); } g.traverse((q) => { if (q.isMesh) q.castShadow = true; }); return { g }; };
  // Apfel
  C.apple = function () { const g = new T.Group(); const a = new T.Mesh(new T.SphereGeometry(.07, 14, 10), std(0xb8181a, { roughness: .35 })); a.scale.y = .9; g.add(a); const st = new T.Mesh(new T.CylinderGeometry(.005, .006, .04, 5), std(0x4a2a10)); st.position.y = .07; g.add(st); const lf = new T.Mesh(new T.SphereGeometry(.02, 6, 4), std(0x3a6a2a)); lf.scale.set(1, .2, .5); lf.position.set(.02, .075, 0); g.add(lf); return { g }; };
})();

// ===== Figuren im Stil von „Viktors Apokalypse“ (gleicher Baukasten wie dort) =====
(function () {
  const T = THREE, A = window.APO, C = window.CH; if (!A) return;
  const part = A.part, grp = A.grp, box = () => A.GEO.box, sph = () => A.GEO.sph, cyl = () => A.GEO.cyl, cone = () => A.GEO.cone;
  // Rig aus der Apokalypse in unsere Schnittstelle (g, hips, torso, head, legs[{l,k,foot}], arms[{a,e,hand}], mouth, anim …) einpacken
  function wrap(r, H, o) { o = o || {};
    const g = new T.Group(); g.add(r.root); r.root.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(r.root); const k = H / Math.max(.1, bb.max.y - Math.min(0, bb.min.y)); r.root.scale.multiplyScalar(k); const sc = r.root.scale.y;
    const legs = r.legs.map((l) => { const f = new T.Group(); l.knee.add(f); return { l: l.leg, k: l.knee, foot: f }; });
    const uL = o.uL || .32, fL = o.fL || .36;
    const arms = r.arms.map((a) => { let h = a.hand; if (!h || h.parent !== a.elbow) { h = new T.Group(); h.position.set(0, -fL, .03); a.elbow.add(h); } return { a: a.arm, e: a.elbow, hand: h }; });
    const mouth = new T.Group(); mouth.position.set(0, o.mouthY || .078, o.mouthZ || .135); r.head.add(mouth);
    const gm = new T.Mesh(new T.BoxGeometry(o.mouthW || .075, 1, .014), new T.MeshBasicMaterial({ color: 0x1a0204 })); gm.scale.y = .001; gm.position.z = .004; mouth.add(gm);
    const tm = r.torso.children.find((q) => q.isMesh); const top = tm ? tm.material : new T.MeshLambertMaterial();
    const R = { g, rig: r, hips: r.hips, torso: r.torso, neck: r.neck, head: r.head, legs, arms, mouth, s: o.s || 1, ph: 0, hipH: r.hips.position.y, legL: o.legL || .46, armL: [uL * sc, fL * sc], baseTZ: 0, top, face: { gape: (q) => { gm.scale.y = .002 + q * .075; } } };
    R.anim = (m, dt, spd) => C.animate(R, m, dt, spd);
    g.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } });
    return R; }
  const LOOK = {
    // Richard: bärtiger Kämpfer mit Stirnband, Tanktop, Cargo, Stiefeln (wie in der Apokalypse)
    richard: { name: 'Richard', skin: '#d49e74', hair: 'undercut', hairColor: '#4a2f1c', eyes: '#2a6ac0', brows: 'dick', mouth: 'grinsen', nose: 'gross', beard: 'vollbart', glasses: 'keine', hat: 'stirnband', hatColor: '#c02a2a', top: 'tanktop', topColor: '#1a1a1a', pants: 'cargo', pantsColor: '#3a3a2a', shoeType: 'stiefel', shoes: '#4a2f1c', build: 'extrem', height: 'sehr_gross', scar: 'auge' },
    // Krücken-Kämpfer: Vokuhila, grauer Hoodie, Jogginghose, Sandalen
    krueck: { name: 'Krücken-Kämpfer', skin: '#e3b48f', hair: 'mullet', hairColor: '#5a3a22', eyes: '#4a2f1c', brows: 'normal', mouth: 'laecheln', nose: 'normal', beard: 'kein', glasses: 'keine', hat: 'keine', top: 'hoodie', topColor: '#c3c4c8', pants: 'jogging', pantsColor: '#3b3c41', shoeType: 'sandale', shoes: '#111111', build: 'muskuloes', height: 'sehr_gross', scar: 'keine' },
    // Nina: die Walross-Oma
    nina: { skin: '#e8c0a0', hair: 'wellig', hairColor: '#d8d8dc', beard: 'kein', brows: 'dick', mouth: 'grinsen', nose: 'knubbel', eyes: '#4a2f1c', glasses: 'rund', glassesColor: '#8a6a3a', top: 'pullover', topColor: '#a04a6a', pants: 'rock', pantsColor: '#5a4a6a', shoeType: 'lackschuh', shoes: '#3a2a2a', build: 'kraeftig', height: 'mittel', hat: 'keine', scar: 'keine' }
  };
  const H0 = (app) => { A.newMats(); return A.buildHuman(Object.assign({}, A.DEFAULT_CHAR, app)); };
  function omaExtras(r, app) { part(sph(), app.topColor, 0.34, 0.32, 0.3, 0, 0.22, 0.1, r.torso); part(sph(), app.pantsColor, 0.36, 0.2, 0.3, 0, -0.05, 0, r.hips);
    for (let k = 0; k < 11; k++) { const a = 1.0 + k * 0.42; part(sph(), k % 2 ? app.hairColor : '#c8c8cc', 0.11, 0.1, 0.11, Math.sin(a) * 0.16, 0.2 + (k % 3) * 0.06, Math.cos(a) * 0.16 - 0.02, r.head); }
    for (let k = 0; k < 3; k++) part(box(), '#b08870', 0.12 - k * 0.02, 0.006, 0.005, 0, 0.255 + k * 0.018, 0.132, r.head, { noShadow: true });
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const w = part(box(), '#b08870', 0.04, 0.005, 0.005, s * 0.09, 0.13 - k * 0.025, 0.132, r.head, { noShadow: true }); w.rotation.z = s * 0.5; } }
  C.kid = function (who) {
    let R;
    if (who === 'viktor') { A.newMats(); const r = A.buildViktor('grey'); R = wrap(r, 1.95, { uL: .84, fL: 1.1, legL: .73, mouthY: .085, mouthZ: .08, mouthW: .04 }); R.isViktor = true; }
    else { const app = LOOK[who] || LOOK.richard; R = wrap(H0(app), who === 'richard' ? 1.75 : 1.7);
      if (who === 'krueck') for (const sd of [-1, 1]) { const c = new T.Group(); c.position.set(sd * .36, .9, .12); R.g.add(c); const met = new T.MeshLambertMaterial({ color: 0x9a9ea2 }), blk = new T.MeshLambertMaterial({ color: 0x111111 }); const tb = new T.Mesh(new T.BoxGeometry(.035, 1.3, .035), met); tb.position.y = -.2; c.add(tb); const cf = new T.Mesh(new T.BoxGeometry(.1, .05, .1), blk); cf.position.y = .45; c.add(cf); const gp = new T.Mesh(new T.BoxGeometry(.04, .04, .14), blk); gp.position.set(0, .2, .05); c.add(gp); const tip = new T.Mesh(new T.BoxGeometry(.05, .05, .05), blk); tip.position.y = -.86; c.add(tip); R.crutch = R.crutch || []; R.crutch.push(c); } }
    R.who = who; return R; };
  // Ruslan: 3 m, Bauarbeiter in dreckiger Latzhose (grau/orange), langes Arbeitsshirt, Stiefel, Bartstoppeln, böser Blick
  C.ruslan = function () {
    const app = { name: 'Ruslan', skin: '#dcbca2', hair: 'kurz', hairColor: '#2a1a10', eyes: '#2a1408', brows: 'boese', mouth: 'zaehne', nose: 'gross', beard: 'stoppel', glasses: 'keine', hat: 'keine', top: 'pullover', topColor: '#5e5a52', pants: 'cargo', pantsColor: '#3e444c', shoeType: 'stiefel', shoes: '#3a2a1a', build: 'kraeftig', height: 'sehr_gross', scar: 'wange' };
    const r = H0(app); const bw = 1.2, fz = .126 * bw, P = app.pantsColor, OR = '#d8661a', DK = '#2a2e34', ns = { noShadow: true };
    // Latz vorne + hinten, Träger über die Schultern, Schnallen, Brusttasche, Gürtelzone
    part(box(), P, .36 * bw, .4, .02, 0, .27, fz + .012, r.torso); part(box(), OR, .36 * bw, .025, .022, 0, .46, fz + .014, r.torso, ns);
    part(box(), DK, .16, .12, .012, 0, .33, fz + .025, r.torso, ns); part(box(), OR, .16, .03, .014, 0, .39, fz + .027, r.torso, ns);
    part(box(), P, .36 * bw, .3, .02, 0, .22, -fz - .012, r.torso);
    for (const s of [-1, 1]) { const st = part(box(), P, .055, .02, .3 * bw, s * .11 * bw, .6, 0, r.torso); st.rotation.x = 0; part(box(), P, .055, .2, .02, s * .11 * bw, .5, fz + .012, r.torso); part(box(), P, .055, .42, .02, s * .1 * bw, .4, -fz - .012, r.torso); part(box(), '#b8bcc0', .045, .04, .02, s * .11 * bw, .44, fz + .026, r.torso, Object.assign({ metal: .8 }, ns)); }
    part(box(), P, .46 * bw, .12, .27 * bw, 0, .04, 0, r.torso);
    // orange Kniepolster-Taschen, Seitentaschen, Zollstocktasche
    for (const l of r.legs) { part(box(), OR, .15 * bw, .14, .02, 0, -.06, .085 * bw + .005, l.knee); part(box(), DK, .02, .16, .1, (l.leg.position.x > 0 ? 1 : -1) * .085 * bw, -.22, 0, l.leg); part(box(), OR, .021, .03, .1, (l.leg.position.x > 0 ? 1 : -1) * .086 * bw, -.15, 0, l.leg, ns); }
    // Schmutz, Zement, Blut
    const stains = [['#2a2620', .1, .08, .05, .2], ['#8a8478', -.08, .12, -.1, .3], ['#4a0c0a', .06, .06, .02, .36], ['#4a0c0a', -.05, .04, .08, .16], ['#2a2620', .02, .1, .1, .1]];
    for (const [c, x, w, hh, y] of stains) part(box(), c, w, hh, .01, x, y, fz + .024, r.torso, ns);
    for (const l of r.legs) { part(box(), '#8a8478', .1, .08, .01, .01, -.3, .086 * bw + .006, l.leg, ns); part(box(), '#2a2620', .08, .1, .01, -.02, -.3, .076 * bw + .005, l.knee, ns); }
    // Hammer in der Schlaufe am rechten Bein
    const hm = grp(r.legs[1].leg, .1 * bw, -.1, 0); part(box(), '#7a5228', .03, .3, .03, 0, -.1, 0, hm); part(box(), '#6a6e72', .12, .04, .04, 0, .06, 0, hm, { metal: .8 });
    // tief liegende, dunkle Augen
    for (const s of [-1, 1]) part(box(), '#1a0c08', .075, .05, .006, s * .058, .18, .133, r.head, Object.assign({ opacity: .55 }, ns));
    const R = wrap(r, 3.0); R.isRuslan = true; return R; };
  // Nina (die echte, mit Besen)
  C.nina = function () { const r = H0(LOOK.nina); omaExtras(r, LOOK.nina); const R = wrap(r, 1.6);
    const br = new T.Group(); br.position.set(0, -.02, .02); R.arms[1].hand.add(br); const st = new T.Mesh(new T.BoxGeometry(.035, 1.4, .035), new T.MeshLambertMaterial({ color: 0x8a5a2a })); st.position.y = -.3; br.add(st); const bh = new T.Mesh(new T.BoxGeometry(.3, .36, .1), new T.MeshLambertMaterial({ color: 0xe0bc5a })); bh.position.y = -1.15; br.add(bh); R.broom = br; R.isNina = true; return R; };
  // Nina 2 – die Backrooms-Oma: dürr, Windel, schief, milchige Augen
  C.nina2 = function () { const app = { skin: '#b4a494', hair: 'wellig', hairColor: '#d8d8d0', eyes: '#d8d8c8', brows: 'traurig', mouth: 'offen', nose: 'knubbel', beard: 'kein', glasses: 'keine', hat: 'keine', top: 'tanktop', topColor: '#8a7a6a', pants: 'kurz', pantsColor: '#ece8dc', shoeType: 'barfuss', shoes: '#111111', build: 'duenn', height: 'mittel', scar: 'kreuz' };
    const r = H0(app); omaExtras(r, Object.assign({}, app, { topColor: '#8a7a6a', pantsColor: '#ece8dc' })); part(sph(), '#f0ece0', .26, .16, .2, 0, -.06, 0, r.hips);
    for (const s of [-1, 1]) part(box(), '#3a1010', .03, .08, .006, s * .058, .14, .134, r.head, { noShadow: true });
    const R = wrap(r, 1.55); R.baseTZ = .25; R.torso.rotation.z = .25; R.head.rotation.z = .5; R.face.gape(.6); R.isNina2 = true; return R; };
  // Die wahre Carolina (wie in der Apokalypse: Emo, riesiger Bauch, Nietengürtel)
  C.carolina = function () { const app = { name: 'Carolina', skin: '#e8d2c4', hair: 'emo', hairColor: '#0e0e12', eyes: '#3a2a3a', brows: 'boese', mouth: 'ernst', nose: 'normal', beard: 'kein', glasses: 'keine', hat: 'keine', top: 'tanktop', topColor: '#141418', pants: 'skinny', pantsColor: '#141418', shoeType: 'stiefel', shoes: '#0e0e0e', build: 'extrem', height: 'sehr_gross', scar: 'keine' };
    const r = H0(app); const sk = '#e8d2c4', bk = '#0e0e12';
    const belly = grp(r.torso, 0, .05, .12); part(sph(), sk, .42, .36, .34, 0, -.08, .1, belly); part(sph(), sk, .36, .26, .3, 0, -.3, .12, belly); part(sph(), '#c8a898', .03, .03, .02, 0, -.1, .43, belly);
    part(sph(), bk, .44, .22, .32, 0, -.02, 0, r.hips); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; part(sph(), '#c8c8d0', .025, .025, .025, Math.sin(a) * .43, .08, Math.cos(a) * .31, r.hips); }
    part(box(), bk, .2, .16, .04, -.05, .22, .15, r.head).rotation.z = .4; part(box(), '#ff3a9a', .03, .18, .04, .07, .24, .14, r.head); for (const s of [-1, 1]) part(box(), bk, .07, .035, .01, s * .06, .155, .152, r.head);
    for (const a of r.arms) for (let k = 0; k < 4; k++) part(box(), k % 2 ? '#c02a2a' : '#141418', .13, .05, .13, 0, -.06 - k * .055, 0, a.elbow);
    r.root.scale.set(1.5, 1, 1.3); const R = wrap(r, 2.6); R.face.gape(.5); R.isCaro = true; return R; };
})();
