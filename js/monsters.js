'use strict';
// MAXI-D-MONSTER: die Figuren aus allen Spielen (Viktors Apokalypse, Nachtschicht, Richards Einkaufszentrum, Sophies Winter …)
// als 3D-Modelle für andere Spiele. MDM.build(art) → THREE.Group mit userData.anim(t).
(function () {
  const T = THREE;
  const L = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
  const B = (c) => new T.MeshBasicMaterial({ color: c });
  function m(par, geo, mat, x, y, z, sx, sy, sz, rx, ry, rz) { const o = new T.Mesh(geo, mat); o.position.set(x || 0, y || 0, z || 0); o.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); o.rotation.set(rx || 0, ry || 0, rz || 0); par.add(o); return o; }
  const G = { box: new T.BoxGeometry(1, 1, 1), sph: new T.SphereGeometry(1, 16, 12), cyl: new T.CylinderGeometry(1, 1, 1, 12), cone: new T.ConeGeometry(1, 1, 12) };
  function piv(par, x, y, z) { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; }
  function limb(par, len, w, mat, x, y, z) { const p = piv(par, x, y, z); m(p, G.box, mat, 0, -len / 2, 0, w, len, w); return p; }
  const K = {};
  // Viktor (Nachtschicht): dürr, heller Langkopf, schwarze Augenhöhlen, Zylinder, viel zu lange Arme
  K.viktor = () => {
    const g = new T.Group(), sk = L(0xe8e2d4), su = L(0x1a1a20), bk = B(0x000000);
    const legs = [-1, 1].map((s) => limb(g, 1.5, .14, su, s * .14, 1.5, 0));
    m(g, G.box, su, 0, 2.05, 0, .5, 1.1, .3);
    const neck = piv(g, 0, 2.6, 0); m(neck, G.cyl, sk, 0, .35, 0, .06, .7, .06);
    const head = piv(neck, 0, .75, 0); m(head, G.sph, sk, 0, .35, 0, .22, .45, .24);
    for (const s of [-1, 1]) m(head, G.sph, bk, s * .09, .45, .19, .06, .09, .04);
    m(head, G.box, bk, 0, .2, .21, .12, .02, .02);
    m(head, G.cyl, su, 0, .85, 0, .2, .35, .2); m(head, G.cyl, su, 0, .68, 0, .3, .03, .3);
    const tag = m(g, G.box, B(0xf2f2f2), .12, 2.3, .16, .14, .07, .01);
    const arms = [-1, 1].map((s) => { const a = limb(g, 1.9, .07, sk, s * .3, 2.5, 0); for (let i = 0; i < 4; i++) m(a, G.box, sk, -.04 + i * .027, -2.05, 0, .015, .3, .015); return a; });
    g.userData.anim = (t) => { legs[0].rotation.x = Math.sin(t * 2) * .3; legs[1].rotation.x = -Math.sin(t * 2) * .3; arms[0].rotation.x = Math.sin(t * 2 + 1) * .4; arms[1].rotation.x = -Math.sin(t * 2 + 1) * .4; head.rotation.z = Math.sin(t * .7) * .4; neck.rotation.x = Math.sin(t * .5) * .1; };
    void tag; return g;
  };
  // Daniel auf seinem Capybara
  K.daniel = () => {
    const g = new T.Group(), cap = L(0x8b5e3c), capd = L(0x6a4429), sk = L(0xc89a7a), sh = L(0x2a2a3a);
    m(g, G.sph, cap, 0, .9, 0, .7, .55, 1.1); const hd = m(g, G.box, cap, 0, 1.15, 1.05, .55, .5, .55); void hd;
    m(g, G.box, capd, 0, 1.02, 1.36, .45, .2, .1); for (const s of [-1, 1]) { m(g, G.sph, B(0x000000), s * .2, 1.25, 1.33, .05); m(g, G.sph, capd, s * .22, 1.42, 1.0, .08, .06, .06); }
    const legs = []; for (const [x, z] of [[-.4, .6], [.4, .6], [-.4, -.6], [.4, -.6]]) legs.push(limb(g, .55, .2, capd, x, .55, z));
    m(g, G.box, sh, 0, 1.75, -.1, .9, .9, .55); m(g, G.sph, sk, 0, 2.45, -.05, .3);
    for (const s of [-1, 1]) { const a = limb(g, .8, .22, sk, s * .55, 2.1, -.05); a.rotation.z = s * -.4; m(a, G.cyl, L(0x444444), 0, -.85, 0, .05, .7, .05).rotation.z = Math.PI / 2; for (const e of [-.35, .35]) m(a, G.cyl, L(0x222222), e, -.85, 0, .14, .08, .14).rotation.z = Math.PI / 2; }
    g.userData.anim = (t) => legs.forEach((l, i) => l.rotation.x = Math.sin(t * 6 + i * 1.6) * .5);
    return g;
  };
  // Das Walross (mit offenen Rippen, wie in Richards Laden)
  K.walross = () => {
    const g = new T.Group(), sk = L(0x6a5048), pale = L(0xb8a090), bone = L(0xe8e0c8), raw = L(0x5a0a0a);
    const body = m(g, G.sph, sk, 0, .9, 0, 1.2, .85, 1.6); void body;
    const head = piv(g, 0, 1.35, 1.35); m(head, G.sph, sk, 0, 0, 0, .65, .55, .6); m(head, G.sph, pale, 0, -.15, .45, .5, .3, .3);
    for (const s of [-1, 1]) { m(head, G.cone, L(0xf0ead6), s * .16, -.65, .45, .06, .7, .06, Math.PI); m(head, G.sph, B(0x111111), s * .25, .2, .45, .07); m(g, G.sph, raw, s * .95, .9, 0, .2, .55, .9); for (let i = 0; i < 5; i++) { const r = new T.Mesh(new T.TorusGeometry(.5, .05, 5, 10, Math.PI * .9), bone); r.position.set(s * .95, .9, -.4 + i * .2); r.rotation.y = Math.PI / 2; r.rotation.z = s > 0 ? -.4 : Math.PI + .4; g.add(r); } }
    for (const s of [-1, 1]) m(g, G.sph, sk, s * 1.1, .25, .7, .45, .12, .3);
    m(g, G.sph, sk, 0, .3, -1.6, .6, .15, .4);
    g.userData.anim = (t) => { head.rotation.x = Math.sin(t * 1.3) * .15; g.children[0].scale.y = .85 + Math.sin(t * 2) * .03; };
    return g;
  };
  // Ruslan, der Filialleiter (blau-weiß, breites Lächeln, Umhang)
  K.ruslan = () => {
    const g = new T.Group(), su = L(0x1e4aa0), wh = L(0xf2f2f2), sk = L(0xcfc6ae);
    const legs = [-1, 1].map((s) => limb(g, 1.3, .16, L(0x18181e), s * .15, 1.3, 0));
    m(g, G.box, su, 0, 1.85, 0, .62, 1.05, .32); m(g, G.box, wh, 0, 2.15, .17, .12, .4, .01);
    const cape = piv(g, 0, 2.35, -.17); m(cape, G.box, su, 0, -.8, 0, .7, 1.6, .03); m(cape, G.box, wh, 0, -.8, -.02, .7, .3, .03);
    const head = piv(g, 0, 2.45, 0); m(head, G.box, sk, 0, .3, 0, .42, .55, .4);
    m(head, G.box, wh, 0, .18, .21, .34, .08, .01); for (const s of [-1, 1]) m(head, G.sph, B(0x000000), s * .1, .38, .21, .05);
    const arms = [-1, 1].map((s) => limb(g, 1.6, .1, su, s * .38, 2.3, 0));
    g.userData.anim = (t) => { arms[0].rotation.x = -1 + Math.sin(t * 1.4) * .3; arms[1].rotation.x = -1 + Math.cos(t * 1.4) * .3; cape.rotation.x = .1 + Math.sin(t * 2) * .1; head.rotation.z = Math.sin(t * .4) > .7 ? 1.2 : .1; legs[0].rotation.x = Math.sin(t) * .2; legs[1].rotation.x = -Math.sin(t) * .2; };
    return g;
  };
  // Die wahre Carolina (blind, bleich, lange schwarze Haare, offener Kiefer)
  K.carolina = () => {
    const g = new T.Group(), sk = L(0xe8d2c4), dr = L(0x141418), hr = L(0x050505);
    m(g, G.cone, dr, 0, 1.3, 0, .9, 2.6, .9, Math.PI);
    const head = piv(g, 0, 2.7, 0); m(head, G.sph, sk, 0, .35, 0, .38, .5, .38); m(head, G.box, hr, 0, -.2, -.1, .8, 1.6, .5);
    m(head, G.box, B(0x200000), 0, .1, .3, .2, .35, .05); for (const s of [-1, 1]) m(head, G.sph, L(0xf4f4f4), s * .13, .45, .32, .08, .04, .03);
    const arms = [-1, 1].map((s) => { const a = limb(g, 2.2, .1, sk, s * .55, 2.4, 0); for (let i = 0; i < 4; i++) m(a, G.box, sk, -.05 + i * .033, -2.4, 0, .02, .4, .02); return a; });
    g.userData.anim = (t) => { arms[0].rotation.x = -.6 + Math.sin(t * .8) * .3; arms[1].rotation.x = -.6 - Math.sin(t * .8) * .3; head.rotation.y = Math.sin(t * .5) * .8; };
    return g;
  };
  // Bernhard der Verschlucker (riesiger Bauch mit Maul)
  K.bernhard = () => {
    const g = new T.Group(), sk = L(0x8a7468), fl = L(0x5a0c0c), th = L(0xece2c0);
    m(g, G.sph, sk, 0, 2, 0, 1.6, 1.8, 1.4); const maw = m(g, G.sph, B(0x050000), 0, 1.8, 1.25, .9, 1.1, .3);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; m(g, G.cone, th, Math.cos(a) * .85, 1.8 + Math.sin(a) * 1.05, 1.32, .06, .25, .06, 0, 0, a + Math.PI / 2); }
    m(g, G.sph, fl, 0, 1.8, 1.27, .95, 1.15, .25); m(g, G.sph, sk, 0, 4.1, .1, .6, .65, .6);
    for (const s of [-1, 1]) { m(g, G.sph, B(0x000000), s * .2, 4.2, .62, .06); limb(g, 1.6, .5, sk, s * 1.5, 3.1, 0).rotation.z = s * .5; limb(g, 1.2, .55, sk, s * .6, 1, 0); }
    g.userData.anim = (t) => { maw.scale.y = 1.1 + Math.sin(t * 1.5) * .25; };
    return g;
  };
  // Pusha (riesiger grauer Hund mit Menschenaugen)
  K.pusha = () => {
    const g = new T.Group(), f = L(0x5d5e66), d = L(0x2b2c30);
    m(g, G.sph, f, 0, 1.6, 0, .9, .8, 1.7);
    const head = piv(g, 0, 2.2, 1.6); m(head, G.sph, f, 0, 0, 0, .6, .55, .65); m(head, G.box, d, 0, -.2, .6, .35, .3, .4);
    for (const s of [-1, 1]) { m(head, G.sph, L(0xffffff), s * .2, .15, .52, .12, .08, .04); m(head, G.sph, L(0x3a6aa0), s * .2, .15, .55, .06, .06, .03); m(head, G.cone, f, s * .35, .55, -.1, .15, .45, .1); }
    const legs = []; for (const [x, z] of [[-.5, 1], [.5, 1], [-.5, -1], [.5, -1]]) legs.push(limb(g, 1.2, .25, d, x, 1.2, z));
    const tail = piv(g, 0, 1.8, -1.6); m(tail, G.box, f, 0, .3, -.3, .12, .12, .8);
    g.userData.anim = (t) => { tail.rotation.y = Math.sin(t * 6) * .6; head.rotation.y = Math.sin(t * .6) * .3; legs.forEach((l, i) => l.rotation.x = Math.sin(t * 4 + i * 1.6) * .3); };
    return g;
  };
  // Masik (schwarzer Geisterkater mit Hörnern und sechs Augen)
  K.masik = () => {
    const g = new T.Group(), b = L(0x0c0c0e), e = B(0xb0ff40);
    m(g, G.sph, b, 0, .55, 0, .45, .42, .8); const head = piv(g, 0, .85, .75); m(head, G.sph, b, 0, 0, 0, .35, .32, .32);
    for (let i = 0; i < 6; i++) m(head, G.sph, e, (i % 3 - 1) * .12, .06 + Math.floor(i / 3) * .1, .28, .04);
    for (const s of [-1, 1]) { m(head, G.cone, b, s * .2, .32, 0, .1, .25, .1); m(head, G.cone, L(0x3a3a3a), s * .12, .42, -.05, .04, .35, .04, -.4); }
    for (const [x, z] of [[-.25, .45], [.25, .45], [-.25, -.45], [.25, -.45]]) limb(g, .4, .1, b, x, .4, z);
    const tail = piv(g, 0, .7, -.75); m(tail, G.cyl, b, 0, .4, -.1, .05, .9, .05, -.4);
    g.userData.anim = (t) => { tail.rotation.z = Math.sin(t * 3) * .5; head.rotation.y = Math.sin(t) * .5; };
    return g;
  };
  // Nina (Besen-Oma)
  K.nina = () => {
    const g = new T.Group(), cl = L(0xa04a6a), sk = L(0xe8c0a0);
    m(g, G.cone, L(0x5a4a6a), 0, .7, 0, .5, 1.4, .5, Math.PI); m(g, G.box, cl, 0, 1.6, 0, .55, .7, .35);
    const head = piv(g, 0, 2.0, 0); m(head, G.sph, sk, 0, .2, 0, .22, .25, .22); m(head, G.sph, L(0xd8d8d8), 0, .38, -.05, .2, .14, .2);
    const br = piv(g, .4, 1.4, .2); m(br, G.cyl, L(0x8a6a3a), 0, 0, 0, .03, 2, .03); m(br, G.box, L(0xc8b070), 0, -1.05, 0, .35, .2, .15);
    g.userData.anim = (t) => { br.rotation.x = Math.sin(t * 3) * .4; head.rotation.z = Math.sin(t * .8) * .2; };
    return g;
  };
  // Der Stelzer (die Nacht der Stelzer)
  K.stelzer = () => {
    const g = new T.Group(), sk = L(0x3a3a40), e = B(0xff3020);
    const legs = [-1, 1].map((s) => limb(g, 7, .12, sk, s * .4, 7, 0));
    m(g, G.sph, sk, 0, 7.6, 0, .7, .9, .5); for (const s of [-1, 1]) m(g, G.sph, e, s * .2, 7.9, .42, .07);
    const arms = [-1, 1].map((s) => limb(g, 4, .06, sk, s * .7, 7.8, 0));
    g.userData.anim = (t) => { legs[0].rotation.x = Math.sin(t * 1.2) * .25; legs[1].rotation.x = -Math.sin(t * 1.2) * .25; arms[0].rotation.z = .2 + Math.sin(t) * .1; arms[1].rotation.z = -.2 - Math.sin(t) * .1; };
    return g;
  };
  // Grimmel (grüner Schnee-Dieb aus Sophies Winter)
  K.grimmel = () => {
    const g = new T.Group(), gr = L(0x5aa02a), d = L(0x2a5a1a);
    m(g, G.sph, gr, 0, .9, 0, .45, .55, .4); const head = piv(g, 0, 1.5, 0); m(head, G.sph, gr, 0, 0, 0, .35, .32, .32);
    m(head, G.box, B(0x200000), 0, -.08, .3, .3, .05, .02); for (const s of [-1, 1]) { m(head, G.sph, B(0xffe040), s * .13, .08, .28, .06); m(head, G.cone, gr, s * .32, .1, 0, .07, .3, .07, 0, 0, s * -1.2); }
    const sack = m(g, G.sph, L(0xd8d0c0), .5, 1.1, -.3, .35); void sack;
    [-1, 1].forEach((s) => limb(g, .55, .12, d, s * .18, .55, 0));
    g.userData.anim = (t) => { head.rotation.z = Math.sin(t * 3) * .2; g.children[0].position.y = .9 + Math.abs(Math.sin(t * 4)) * .1; };
    return g;
  };
  // DER ZEUGE (sitzend, riesiger kahler Kopf)
  K.zeuge = () => {
    const g = new T.Group(), sk = L(0xc8d4e8), ro = L(0x3a1a5a), go = L(0xd8a840);
    m(g, G.box, L(0x120a1a), 0, .6, -.3, 3, 1.2, 2.2); m(g, G.box, L(0x120a1a), 0, 3.5, -1.3, 3.2, 7, .5);
    m(g, G.cone, ro, 0, 2.2, -.3, 1.3, 3.2, 1.1); m(g, G.box, ro, 0, 1.3, .6, 1.6, .6, 1.8);
    const head = piv(g, 0, 4.2, -.3); m(head, G.sph, sk, 0, .8, 0, .8, 1.0, .85); m(head, G.box, go, 0, -.05, 0, 1, .12, 1);
    for (const s of [-1, 1]) { m(head, G.sph, L(0xffffff), s * .3, .9, .65, .22); m(head, G.sph, B(0x4a2a8a), s * .3, .9, .84, .1, .1, .04); }
    g.userData.anim = (t) => { head.rotation.y = Math.sin(t * .2) * .3; };
    return g;
  };
  // GROSSE MAMA (riesige Mutter mit langen Haaren und Schürze)
  K.mama = () => {
    const g = new T.Group(), sk = L(0xe0c4b0), dr = L(0x6a2a3a), ap = L(0xf2e8d8), hr = L(0x2a1a14);
    m(g, G.cone, dr, 0, 2.4, 0, 1.6, 4.8, 1.4, Math.PI); m(g, G.box, ap, 0, 2.2, .7, 1.1, 2.6, .05);
    const head = piv(g, 0, 4.9, 0); m(head, G.sph, sk, 0, .5, 0, .6, .7, .6); m(head, G.box, hr, 0, -.2, -.25, 1.3, 2.4, .5);
    for (const s of [-1, 1]) { m(head, G.sph, B(0xff2020), s * .2, .6, .52, .08); }
    m(head, G.box, B(0x200000), 0, .25, .56, .35, .12, .02);
    const arms = [-1, 1].map((s) => limb(g, 3.4, .2, sk, s * 1.0, 4.5, 0));
    g.userData.anim = (t) => { arms[0].rotation.x = -.4 + Math.sin(t * .9) * .4; arms[1].rotation.x = -.4 - Math.sin(t * .9) * .4; head.rotation.z = Math.sin(t * .5) * .15; };
    return g;
  };
  // Mathilda (Sophies Katze: weiß mit orange/schwarzen Flecken) – freundlich
  K.mathilda = () => {
    const g = new T.Group(), w = L(0xf6f2ec), o = L(0xe08a3a), b = L(0x1a1a1a);
    m(g, G.sph, w, 0, .5, 0, .4, .36, .7); m(g, G.sph, o, .15, .62, .2, .22, .18, .3); m(g, G.sph, b, -.18, .6, -.25, .2, .16, .25);
    const head = piv(g, 0, .82, .65); m(head, G.sph, w, 0, 0, 0, .3, .27, .27); m(head, G.sph, o, .12, .1, 0, .16, .14, .14);
    for (const s of [-1, 1]) { m(head, G.cone, s < 0 ? b : o, s * .17, .26, 0, .09, .2, .08); m(head, G.sph, B(0x3a8a3a), s * .1, .05, .24, .04); }
    for (const [x, z] of [[-.2, .4], [.2, .4], [-.2, -.4], [.2, -.4]]) limb(g, .35, .09, w, x, .35, z);
    const tail = piv(g, 0, .6, -.68); m(tail, G.cyl, o, 0, .35, -.1, .05, .8, .05, -.5);
    g.userData.anim = (t) => { tail.rotation.z = Math.sin(t * 2) * .5; head.rotation.y = Math.sin(t * .7) * .4; };
    return g;
  };
  // Der Schildkapitän
  K.kapitaen = () => {
    const g = new T.Group(), su = L(0x18284a), sk = L(0x8a9098);
    const legs = [-1, 1].map((s) => limb(g, 1.2, .18, L(0x141c30), s * .16, 1.2, 0));
    m(g, G.box, su, 0, 1.75, 0, .7, 1.0, .35); m(g, new T.CircleGeometry(.14, 5), B(0xd8d8d8), 0, 1.95, .18);
    const head = piv(g, 0, 2.3, 0); m(head, G.box, L(0x2a3a5a), 0, .25, 0, .42, .45, .42); m(head, G.box, B(0x050505), 0, .28, .21, .36, .14, .02); for (const s of [-1, 1]) m(head, G.sph, B(0xff2020), s * .08, .3, .22, .03);
    const arm = limb(g, 1.1, .12, su, -.45, 2.1, 0); const sh = m(arm, G.cyl, L(0x4a4e54), 0, -.6, .2, .5, .06, .5, Math.PI / 2); void sh; limb(g, 1.1, .12, su, .45, 2.1, 0);
    g.userData.anim = (t) => { legs[0].rotation.x = Math.sin(t * 2) * .3; legs[1].rotation.x = -Math.sin(t * 2) * .3; arm.rotation.x = -.6 + Math.sin(t) * .2; void sk; };
    return g;
  };
  const KINDS = Object.keys(K);
  const NAMES = { viktor: 'Viktor', daniel: 'Daniel', walross: 'Das Walross', ruslan: 'Ruslan', carolina: 'Die wahre Carolina', bernhard: 'Bernhard', pusha: 'Pusha', masik: 'Masik', nina: 'Nina', stelzer: 'Der Stelzer', grimmel: 'Grimmel', zeuge: 'Der Zeuge', mama: 'GROSSE MAMA', mathilda: 'Mathilda', kapitaen: 'Der Schildkapitän' };
  let BK = null;
  window.MDM = { KINDS, NAMES, build(k) { const g = (K[k] || K.viktor)(); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); g.userData.kind = k; return g; },
    // kleines Plüsch-Walross (Easteregg in allen Spielen)
    plush() { const g = new T.Group(), fur = L(0x9a7454), lt = L(0xc8a888), wh = L(0xfff8ec), bk = L(0x111111), pk = L(0xff8ab0); m(g, G.sph, fur, 0, .3, 0, .35, .3, .45); m(g, G.sph, fur, 0, .58, .3, .25); m(g, G.sph, lt, 0, .5, .5, .18, .11, .13); for (const s of [-1, 1]) { m(g, G.sph, bk, s * .1, .65, .5, .035); m(g, G.sph, pk, s * .18, .55, .46, .04, .025, .02); m(g, G.cone, wh, s * .055, .36, .57, .025, .18, .025, Math.PI); m(g, G.sph, fur, s * .32, .1, .15, .2, .05, .1); } return g; },
    // Modell zu wenigen Meshes zusammenbacken (für viele Hintergrund-Riesen): eine Zeichnung pro Farbe statt pro Körperteil
    bake(k) { BK = BK || {}; if (BK[k]) return BK[k].clone(); const g = this.build(k); g.updateMatrixWorld(true); const inv = new T.Matrix4().copy(g.matrixWorld).invert(); const groups = new Map();
      g.traverse((o) => { if (!o.isMesh) return; const mt = Array.isArray(o.material) ? o.material[0] : o.material; const key = mt.uuid; let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)); let e = groups.get(key); if (!e) groups.set(key, e = { m: mt, p: [], n: [], u: [] }); e.p.push(geo.attributes.position.array); e.n.push(geo.attributes.normal.array); e.u.push(geo.attributes.uv ? geo.attributes.uv.array : new Float32Array(geo.attributes.position.count * 2)); });
      const out = new T.Group(); for (const e of groups.values()) { const cat = (arr, sz) => { const n = arr.reduce((a, b) => a + b.length, 0), r = new Float32Array(n); let k2 = 0; for (const a of arr) { r.set(a, k2); k2 += a.length; } return new T.BufferAttribute(r, sz); }; const geo = new T.BufferGeometry(); geo.setAttribute('position', cat(e.p, 3)); geo.setAttribute('normal', cat(e.n, 3)); geo.setAttribute('uv', cat(e.u, 2)); geo.computeBoundingSphere(); out.add(new T.Mesh(geo, e.m)); }
      BK[k] = out; return out.clone(); } };
})();
