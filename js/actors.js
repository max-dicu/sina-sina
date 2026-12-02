'use strict';
// THE SINA SINA RESTAURANT – Koch und Gäste (Figuren im Stil von Viktors Apokalypse + Monster-Modelle)
(function () {
  const T = THREE, SS = window.SS;
  const fitH = (g, h) => { g.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(g); const s = h / Math.max(.05, bb.max.y - Math.min(0, bb.min.y)); g.scale.multiplyScalar(s); return s; };
  // Apokalypse-Rig (APO) in die gemeinsame Schnittstelle packen (wie in 5 Nächte mit Ruslan)
  function wrapApo(r, H) { const g = new T.Group(); g.add(r.root); r.root.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(r.root); r.root.scale.multiplyScalar(H / (bb.max.y - Math.min(0, bb.min.y)));
    const legs = r.legs.map((l) => { const f = new T.Group(); l.knee.add(f); return { l: l.leg, k: l.knee, foot: f }; }); const arms = r.arms.map((a) => { let h = a.hand; if (!h || h.parent !== a.elbow) { h = new T.Group(); h.position.set(0, -.36, .03); a.elbow.add(h); } return { a: a.arm, e: a.elbow, hand: h }; });
    const R = { g, hips: r.hips, torso: r.torso, neck: r.neck, head: r.head, legs, arms, s: 1, ph: 0, hipH: r.hips.position.y, legL: .46, baseTZ: 0 }; R.anim = (m, dt, spd) => CH.animate(R, m, dt, spd); g.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return R; }
  // Koch: weiße Jacke, karierte Hose, Kochmütze, Schürze
  SS.makeChef = function () { APO.newMats(); const r = APO.buildHuman(Object.assign({}, APO.DEFAULT_CHAR, { name: 'Koch', skin: '#e3b48f', hair: 'kurz', hairColor: '#3a2412', eyes: '#3a6ac0', brows: 'normal', mouth: 'laecheln', nose: 'normal', beard: 'kein', glasses: 'keine', hat: 'keine', top: 'pullover', topColor: '#f4f2ec', pants: 'karo', pantsColor: '#2a2a2e', shoeType: 'sneaker', shoes: '#1a1a1a', build: 'normal', height: 'mittel', scar: 'keine' }));
    const P = APO.part, box = APO.GEO.box, cyl = APO.GEO.cyl, sph = APO.GEO.sph;
    P(cyl, '#ffffff', .16, .06, .16, 0, .31, 0, r.head); P(sph, '#ffffff', .2, .14, .2, 0, .42, 0, r.head); P(sph, '#ffffff', .12, .1, .12, .08, .45, .06, r.head); P(sph, '#ffffff', .12, .1, .12, -.08, .45, -.05, r.head);
    P(box, '#e8e4dc', .4, .5, .02, 0, .2, .14, r.torso); P(box, '#c82a2a', .2, .06, .02, 0, .56, .14, r.torso); for (let i = 0; i < 3; i++) P(sph, '#d8d8d8', .015, .015, .01, .06, .48 - i * .1, .145, r.torso);
    const R = wrapApo(r, 1.78); R.isChef = true; return R; };
  // Alien von Carolina: grün, großer Kopf, schwarze Mandelaugen, Antennen, Anzug
  function makeAlien() { const g = new T.Group(); const sk = new T.MeshPhysicalMaterial({ color: 0x6ad86a, roughness: .35, clearcoat: .6 }), suit = new T.MeshStandardMaterial({ color: 0x3a2a6a, roughness: .4, metalness: .4 }), eye = new T.MeshPhysicalMaterial({ color: 0x050508, roughness: .05, clearcoat: 1 });
    const m = (geo, mt, x, y, z, sx, sy, sz) => { const o = new T.Mesh(geo, mt); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; g.add(o); return o; }; const S = new T.SphereGeometry(1, 20, 14), C = new T.CylinderGeometry(1, 1, 1, 14);
    const hips = new T.Group(); hips.position.y = .62; g.add(hips); const torso = new T.Group(); hips.add(torso); const to = new T.Mesh(S, suit); to.scale.set(.2, .32, .15); to.position.y = .25; torso.add(to);
    const neck = new T.Group(); neck.position.y = .55; torso.add(neck); const head = new T.Group(); head.position.y = .05; neck.add(head); const hd = new T.Mesh(S, sk); hd.scale.set(.28, .34, .26); hd.position.y = .3; head.add(hd);
    for (const s of [-1, 1]) { const e = new T.Mesh(S, eye); e.scale.set(.09, .05, .03); e.position.set(s * .11, .3, .23); e.rotation.z = s * .4; head.add(e); const an = new T.Mesh(C, sk); an.scale.set(.012, .22, .012); an.position.set(s * .1, .68, 0); an.rotation.z = -s * .3; head.add(an); const ab = new T.Mesh(S, new T.MeshBasicMaterial({ color: 0xc8ff40 })); ab.scale.setScalar(.035); ab.position.set(s * .14, .78, 0); head.add(ab); }
    const legs = [-1, 1].map((s) => { const l = new T.Group(); l.position.set(s * .09, 0, 0); hips.add(l); const u = new T.Mesh(C, suit); u.scale.set(.05, .32, .05); u.position.y = -.16; l.add(u); const k = new T.Group(); k.position.y = -.32; l.add(k); const lo = new T.Mesh(C, suit); lo.scale.set(.04, .3, .04); lo.position.y = -.15; k.add(lo); const f = new T.Group(); f.position.y = -.3; k.add(f); const ft = new T.Mesh(S, sk); ft.scale.set(.05, .03, .09); ft.position.z = .03; f.add(ft); return { l, k, foot: f }; });
    const arms = [-1, 1].map((s) => { const a = new T.Group(); a.position.set(s * .2, .48, 0); torso.add(a); const u = new T.Mesh(C, suit); u.scale.set(.035, .3, .035); u.position.y = -.15; a.add(u); const e = new T.Group(); e.position.y = -.3; a.add(e); const lo = new T.Mesh(C, sk); lo.scale.set(.03, .3, .03); lo.position.y = -.15; e.add(lo); const h = new T.Group(); h.position.y = -.32; e.add(h); for (let i = 0; i < 3; i++) { const f = new T.Mesh(C, sk); f.scale.set(.008, .09, .008); f.position.set((i - 1) * .02, -.04, 0); h.add(f); } return { a, e, hand: h }; });
    const R = { g, hips, torso, neck, head, legs, arms, s: 1, ph: 0, hipH: .62, legL: .32, baseTZ: 0 }; R.anim = (md, dt, spd) => CH.animate(R, md, dt, spd); return R; }
  // Gast bauen: liefert { g, anim(mode, dt), sit(on), rig?, eatPose(t) }
  SS.makeCustomer = function (kind) {
    const C = SS.CUST[kind]; const md = C.model; let R = null, g;
    if (md === 'alien') { R = makeAlien(); g = R.g; fitH(g, C.h); }
    else if (md.startsWith('ch:')) { const who = md.slice(3); R = who === 'richard' || who === 'viktor' ? CH.kid(who) : CH[who](); g = R.g; fitH(g, C.h); }
    else { g = new T.Group(); const m = MDM.build(md.slice(4)); g.add(m); fitH(g, C.h); g.userData.mdm = m; }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
    const A = { kind, g, R, t: Math.random() * 10, sitting: false };
    A.anim = (mode, dt) => { A.t += dt; if (R) { if (A.sitting) { R.anim('idle', dt); R.hips.position.y = R.hipH * .55; R.legs.forEach((l) => { l.l.rotation.x = -1.45; l.k.rotation.x = 1.45; }); R.torso.rotation.x = .05; } else R.anim(mode === 'walk' ? 'walk' : 'idle', dt, mode === 'walk' ? 1.1 : 1); }
      else { const m = g.userData.mdm; if (m && m.userData.anim) m.userData.anim(A.t * (mode === 'walk' ? 1.6 : .6)); m.position.y = mode === 'walk' ? Math.abs(Math.sin(A.t * 8)) * .04 : 0; } };
    // Essen: Arme zum Mund, Kopf nicken · Verschlucker: Riesenschluck
    A.eat = (dt, fast) => { if (R) { const k = Math.sin(A.t * (fast ? 14 : 6)); R.arms[1].a.rotation.x = -1.6 - Math.max(0, k) * .6; R.arms[1].e.rotation.x = -1.4; R.head.rotation.x = .15 + Math.max(0, k) * .12; } else { const m = g.userData.mdm; if (m) { m.rotation.x = Math.sin(A.t * (fast ? 16 : 7)) * .08; m.scale.y = 1 + Math.max(0, Math.sin(A.t * (fast ? 16 : 7))) * (fast ? .15 : .04); } } };
    A.react = (good) => { if (R) { R.arms.forEach((a, i) => { a.a.rotation.x = good ? -2.8 : -.3; a.a.rotation.z = (i ? 1 : -1) * (good ? .4 : .1); }); R.head.rotation.x = good ? -.2 : .4; } };
    return A; };
})();
