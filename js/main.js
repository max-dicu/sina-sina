'use strict';
// THE SINA SINA RESTAURANT – Spiel: Renderer, Steuerung, Kochen, Gäste-KI, Wirtschaft, UI, Speichern, Ton
(function () {
  const T = THREE, SS = window.SS, $ = (id) => document.getElementById(id);
  const V = (x, y, z) => new T.Vector3(x, y, z), R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, pick = (a) => a[Math.floor(Math.random() * a.length)];
  const ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const isTouch = matchMedia('(pointer:coarse)').matches; const DEBUG = /debug/.test(location.search);
  // ================= Speicherstand =================
  const KEY = 'sinasina-v1';
  const fresh = () => ({ v: 1, money: 120, rep: 1.0, day: 1, rec: SS.REC.filter((r) => r.start).map((r) => r.id), disc: [], up: {}, served: 0, seen: {}, ach: {}, earned: 0, set: { q: 'auto', vol: .8, music: .5 }, perfectRun: 0 });
  let SV = fresh(); try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) SV = Object.assign(fresh(), s); } catch (e) { /* neu */ }
  const hasSave = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) { /* voll */ } };
  // ================= Renderer (wie gewünscht konfiguriert; r128: outputEncoding = SRGBColorSpace) =================
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', stencil: false, depth: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; renderer.physicallyCorrectLights = false;
  $('view').appendChild(renderer.domElement);
  const scene = new T.Scene(); scene.fog = new T.Fog(0xc8d8e8, 40, 140);
  const camera = new T.PerspectiveCamera(55, innerWidth / innerHeight, .05, 400);
  // Himmel (Tageszeit)
  const skyU = { top: { value: new T.Color() }, bot: { value: new T.Color() } }; const sky = new T.Mesh(new T.SphereGeometry(300, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 p; void main(){ float h = normalize(p).y; gl_FragColor = vec4(mix(bot, top, smoothstep(-.05, .45, h)), 1.); }' })); scene.add(sky);
  // Umgebungs-Reflexionen (PMREM aus einer warmen Raumszene)
  { const pm = new T.PMREMGenerator(renderer); const es = new T.Scene(); es.background = new T.Color(0x8a8884); const l1 = new T.Mesh(new T.SphereGeometry(1, 8, 8), new T.MeshBasicMaterial({ color: 0xffd8a0 })); l1.position.set(0, 4, 0); l1.scale.set(6, .3, 6); es.add(l1); const l2 = new T.Mesh(new T.BoxGeometry(2, 3, .2), new T.MeshBasicMaterial({ color: 0xbfe0ff })); l2.position.set(0, 1.5, 6); es.add(l2); scene.environment = pm.fromScene(es, .04).texture; pm.dispose(); }
  // ================= Nachbearbeitung =================
  let composer = null, bloom = null, grade = null, ssao = null, fxaa = null, Q = null;
  const QUAL = { low: { pr: .75, sh: 0, bloom: false, ssao: false, msaa: false, puffs: 40 }, medium: { pr: 1, sh: 1024, bloom: true, ssao: false, msaa: false, puffs: 90 }, high: { pr: 1.5, sh: 2048, bloom: true, ssao: false, msaa: true, puffs: 160 }, ultra: { pr: 2, sh: 4096, bloom: true, ssao: true, msaa: true, puffs: 220 }, cine: { pr: 'k4', sh: 4096, bloom: true, ssao: true, msaa: true, puffs: 260 } };
  const QNAME = { auto: 'Automatisch', low: 'Niedrig', medium: 'Mittel', high: 'Hoch', ultra: 'Ultra', cine: '4K Cinematic' };
  let qLevel = SV.set.q === 'auto' ? 'medium' : SV.set.q;
  function applyQuality(lv) { qLevel = lv; Q = QUAL[lv]; const maxT = renderer.capabilities.maxTextureSize || 4096;
    let pr = Q.pr === 'k4' ? Math.min(3840 / innerWidth, maxT / innerWidth, 4) : Math.min(window.devicePixelRatio || 1, Q.pr); renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight);
    renderer.shadowMap.enabled = Q.sh > 0; if (W) { W.sun.castShadow = Q.sh > 0; W.sun.shadow.mapSize.set(Q.sh || 512, Q.sh || 512); if (W.sun.shadow.map) { W.sun.shadow.map.dispose(); W.sun.shadow.map = null; } W.lightShadow.castShadow = Q.sh >= 2048; W.lightShadow.shadow.mapSize.set(1024, 1024); scene.traverse((o) => { if (o.material && o.material.needsUpdate !== undefined) o.material.needsUpdate = true; }); }
    if (puffs) puffs.setMax(Q.puffs);
    const w = Math.floor(innerWidth * pr), h = Math.floor(innerHeight * pr); const isGL2 = renderer.capabilities.isWebGL2;
    const rt = Q.msaa && isGL2 && T.WebGLMultisampleRenderTarget ? new T.WebGLMultisampleRenderTarget(w, h, { format: T.RGBAFormat, encoding: T.sRGBEncoding }) : new T.WebGLRenderTarget(w, h, { format: T.RGBAFormat });
    composer = new T.EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(w, h); composer.addPass(new T.RenderPass(scene, camera));
    ssao = null; if (Q.ssao && T.SSAOPass) { ssao = new T.SSAOPass(scene, camera, w, h); ssao.kernelRadius = .35; ssao.minDistance = .0008; ssao.maxDistance = .06; composer.addPass(ssao); }
    bloom = null; if (Q.bloom && T.UnrealBloomPass) { bloom = new T.UnrealBloomPass(new T.Vector2(w / 2, h / 2), .32, .55, .82); composer.addPass(bloom); }
    grade = new T.ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: .32 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D tDiffuse; uniform float vig; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 col = c.rgb; col = mix(vec3(dot(col, vec3(.299,.587,.114))), col, 1.08); col *= vec3(1.03, 1.0, .95); col = (col - .5) * 1.05 + .5; vec2 q = vUv - .5; col *= 1. - dot(q, q) * vig * 1.6; gl_FragColor = vec4(col, c.a); }' }); composer.addPass(grade);
    fxaa = null; if (!rt.isWebGLMultisampleRenderTarget && T.FXAAShader) { fxaa = new T.ShaderPass(T.FXAAShader); fxaa.uniforms.resolution.value.set(1 / w, 1 / h); composer.addPass(fxaa); }
    $('qInfo') && ($('qInfo').textContent = QNAME[lv] + (lv === 'cine' ? ` · ${w}×${h}` : '')); }
  addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); applyQuality(qLevel); });
  // automatische Qualität: misst die Bildrate und passt an
  const autoQ = { t: 0, n: 0, done: SV.set.q !== 'auto' }; function autoTune(dt) { if (autoQ.done) return; autoQ.t += dt; autoQ.n++; if (autoQ.t > 4) { const fps = autoQ.n / autoQ.t; autoQ.t = 0; autoQ.n = 0; const order = ['low', 'medium', 'high', 'ultra']; const i = order.indexOf(qLevel); if (fps < 32 && i > 0) applyQuality(order[i - 1]); else if (fps > 57 && i < 2) applyQuality(order[i + 1]); else autoQ.done = true; } }
  // ================= Welt =================
  let W = null, puffs = null; W = SS.buildWorld(scene, SV); puffs = SS.Particles(scene, 120); applyQuality(qLevel);
  // ================= Ton (synthetisch) =================
  let AC = null, MV = null; const au = () => { if (AC) { if (AC.state === 'suspended') AC.resume(); return; } try { AC = new (window.AudioContext || window.webkitAudioContext)(); MV = AC.createGain(); MV.gain.value = SV.set.vol; MV.connect(AC.destination); startAmb(); } catch (e) { AC = null; } };
  function tone(f, d, o) { if (!AC) return; o = o || {}; const t = AC.currentTime + (o.delay || 0); const os = AC.createOscillator(), g = AC.createGain(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.slide) os.frequency.exponentialRampToValueAtTime(Math.max(20, f * o.slide), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol || .15, t + (o.a || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + d); os.connect(g); g.connect(o.out || MV); os.start(t); os.stop(t + d + .05); }
  let NB = null; function nz(d, o) { if (!AC) return; o = o || {}; if (!NB) { NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const a = NB.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const t = AC.currentTime + (o.delay || 0); const s = AC.createBufferSource(); s.buffer = NB; s.loop = !!o.loop; const fl = AC.createBiquadFilter(); fl.type = o.ft || 'lowpass'; fl.frequency.value = o.f || 900; const g = AC.createGain(); g.gain.setValueAtTime(o.vol || .2, t); if (!o.loop) g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl); fl.connect(g); g.connect(o.out || MV); s.start(t); if (!o.loop) s.stop(t + d + .05); return g; }
  const SND = { chop: () => { nz(.06, { f: 3000, ft: 'highpass', vol: .25 }); tone(180, .05, { vol: .1 }); }, place: () => tone(420, .06, { type: 'triangle', vol: .1 }), pick: () => tone(620, .05, { type: 'triangle', vol: .08 }), ding: () => { tone(1320, .5, { vol: .12 }); tone(1760, .6, { vol: .08, delay: .08 }); }, cash: () => { nz(.08, { f: 4000, ft: 'highpass', vol: .2 }); tone(1568, .25, { vol: .12, delay: .05 }); tone(2093, .35, { vol: .1, delay: .12 }); }, door: () => { tone(988, .3, { vol: .08 }); tone(1318, .5, { vol: .07, delay: .12 }); }, bad: () => tone(160, .4, { type: 'sawtooth', vol: .12, slide: .6 }), burn: () => nz(.6, { f: 500, vol: .2 }), step: () => nz(.05, { f: 500, vol: .06 }), babble: (p) => { for (let i = 0; i < 4; i++) tone(p * R(.8, 1.3), .08, { type: 'square', vol: .03, delay: i * .09 }); }, gulp: () => { tone(120, .4, { vol: .3, slide: .4 }); nz(.3, { f: 300, vol: .2, delay: .1 }); }, ach: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, .3, { type: 'triangle', vol: .1, delay: i * .1 })); } };
  let sizzleG = null, crowdG = null; function startAmb() { sizzleG = nz(1, { f: 5200, ft: 'highpass', vol: 0, loop: true }); crowdG = nz(1, { f: 700, vol: 0, loop: true }); music(); }
  let musT = 0; function music() { if (!AC) return; const ch = [[261.6, 329.6, 392, 493.9], [220, 277.2, 329.6, 415.3], [293.7, 349.2, 440, 523.3], [196, 246.9, 293.7, 370]]; let i = 0; const out = AC.createGain(); out.gain.value = .5; out.connect(MV); SND.musOut = out; setInterval(() => { if (!AC || document.hidden) return; out.gain.value = SV.set.music * .5; const c = ch[i++ % 4]; c.forEach((f, k) => tone(f / 2, 2.2, { type: 'triangle', vol: .02, a: .3, delay: k * .02, out })); tone(c[(i * 3) % 4], .35, { type: 'sine', vol: .025, delay: .6, out }); tone(c[(i * 5) % 4] * 2, .3, { type: 'sine', vol: .02, delay: 1.2, out }); }, 2400); }
  // ================= Spielzustand =================
  const S = { state: 'title', t: 0, dayT: 0, DAY: 300, open: false, held: null, cust: [], tickets: [], nextCust: 3, events: [], todaySpecial: null, todayStats: { earned: 0, tips: 0, served: 0, angry: 0, spent: 0 }, cam: { yaw: Math.PI, pitch: .55, dist: 6.2, top: false }, perfectStreak: 0 };
  const P = { x: 0, z: -3.2, yaw: Math.PI, vx: 0, vz: 0, chop: 0 };
  const chef = SS.makeChef(); scene.add(chef.g);
  const holdG = new T.Group(); chef.g.add(holdG); holdG.position.set(0, 1.08, .42);
  // ---------- Eingabe ----------
  const K = {}; let useEdge = false, mouseDrag = null;
  addEventListener('keydown', (e) => { if (e.target && /INPUT/.test(e.target.tagName)) return; K[e.code] = true; au(); if (e.repeat) { if (e.code === 'KeyE') useEdge = true; return; } if (e.code === 'KeyE' || e.code === 'Space') useEdge = true; if (S.state !== 'play') { if (e.code === 'Escape' && S.state === 'pause') togglePause(); return; } if (e.code === 'Tab') { e.preventDefault(); S.cam.top = !S.cam.top; } if (e.code === 'KeyB') openBook(); if (e.code === 'KeyL') openShop(); if (e.code === 'Escape') togglePause(); if (e.code === 'KeyQ') dropHeld(); });
  addEventListener('keyup', (e) => { K[e.code] = false; });
  renderer.domElement.addEventListener('mousedown', (e) => { mouseDrag = { x: e.clientX, y: e.clientY }; au(); }); addEventListener('mouseup', () => { mouseDrag = null; });
  // Shiftlock: im Spiel ist die Maus automatisch gesperrt; Shift schaltet ihn aus/ein, Rennen mit Strg
  let slock = false, slWant = true; const slI = document.createElement('div'); slI.className = 'pill'; slI.style.cssText = 'position:fixed;bottom:12px;left:50%;transform:translateX(-50%);z-index:12;font-size:13px;pointer-events:none;display:none'; slI.textContent = '🔒 Shiftlock an · Shift = aus · Strg = rennen · Esc = Maus frei'; document.body.appendChild(slI);
  const lockMouse = () => { if (!isTouch && slWant && !slock && S.state === 'play') try { renderer.domElement.requestPointerLock(); } catch (e) { /* egal */ } };
  document.addEventListener('pointerlockchange', () => { slock = document.pointerLockElement === renderer.domElement; slI.style.display = slock ? 'block' : 'none'; });
  renderer.domElement.addEventListener('click', () => lockMouse());
  addEventListener('keydown', (e) => { if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat && S.state === 'play' && !isTouch) { slWant = !slock; if (slock) document.exitPointerLock(); else lockMouse(); } });
  addEventListener('mousemove', (e) => { if (slock && S.state === 'play') { S.cam.yaw -= e.movementX * .0032; S.cam.pitch = clamp(S.cam.pitch + e.movementY * .0026, .12, 1.35); return; } if (!mouseDrag) return; S.cam.yaw -= (e.clientX - mouseDrag.x) * .006; S.cam.pitch = clamp(S.cam.pitch + (e.clientY - mouseDrag.y) * .004, .12, 1.35); mouseDrag.x = e.clientX; mouseDrag.y = e.clientY; });
  renderer.domElement.addEventListener('wheel', (e) => { S.cam.dist = clamp(S.cam.dist + e.deltaY * .006, 2.6, 14); e.preventDefault(); }, { passive: false });
  // Touch: Joystick links, Kamera ziehen rechts
  const TJ = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, TC = { id: null, x: 0, y: 0 };
  if (isTouch) { $('touch').classList.remove('hide'); const ts = renderer.domElement;
    ts.addEventListener('touchstart', (e) => { au(); for (const t of e.changedTouches) { if (t.clientX < innerWidth * .45 && TJ.id === null) { TJ.id = t.identifier; TJ.x = t.clientX; TJ.y = t.clientY; $('joy').style.left = (t.clientX - 60) + 'px'; $('joy').style.top = (t.clientY - 60) + 'px'; $('joy').classList.add('on'); } else if (TC.id === null) { TC.id = t.identifier; TC.x = t.clientX; TC.y = t.clientY; } } e.preventDefault(); }, { passive: false });
    ts.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) { if (t.identifier === TJ.id) { TJ.dx = clamp((t.clientX - TJ.x) / 50, -1, 1); TJ.dy = clamp((t.clientY - TJ.y) / 50, -1, 1); $('joyK').style.transform = `translate(${TJ.dx * 34}px,${TJ.dy * 34}px)`; } else if (t.identifier === TC.id) { S.cam.yaw -= (t.clientX - TC.x) * .008; S.cam.pitch = clamp(S.cam.pitch + (t.clientY - TC.y) * .005, .12, 1.35); TC.x = t.clientX; TC.y = t.clientY; } } e.preventDefault(); }, { passive: false });
    const end = (e) => { for (const t of e.changedTouches) { if (t.identifier === TJ.id) { TJ.id = null; TJ.dx = TJ.dy = 0; $('joy').classList.remove('on'); $('joyK').style.transform = ''; } if (t.identifier === TC.id) TC.id = null; } }; ts.addEventListener('touchend', end); ts.addEventListener('touchcancel', end);
    const tb = (id, f) => $(id).addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); au(); f(); }, { passive: false }); tb('tUse', () => { useEdge = true; }); tb('tDrop', () => dropHeld()); tb('tBook', () => openBook()); tb('tShop', () => openShop()); tb('tCam', () => { S.cam.top = !S.cam.top; }); tb('tPause', () => togglePause()); }
  // ================= UI-Helfer =================
  function toast(t, d) { const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = t; $('toasts').appendChild(el); setTimeout(() => el.classList.add('out'), (d || 2.6) * 1000); setTimeout(() => el.remove(), (d || 2.6) * 1000 + 600); }
  function banner(t, sub) { const b = $('banner'); b.innerHTML = `<div>${t}</div><small>${sub || ''}</small>`; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
  const fmt = (n) => Math.round(n).toLocaleString('de-DE');
  const stars = (r) => { let s = ''; for (let i = 1; i <= 5; i++) s += r >= i ? '★' : r >= i - .5 ? '⯪' : '☆'; return s; };
  const EMO = { walross: '🦭', pusha: '🐕', masik: '🐈', nina: '👵', nina2: '🧟‍♀️', ruslan: '👷', viktor: '🎩', richard: '🧔', daniel: '🧑', alien: '👽', carolina: '🖤', verschlucker: '🍔' };
  function ach(id) { if (SV.ach[id]) return; SV.ach[id] = 1; const a = SS.ACH.find((q) => q[0] === id); if (a) { toast(`🏆 Erfolg: <b>${a[1]}</b>`, 4); SND.ach(); } save(); }
  // ================= Halten / Ablegen =================
  function heldMesh() { while (holdG.children.length) holdG.remove(holdG.children[0]); const h = S.held; if (!h) return; const m = h.kind === 'ing' ? SS.ingMesh(h.id, h.st, 'hand') : SS.dishMesh(h); m.scale.setScalar(h.kind === 'ing' ? 1.6 : 1.25); holdG.add(m); }
  function setHeld(h) { S.held = h; heldMesh(); updateHeldUI(); }
  function itemName(h) { if (!h) return ''; if (h.kind === 'ing') { const ing = SS.ING_BY[h.id]; const s = h.st === 'burnt' ? ' (verbrannt!)' : h.st === 'ok' ? (ing.step === 'cut' ? ' (geschnitten)' : ing.step ? ' (gar)' : '') : ing.step ? ' (roh)' : ''; return ing.n + s; } const r = h.items.length ? SS.matchRecipe(h.items, h.c) : null; const label = h.c === 'teller' ? 'Teller' : 'Schale'; if (!h.items.length) return 'Leerer ' + label; return (r ? r.n : label + ': ' + h.items.map((i) => SS.ING_BY[i.id].n).join(', ')) + (h.baked === 2 ? ' (verbrannt!)' : r && r.oven && !h.baked ? ' – muss in den Ofen' : ''); }
  function updateHeldUI() { $('held').textContent = S.held ? '✋ ' + itemName(S.held) : ''; $('held').style.display = S.held ? 'block' : 'none'; }
  function dropHeld() { if (!S.held) return; const st = nearestStation(); if (st && st.type === 'trash') return; toast('Leg es auf eine Station oder wirf es in den Mülleimer (🗑️).', 2); }
  // ================= Stationen =================
  const stationPos = (s) => V(s.x, s.y || 1, s.z);
  function nearestStation() { const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); let best = null, bd = 1.7; for (const s of W.stations) { const dx = s.x - P.x, dz = s.z - P.z, d = Math.hypot(dx, dz); if (d > bd) continue; const f = (dx * fx + dz * fz) / (d || 1); if (f < .1 && d > .7) continue; const sc = d - f * .4; if (sc < bd) { bd = sc; best = s; } } return best; }
  function nearestSeat() { let best = null, bd = 1.8; for (const t of W.tables) for (const s of t.seats) { if (!s.cust) continue; const d = Math.hypot(s.x - P.x, s.z - P.z); if (d < bd) { bd = d; best = s; } } return best; }
  const speed = () => SV.up.turbo ? 1.35 : 1;
  const COOK = { grill: 9, pan: 7, pot: 10, fryer: 8, oven: 12 };
  function placeMesh(st, it) { if (st.meshG) st.meshG.parent.remove(st.meshG); st.meshG = null; if (!it) return; const m = it.kind === 'ing' ? SS.ingMesh(it.id, it.st, 'hand') : SS.dishMesh(it); m.position.copy(stationPos(st)); if (st.type === 'oven') { m.position.set(st.x, .55, st.z - .55); m.scale.setScalar(1.1); } if (st.type === 'pot') { m.position.y = 1.15; m.scale.setScalar(.8); } if (st.type === 'fryer') m.position.y = .92; scene.add(m); st.meshG = m; }
  function stationPrompt(st) { const h = S.held, it = st.item;
    switch (st.type) {
      case 'fridge': return h ? null : 'Vorrat öffnen (Zutaten holen)';
      case 'plates': return h ? null : st.kind === 'teller' ? 'Teller nehmen' : 'Schale nehmen';
      case 'trash': return h ? 'Wegwerfen: ' + itemName(h) : null;
      case 'board': if (it && !h) return it.st === 'raw' ? 'Schneiden! (E drücken)' : 'Nehmen: ' + itemName(it); if (!it && h && h.kind === 'ing' && SS.ING_BY[h.id].step === 'cut' && h.st === 'raw') return 'Aufs Schneidebrett legen'; return null;
      case 'grill': case 'pan': case 'pot': case 'fryer': if (it && !h) return 'Nehmen: ' + itemName(it) + (it.st === 'raw' ? ' (noch roh!)' : ''); if (!it && h && h.kind === 'ing' && SS.ING_BY[h.id].step === st.type && h.st === 'raw') return { grill: 'Auf den Grill legen', pan: 'In die Pfanne', pot: 'In den Topf', fryer: 'In die Fritteuse' }[st.type]; return null;
      case 'oven': if (it && !h) return 'Aus dem Ofen nehmen: ' + itemName(it); if (!it && h && h.kind === 'dish' && h.items.some((i) => i.id === 'teig' || i.id === 'nudeln' || i.id === 'ninaNudeln') && !h.baked) return 'In den Ofen schieben'; return null;
      case 'assemble': if (!it && h && h.kind === 'dish') return 'Abstellen'; if (it && !h) return 'Nehmen: ' + itemName(it); if (it && h && h.kind === 'ing') { const ing = SS.ING_BY[h.id]; if (ing.step && h.st === 'raw') return ing.n + ' ist noch roh – erst verarbeiten!'; if (it.items.length >= 6) return 'Teller ist voll'; return 'Dazulegen: ' + itemName(h); } return null; }
    return null; }
  function useStation(st) { const h = S.held, it = st.item;
    switch (st.type) {
      case 'fridge': if (!h) openPantry(); break;
      case 'plates': if (!h) { setHeld({ kind: 'dish', c: st.kind, items: [], baked: 0 }); SND.pick(); } break;
      case 'trash': if (h) { setHeld(null); SND.place(); } break;
      case 'board': if (it && !h) { if (it.st === 'raw') { st.prog += (SV.up.messer ? .26 : .13); P.chop = .25; SND.chop(); if (st.prog >= 1) { it.st = 'ok'; it.q = 1; st.prog = 0; placeMesh(st, it); SND.ding(); } } else { setHeld(it); st.item = null; placeMesh(st, null); SND.pick(); } } else if (!it && h && h.kind === 'ing' && SS.ING_BY[h.id].step === 'cut' && h.st === 'raw') { st.item = h; st.prog = 0; setHeld(null); placeMesh(st, st.item); SND.place(); } break;
      case 'grill': case 'pan': case 'pot': case 'fryer': if (it && !h) { if (st.prog < 1) it.st = 'raw'; setHeld(it); st.item = null; placeMesh(st, null); SND.pick(); } else if (!it && h && h.kind === 'ing' && SS.ING_BY[h.id].step === st.type && h.st === 'raw') { st.item = h; st.prog = 0; setHeld(null); placeMesh(st, st.item); SND.place(); } break;
      case 'oven': if (it && !h) { setHeld(it); st.item = null; placeMesh(st, null); SND.pick(); } else if (!it && h && h.kind === 'dish' && !h.baked && h.items.some((i) => ['teig', 'nudeln', 'ninaNudeln'].includes(i.id))) { st.item = h; st.prog = 0; setHeld(null); placeMesh(st, st.item); SND.place(); tone(90, .6, { vol: .1 }); } break;
      case 'assemble': if (!it && h && h.kind === 'dish') { st.item = h; setHeld(null); placeMesh(st, st.item); SND.place(); } else if (it && !h) { setHeld(it); st.item = null; placeMesh(st, null); SND.pick(); } else if (it && h && h.kind === 'ing') { const ing = SS.ING_BY[h.id]; if (ing.step && h.st === 'raw') { toast(ing.n + ' ist noch roh!', 1.6); SND.bad(); break; } if (it.items.length >= 6) break; it.items.push({ id: h.id, st: h.st, q: h.q === undefined ? 1 : h.q }); setHeld(null); placeMesh(st, it); SND.place(); checkDiscovery(it); } break; }
    }
  function checkDiscovery(dish) { const r = SS.matchRecipe(dish.items, dish.c); if (r && !SV.rec.includes(r.id)) { SV.rec.push(r.id); SV.disc.push(r.id); toast(`✨ Neues Rezept entdeckt: <b>${r.n}</b>!`, 4); SND.ach(); ach('entdecker'); save(); } }
  // Garen / Verbrennen / Dampf
  function updateStations(dt) { let sizzle = 0;
    for (const st of W.stations) { const it = st.item; if (!it) continue; const base = COOK[st.type]; if (!base) continue;
      const tm = st.type === 'oven' ? (SV.up.ofen2 ? 6 : 12) : base / speed(); const before = st.prog; st.prog += dt / tm;
      if (st.type === 'oven') { if (before < 1 && st.prog >= 1) { it.baked = 1; placeMesh(st, it); SND.ding(); } if (before < 1.9 && st.prog >= 1.9) { it.baked = 2; placeMesh(st, it); SND.burn(); ach('verbrannt'); toast('🔥 Im Ofen verbrennt etwas!', 2); } if (st.win) st.win.material.emissive.setHex(st.prog >= 1.9 ? 0x1a0400 : 0x8a3008); if (Math.random() < dt * (st.prog > 1.9 ? 8 : 1.5)) puffs.emit(V(st.x, 1.55, st.z - .4), st.prog > 1.9 ? 'smoke' : 'steam'); continue; }
      sizzle += 1; if (before < 1 && st.prog >= 1) { it.st = 'ok'; it.q = 1; placeMesh(st, it); SND.ding(); }
      if (st.prog > 1.3 && it.st === 'ok') it.q = clamp(1 - (st.prog - 1.3) * 1.4, .2, 1);
      if (before < 2 && st.prog >= 2) { it.st = 'burnt'; it.q = 0; placeMesh(st, it); SND.burn(); ach('verbrannt'); toast('🔥 ' + SS.ING_BY[it.id].n + ' verbrennt!', 2); }
      // Farbübergang während des Garens
      if (st.meshG && it.st === 'raw') { const k = clamp(st.prog, 0, 1); const ing = SS.ING_BY[it.id]; st.meshG.traverse((o) => { if (o.isMesh && o.material && o.material.color && !o.userData.c0) { o.material = o.material.clone(); o.userData.c0 = o.material.color.getHex(); } if (o.isMesh && o.userData.c0 !== undefined && o.userData.c0 === ing.col) o.material.color.setHex(new T.Color(ing.col).lerp(new T.Color(ing.cook || ing.col), k).getHex()); }); }
      const p = stationPos(st).add(V(0, .08, 0)); if (Math.random() < dt * (it.st === 'burnt' ? 10 : st.prog > 1.5 ? 5 : 3)) puffs.emit(p, it.st === 'burnt' || st.prog > 1.6 ? 'smoke' : 'steam'); if (st.type === 'grill' && Math.random() < dt * 4) puffs.emit(p, 'spark'); if (st.glow) st.glow.material.color.setHex(0x8a2a00); }
    if (sizzleG) sizzleG.gain.value = lerp(sizzleG.gain.value, Math.min(.12, sizzle * .04) * (S.state === 'play' ? 1 : 0), .1);
    for (const st of W.stations) if (st.type === 'pot' && st.water) st.water.position.y = .24 + (st.item ? Math.sin(S.t * 18) * .004 : 0); }
  // ================= Gäste =================
  const DOOR = V(0, 0, 11.5), INSIDE = V(0, 0, 7.0);
  function freeSeats(n) { const out = []; for (const t of W.tables) { const fr = t.seats.filter((s) => !s.cust && !s.res); if (n > 1 ? fr.length >= n && t.big : fr.length >= 1) return n > 1 ? fr.slice(0, n) : [fr[0]]; } return out; }
  function seatPath(seat) { const t = W.tables.find((q) => q.seats.includes(seat)); const side = Math.sign(seat.x - t.x) || 1; const ax = seat.x + side * .55; const pts = [DOOR.clone(), INSIDE.clone()]; if (Math.abs(seat.x) > 10) pts.push(V(Math.sign(seat.x) * 11.2, 0, 7.0)); if (t.big) { pts.push(V(seat.x, 0, seat.z + (seat.z > t.z ? .7 : -.7))); } else pts.push(V(ax, 0, 7.0), V(ax, 0, seat.z)); pts.push(V(seat.x, 0, seat.z)); return pts; }
  function availableKinds() { return SS.CUST_ORDER.filter((k) => SV.rep >= SS.CUST_REP[k]); }
  function chooseOrder(kind, special) { const C = SS.CUST[kind]; const avail = SV.rec.concat(S.todaySpecial && !SV.rec.includes(S.todaySpecial) ? [S.todaySpecial] : []); const w = avail.map((id) => (C.fav.includes(id) ? 7 : 1) * (id === S.todaySpecial ? 4 : 1)); let sum = w.reduce((a, b) => a + b, 0), r = Math.random() * sum; for (let i = 0; i < avail.length; i++) { r -= w[i]; if (r <= 0) return avail[i]; } return avail[0] || 'burger'; }
  function spawnCustomer(kind, opt) { opt = opt || {}; const C = SS.CUST[kind]; const n = opt.group ? opt.group.length : 1; const seats = freeSeats(n); if (!seats.length) return false;
    const list = opt.group || [kind]; list.forEach((k, i) => { const seat = seats[i]; seat.res = true; const A = SS.makeCustomer(k); scene.add(A.g); if (k === 'nina' && A.R && A.R.broom) A.R.broom.visible = false;
      const c = { kind: k, A, seat, path: opt.appear ? [] : seatPath(seat), pi: 0, state: opt.appear ? 'sit' : 'walk', x: DOOR.x + i * .5, z: DOOR.z + i * .6, yaw: Math.PI, patience: SS.CUST[k].pat, pat0: SS.CUST[k].pat, orders: opt.count || Math.floor(R(SS.CUST[k].app[0], SS.CUST[k].app[1] + 1)), done: 0, order: null, eatT: 0, sayT: R(4, 9), mult: opt.mult || 1, bubble: null, readT: 0, dish: null, event: opt.event };
      if (opt.appear) { c.x = seat.x; c.z = seat.z; seat.cust = c; c.state = 'read'; c.readT = 1.5; for (const l of W.lights) l.userData.flick = 1.6; tone(60, 1.6, { type: 'sawtooth', vol: .1 }); }
      if (opt.weird) c.weird = opt.weird; S.cust.push(c); });
    if (!opt.appear) { SND.door(); W.doorT = 2.4; } return true; }
  function say(c, t, dur) { const b = document.createElement('div'); b.className = 'bubble'; b.innerHTML = t; $('bubbles').appendChild(b); if (c.bubble) c.bubble.remove(); c.bubble = b; c.bubbleT = dur || 3.4; SND.babble({ walross: 140, pusha: 380, masik: 620, nina: 520, nina2: 300, ruslan: 110, viktor: 200, richard: 160, daniel: 260, alien: 900, carolina: 240, verschlucker: 80 }[c.kind] || 300); }
  function ticketFor(c) { const r = c.weird ? { n: 'Alien-Kombi: ' + c.weird.map((i) => SS.ING_BY[i].n).join(' + '), id: 'weird' } : SS.REC_BY[c.order]; return r; }
  function updateCustomers(dt) {
    for (let i = S.cust.length - 1; i >= 0; i--) { const c = S.cust[i], C = SS.CUST[c.kind], A = c.A;
      if (c.bubble) { c.bubbleT -= dt; if (c.bubbleT <= 0 && c.state !== 'wait') { c.bubble.remove(); c.bubble = null; } }
      if (c.state === 'walk' || c.state === 'leave') { const tgt = c.path[c.pi]; if (!tgt) { if (c.state === 'leave') { scene.remove(A.g); if (c.bubble) c.bubble.remove(); S.cust.splice(i, 1); continue; } c.state = 'sit'; continue; } const dx = tgt.x - c.x, dz = tgt.z - c.z, d = Math.hypot(dx, dz); const sp = (c.state === 'leave' && c.angry ? 2.2 : 1.6) * (c.kind === 'verschlucker' ? .8 : 1); if (d < .08) c.pi++; else { c.x += dx / d * Math.min(d, sp * dt); c.z += dz / d * Math.min(d, sp * dt); c.yaw = Math.atan2(dx, dz); } A.anim('walk', dt); }
      else if (c.state === 'sit') { c.seat.cust = c; c.x = c.seat.x; c.z = c.seat.z; c.yaw = c.seat.ry; A.sitting = true; c.state = 'read'; c.readT = R(2, 3.5); A.anim('idle', dt); }
      else if (c.state === 'read') { c.readT -= dt; A.anim('idle', dt); if (c.readT <= 0) { c.order = c.weird ? 'weird' : chooseOrder(c.kind); c.state = 'wait'; c.patience = c.pat0 * (c.weird ? 1.6 : 1); const tk = ticketFor(c); say(c, `${EMO[c.kind]} <b>${tk.n}</b>${c.orders - c.done > 1 ? ` <small>(noch ${c.orders - c.done}×)</small>` : ''}`, 999); SND.ding(); } }
      else if (c.state === 'wait') { c.patience -= dt * (C.impatient ? 1.3 : 1) * (1 - decorBonus() * .5); A.anim('idle', dt); c.sayT -= dt; if (c.sayT <= 0) { c.sayT = R(9, 16); if (Math.random() < .5) { const prev = c.bubble ? c.bubble.innerHTML : ''; say(c, pick(C.lines), 2.4); setTimeout(() => { if (c.state === 'wait' && c.bubble) c.bubble.innerHTML = prev; c.bubbleT = 999; }, 2400); } }
        if (c.bubble) c.bubble.classList.toggle('angry', c.patience < c.pat0 * .3); if (c.patience <= 0) leave(c, true); }
      else if (c.state === 'eat') { c.eatT -= dt * (C.fast ? 4 : 1); A.eat(dt, C.fast); if (c.dishMesh) { const k = clamp(c.eatT / c.eat0, 0, 1); c.dishMesh.scale.setScalar(.35 + k * .65); } if (C.fast && Math.random() < dt * 3) SND.gulp(); if (c.eatT <= 0) { if (c.dishMesh) { scene.remove(c.dishMesh); c.dishMesh = null; } c.done++; pay(c); if (c.done < c.orders) { c.state = 'read'; c.readT = R(.8, 1.6); } else leave(c, false); } }
      // Position
      A.g.position.set(c.x, c.state === 'walk' || c.state === 'leave' ? 0 : (A.R ? 0 : .32), c.z); A.g.rotation.y = c.yaw; }
    // Neue Gäste
    if (S.open) { S.nextCust -= dt; if (S.nextCust <= 0) { const interval = Math.max(6, 20 - SV.rep * 2.4 - decorBonus() * 10); S.nextCust = R(interval * .7, interval * 1.3); const kinds = availableKinds(); let k = pick(kinds);
        if (k === 'viktor' || k === 'richard' || k === 'daniel') { if (SV.rep >= 1 && Math.random() < .5 && freeSeats(3).length) { spawnCustomer(k, { group: ['viktor', 'richard', 'daniel'] }); return; } }
        if (k === 'nina2') { spawnCustomer('nina2', { appear: true }); return; } spawnCustomer(k); } } }
  function leave(c, angry) { if (c.bubble) { c.bubble.remove(); c.bubble = null; } if (angry) { const C = SS.CUST[c.kind]; say(c, '😡 ' + C.bad, 3); SV.rep = clamp(SV.rep - .09, 0, 5); S.todayStats.angry++; SND.bad(); } c.A.sitting = false; c.seat.cust = null; c.seat.res = false; c.state = 'leave'; c.angry = angry; c.path = seatPath(c.seat).reverse().slice(1); c.pi = 0; if (c.kind === 'nina2') { scene.remove(c.A.g); S.cust.splice(S.cust.indexOf(c), 1); for (const l of W.lights) l.userData.flick = 1.2; } }
  function decorBonus() { return (SV.up.pflanzen ? .05 : 0) + (SV.up.bilder ? .05 : 0) + (SV.up.lichterkette ? .05 : 0) + (SV.up.aquarium ? .08 : 0); }
  function pay(c) { const C = SS.CUST[c.kind]; const r = c.order === 'weird' ? { price: 60 } : SS.REC_BY[c.order]; const q = c.lastQ; const patK = clamp(c.patience / c.pat0, 0, 1); let base = r.price * (q > .1 ? 1 : .3) * c.mult * (S.todaySpecial === c.order ? 1.5 : 1); const tip = q > .1 ? base * (.05 + q * .25 + patK * .2) * C.tip * (1 + decorBonus()) * (SV.up.lounge ? 1.1 : 1) : 0; const tot = base + tip;
    SV.money += tot; SV.earned += tot; S.todayStats.earned += base; S.todayStats.tips += tip; S.todayStats.served++; SV.served++; SV.rep = clamp(SV.rep + (q > .1 ? .025 + q * .035 : -.05), 0, 5); SND.cash(); floatTxt(V(c.x, 2.2, c.z), `+${fmt(tot)} 🪙${tip > .5 ? ` <small>(Trinkgeld ${fmt(tip)})</small>` : ''}`);
    if (q > .1) { say(c, q > .85 ? '😋 ' + pick(['Köstlich!', 'Perfekt!', 'Mmmh!', C.lines[0]]) : '🙂 Geht so.', 2.2); c.A.react(true); } else { say(c, '🤢 ' + C.bad, 2.6); c.A.react(false); }
    SV.seen[c.kind] = (SV.seen[c.kind] || 0) + 1; if (SV.served >= 1) ach('erstes'); if (SV.served >= 10) ach('zehn'); if (SV.served >= 100) ach('hundert'); if (SV.earned >= 1000) ach('tausend'); if (SV.rep >= 5) ach('fuenf'); if ((SV.seen.walross || 0) >= 3) ach('walross'); if (c.kind === 'verschlucker' && c.done >= c.orders) ach('verschlucker'); if (SS.CUST_ORDER.every((k) => SV.seen[k])) ach('alle'); updateHUD(); }
  function floatTxt(p, t) { const el = document.createElement('div'); el.className = 'float'; el.innerHTML = t; $('bubbles').appendChild(el); const st = performance.now(); const tick = () => { const k = (performance.now() - st) / 1500; if (k >= 1) { el.remove(); return; } const v = p.clone().add(V(0, k * .8, 0)).project(camera); el.style.left = (v.x * .5 + .5) * innerWidth + 'px'; el.style.top = (-v.y * .5 + .5) * innerHeight + 'px'; el.style.opacity = 1 - k; requestAnimationFrame(tick); }; tick(); }
  // Servieren
  function trySeat(seat) { const c = seat.cust, h = S.held; if (!c || c.state !== 'wait' || !h || h.kind !== 'dish') return false; let ok = false, q = 0;
    if (c.order === 'weird') { const ids = h.items.map((i) => i.id).sort().join(','); ok = ids === [...c.weird].sort().join(','); }
    else { const r = SS.REC_BY[c.order]; const m = SS.matchRecipe(h.items, h.c); ok = m && m.id === r.id && (!r.oven || h.baked); if (m && m.id === r.id && r.oven && !h.baked) { toast('Das muss erst in den Ofen!', 2); return true; } }
    if (!ok) { say(c, '❌ Das habe ich nicht bestellt!', 2); SND.bad(); setTimeout(() => { if (c.state === 'wait') say(c, `${EMO[c.kind]} <b>${ticketFor(c).n}</b>`, 999); }, 2000); return true; }
    q = h.items.reduce((a, i) => a + (i.st === 'burnt' ? 0 : i.q === undefined ? 1 : i.q), 0) / Math.max(1, h.items.length); if (h.baked === 2) q = 0; c.lastQ = q;
    if (q > .95) { S.perfectStreak++; if (S.perfectStreak >= 5) ach('perfekt'); } else S.perfectStreak = 0;
    const dm = SS.dishMesh(h); dm.position.set(c.seat.plateX, .8, c.seat.plateZ); scene.add(dm); c.dishMesh = dm; c.state = 'eat'; c.eat0 = c.eatT = R(6, 9); setHeld(null); if (c.bubble) { c.bubble.remove(); c.bubble = null; } SND.place(); for (let i = 0; i < 4; i++) puffs.emit(V(c.seat.plateX, .95, c.seat.plateZ), 'steam'); return true; }
  // ================= Tagesablauf & Events =================
  function startDay() { S.dayT = 0; S.open = true; S.nextCust = 2.5; S.todayStats = { earned: 0, tips: 0, served: 0, angry: 0, spent: 0 }; S.todaySpecial = null; S.events = [];
    if (SV.day >= 2 && Math.random() < .75) { const ev = pick(['verschlucker15', 'carolina', 'walross', 'alien', 'oma'].filter((e) => (e === 'verschlucker15' ? SV.rep >= 2 : e === 'alien' ? SV.rep >= 1.5 : true))); S.events.push({ id: ev, at: R(40, 160), done: false }); }
    banner('Tag ' + SV.day, 'Das Sina Sina hat geöffnet! 🍽️'); updateHUD(); }
  function runEvents() { for (const e of S.events) { if (e.done || S.dayT < e.at) continue; e.done = true;
    if (e.id === 'verschlucker15') { if (spawnCustomer('verschlucker', { count: 15, mult: 2, event: 1 })) banner('⚠️ DER VERSCHLUCKER IST DA', 'Er bestellt 15 Gerichte – doppelte Bezahlung!'); }
    if (e.id === 'carolina') { const sp = pick(['carolinapizza', 'carolinaeis']); S.todaySpecial = sp; banner('🖤 CAROLINAS SPEZIAL', SS.REC_BY[sp].n + ' – nur heute, +50 % Preis!'); spawnCustomer('carolina'); }
    if (e.id === 'walross') { S.todaySpecial = 'walrossplatte'; if (spawnCustomer('walross', { count: 3, mult: 1.5 })) banner('🦭 RIESEN-HUNGER', 'Ein Walross will 3 Riesenportionen!'); }
    if (e.id === 'alien') { const pool = SS.ING.filter((i) => i.price <= 4).map((i) => i.id); const combo = [pick(pool), pick(pool), pick(pool)]; if (spawnCustomer('alien', { weird: combo, mult: 1 })) banner('👽 ALIEN-BESTELLUNG', 'Eine seltsame Kombination – genau so zubereiten!'); }
    if (e.id === 'oma') { if (spawnCustomer('nina2', { appear: true })) banner('🧟‍♀️ …SIE IST EINFACH DA', 'Die Backrooms-Oma sitzt plötzlich am Tisch.'); } } }
  function endDay() { S.open = false; const st = S.todayStats; const left = S.cust.filter((c) => c.state !== 'leave').length; if (left) { /* letzte Gäste dürfen noch essen */ }
    S.state = 'dayend'; const m = $('dayEnd'); m.querySelector('.de-body').innerHTML = `<h2>Feierabend – Tag ${SV.day}</h2><div class="de-grid"><div>Einnahmen</div><b>${fmt(st.earned)} 🪙</b><div>Trinkgeld</div><b>${fmt(st.tips)} 🪙</b><div>Einkauf Zutaten</div><b>−${fmt(st.spent)} 🪙</b><div>Bediente Gäste</div><b>${st.served}</b><div>Verärgerte Gäste</div><b>${st.angry}</b><div>Ruf</div><b class="gold">${stars(SV.rep)} (${SV.rep.toFixed(1)})</b></div><p class="hint">${SV.rep >= 5 ? 'Bestnote! Alle Gäste kommen.' : 'Neue Gäste kommen ab mehr Sternen: ' + SS.CUST_ORDER.filter((k) => SS.CUST_REP[k] > SV.rep).slice(0, 3).map((k) => EMO[k] + ' ' + SS.CUST[k].n + ' (' + SS.CUST_REP[k] + '★)').join(', ')}</p>`; m.classList.remove('hide'); SV.day++; save(); }
  $('deNext').onclick = () => { $('dayEnd').classList.add('hide'); setTimeout(lockMouse, 0); for (const c of [...S.cust]) { scene.remove(c.A.g); if (c.bubble) c.bubble.remove(); if (c.dishMesh) scene.remove(c.dishMesh); } S.cust = []; for (const t of W.tables) for (const s of t.seats) { s.cust = null; s.res = false; } S.state = 'play'; startDay(); lockMouse(); };
  $('deShop').onclick = () => openShop();
  // ================= Vorrat (Zutaten holen) =================
  function unlockedIngs() { const set = new Set(); for (const id of SV.rec) for (const i of SS.REC_BY[id].need) set.add(i); for (const c of S.cust) if (c.weird) c.weird.forEach((i) => set.add(i)); return SS.ING.filter((i) => set.has(i.id)); }
  function openPantry() { const el = $('pantry'); const list = unlockedIngs(); const disc = SV.up.kuehl ? .7 : 1; el.querySelector('.pg').innerHTML = list.map((i) => `<button data-i="${i.id}"><span class="sw" style="background:#${i.col.toString(16).padStart(6, '0')}"></span>${i.n}<small>${{ cut: '🔪 schneiden', grill: '🔥 grillen', pan: '🍳 braten', boil: '🍲 kochen', fry: '🍟 frittieren' }[i.step] || '✔ direkt'} · ${(i.price * disc).toFixed(1)} 🪙</small></button>`).join('');
    el.querySelectorAll('button[data-i]').forEach((b) => b.onclick = () => { const ing = SS.ING_BY[b.dataset.i]; const cost = ing.price * disc; if (SV.money < cost) { toast('Nicht genug Geld!', 1.5); return; } SV.money -= cost; S.todayStats.spent += cost; setHeld({ kind: 'ing', id: ing.id, st: 'raw', q: 1 }); SND.pick(); closeModal('pantry'); updateHUD(); });
    openModal('pantry'); }
  // ================= Rezeptbuch =================
  function openBook() { const el = $('book'); const types = { burger: '🍔', pizza: '🍕', plate: '🍽️', salad: '🥗', soup: '🍲', bowl: '🍜', dessert: '🍨', sandwich: '🥪', gratin: '🧀' };
    el.querySelector('.bk').innerHTML = SS.REC.map((r) => { const have = SV.rec.includes(r.id); const ings = r.need.map((i) => { const ing = SS.ING_BY[i]; return `<span class="chip">${ing.n}${ing.step ? ` <i>${{ cut: '🔪', grill: '🔥', pan: '🍳', boil: '🍲', fry: '🍟' }[ing.step]}</i>` : ''}</span>`; }).join(''); const cost = r.unlock || 0;
      return `<div class="rc ${have ? 'have' : ''}"><div class="rt">${types[r.type] || '🍽️'} <b>${have ? r.n : (SV.rep + 1 > cost / 80 ? r.n : '??? ' + r.n.replace(/[a-zäöü]/g, '·'))}</b><span>${r.price} 🪙</span></div><div class="ri">${r.c === 'schale' ? '🥣 Schale' : '🍽️ Teller'}${r.oven ? ' · ♨️ danach in den Ofen' : ''}${r.fav ? ' · ❤ ' + SS.CUST[r.fav].n : ''}</div><div class="rx">${ings}</div>${have ? (SV.disc.includes(r.id) ? '<div class="rs">✨ selbst entdeckt</div>' : '') : `<button data-u="${r.id}" ${SV.money < cost ? 'disabled' : ''}>Freischalten · ${cost} 🪙</button><div class="rs">…oder selbst entdecken: richtige Zutaten zusammenlegen!</div>`}</div>`; }).join('');
    el.querySelectorAll('button[data-u]').forEach((b) => b.onclick = () => { const r = SS.REC_BY[b.dataset.u]; if (SV.money < r.unlock) return; SV.money -= r.unlock; SV.rec.push(r.id); SND.cash(); save(); updateHUD(); openBook(); });
    $('bookCount').textContent = `${SV.rec.length} / ${SS.REC.length} Rezepte`; openModal('book'); }
  // ================= Laden (Ausbau) =================
  function openShop() { const el = $('shop'); const cats = [...new Set(SS.SHOP.map((s) => s.cat))];
    el.querySelector('.sh').innerHTML = cats.map((cat) => `<h3>${cat}</h3>` + SS.SHOP.filter((s) => s.cat === cat).map((s) => { const own = SV.up[s.id], lock = s.need && !SV.up[s.need]; return `<div class="si ${own ? 'own' : ''}"><div><b>${s.n}</b><small>${s.d}</small></div>${own ? '<span>✔ gekauft</span>' : lock ? '<span class="lk">🔒 erst vorher kaufen</span>' : `<button data-b="${s.id}" ${SV.money < s.price ? 'disabled' : ''}>${fmt(s.price)} 🪙</button>`}</div>`; }).join('')).join('');
    el.querySelectorAll('button[data-b]').forEach((b) => b.onclick = () => buy(b.dataset.b)); openModal('shop'); }
  function buy(id) { const s = SS.SHOP.find((q) => q.id === id); if (!s || SV.money < s.price || SV.up[id]) return; SV.money -= s.price; SV.up[id] = 1; SND.cash();
    if (id.startsWith('tisch')) W.addTable('t' + id.slice(5)); if (['pflanzen', 'bilder', 'lichterkette', 'aquarium'].includes(id)) W.applyDecor(); if (id === 'grill2') W.grill2At(); if (id === 'fritteuse2') { const f = W.stations.find((q) => q.type === 'fryer'); if (f) { W.stations.push(Object.assign({}, f, { x: 1.55, item: null, prog: 0, meshG: null })); } } if (id === 'boden2') W.setFloor('parkett2'); if (id === 'wand2') W.setWalls('tapete'); if (id === 'terrasse' || id === 'lounge') { W.applyExpansions(); W.sideCol(); ach('ausbau'); banner('🏗️ AUSBAU FERTIG', s.n); } if (id === 'ofen2' && W.ovenMesh) W.ovenMesh.children[0].material = SS.mat('ziegel');
    save(); updateHUD(); openShop(); }
  // ================= Modale =================
  function openModal(id) { try { document.exitPointerLock(); } catch (e) { /* egal */ } $(id).classList.remove('hide'); if (S.state === 'play') { S.prev = 'play'; S.state = 'modal'; } }
  function closeModal(id) { $(id).classList.add('hide'); if (S.state === 'modal') S.state = 'play'; lockMouse(); }
  document.querySelectorAll('[data-close]').forEach((b) => b.onclick = () => closeModal(b.dataset.close));
  function togglePause() { if (S.state === 'play') { S.state = 'pause'; $('pause').classList.remove('hide'); try { document.exitPointerLock(); } catch (e) { /* egal */ } } else if (S.state === 'pause') { S.state = 'play'; $('pause').classList.add('hide'); lockMouse(); } }
  $('pResume').onclick = togglePause; $('pSettings').onclick = () => openSettings(); $('pTitle').onclick = () => { save(); location.reload(); };
  $('hBook').onclick = () => openBook(); $('hShop').onclick = () => openShop(); $('hPause').onclick = () => togglePause();
  // Einstellungen (echte Grafik-Stufen)
  function openSettings() { const el = $('settings'); el.querySelector('.qs').innerHTML = Object.keys(QNAME).map((k) => `<button data-q="${k}" class="${SV.set.q === k ? 'on' : ''}">${QNAME[k]}</button>`).join(''); el.querySelectorAll('button[data-q]').forEach((b) => b.onclick = () => { SV.set.q = b.dataset.q; autoQ.done = SV.set.q !== 'auto'; applyQuality(SV.set.q === 'auto' ? 'medium' : SV.set.q); save(); openSettings(); }); $('sVol').value = SV.set.vol; $('sMus').value = SV.set.music; el.classList.remove('hide'); }
  $('sVol').oninput = (e) => { SV.set.vol = +e.target.value; if (MV) MV.gain.value = SV.set.vol; save(); }; $('sMus').oninput = (e) => { SV.set.music = +e.target.value; save(); }; $('sClose').onclick = () => $('settings').classList.add('hide');
  // ================= Titelbildschirm =================
  function demoCustomers() { const demo = ['walross', 'ruslan', 'nina', 'alien']; demo.forEach((k) => { const seats = freeSeats(1); if (!seats.length) return; const seat = seats[0]; seat.res = true; const A = SS.makeCustomer(k); scene.add(A.g); if (A.R && A.R.broom) A.R.broom.visible = false; const c = { kind: k, A, seat, state: 'demo', x: seat.x, z: seat.z, yaw: seat.ry }; A.sitting = true; S.demo = (S.demo || []).concat([c]); }); }
  demoCustomers();
  $('tNew').onclick = () => { if (hasSave() && !confirm('Neues Spiel starten? Dein Fortschritt wird gelöscht.')) return; SV = fresh(); save(); location.reload(); };
  $('tCont').onclick = () => startPlay(); $('tCont').style.display = hasSave() ? '' : 'none'; if (!hasSave()) $('tNew').textContent = '▶ Neues Spiel'; $('tNew').onclick = hasSave() ? $('tNew').onclick : () => { save(); startPlay(); };
  $('tSet').onclick = () => openSettings(); $('tCred').onclick = () => $('credits').classList.remove('hide'); $('cClose').onclick = () => $('credits').classList.add('hide');
  function startPlay() { au(); for (const c of S.demo || []) { scene.remove(c.A.g); c.seat.res = false; } S.demo = []; $('title').classList.add('hide'); $('hud').classList.remove('hide'); S.state = 'play'; startDay(); lockMouse(); if (SV.day === 1 && SV.served === 0) setTimeout(() => toast('👨‍🍳 <b>So geht’s:</b> WASD laufen · Maus = Kamera (Shiftlock, Shift schaltet um) · <b>E</b> benutzen · Strg rennen · Tab Draufsicht · B Rezepte · L Laden', 9), 1500); }
  // ================= HUD =================
  function updateHUD() { $('money').textContent = fmt(SV.money) + ' 🪙'; $('rep').textContent = stars(SV.rep); $('dayN').textContent = 'Tag ' + SV.day; }
  function updateTickets() { const list = S.cust.filter((c) => c.state === 'wait'); $('tickets').innerHTML = list.map((c) => { const tk = ticketFor(c); const k = clamp(c.patience / c.pat0, 0, 1); return `<div class="tk ${k < .3 ? 'warn' : ''}"><span>${EMO[c.kind]}</span><div><b>${tk.n}</b><i style="width:${k * 100}%"></i></div></div>`; }).join(''); }
  function projectEl(el, p) { const v = p.clone().project(camera); if (v.z > 1) { el.style.display = 'none'; return; } el.style.display = ''; el.style.left = (v.x * .5 + .5) * innerWidth + 'px'; el.style.top = (-v.y * .5 + .5) * innerHeight + 'px'; }
  const progEls = new Map(); function updateProgUI() { for (const st of W.stations) { let el = progEls.get(st); const show = st.item && (COOK[st.type] || (st.type === 'board' && st.item.st === 'raw')); if (!show) { if (el) el.style.display = 'none'; continue; } if (!el) { el = document.createElement('div'); el.className = 'prog'; el.innerHTML = '<i></i>'; $('bubbles').appendChild(el); progEls.set(st, el); } const p = st.prog; el.firstChild.style.width = Math.min(100, (p > 1 ? (p - 1) / 1 : p) * 100) + '%'; el.className = 'prog ' + (p >= 2 || (st.item.baked === 2) ? 'burnt' : p >= 1.3 ? 'hot' : p >= 1 ? 'done' : ''); projectEl(el, stationPos(st).add(V(0, .45, 0))); } }
  // ================= Schleife =================
  let last = performance.now(), doorA = 0;
  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; S.t += dt; autoTune(dt);
    if (S.state === 'play') { // Spieler
      let mx = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + TJ.dx, mz = (K.KeyS || K.ArrowDown ? 1 : 0) - (K.KeyW || K.ArrowUp ? 1 : 0) + TJ.dy; const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
      const cy = S.cam.top ? Math.PI : S.cam.yaw, fx = -Math.sin(cy), fz = -Math.cos(cy), rx = Math.cos(cy), rz = -Math.sin(cy); const runK = K.ControlLeft || K.ControlRight || (!slock && K.ShiftLeft); const sp = (runK ? 5.2 : 3.6); const vx = (rx * mx - fx * mz) * sp, vz = (rz * mx - fz * mz) * sp;
      P.vx = lerp(P.vx, vx, Math.min(1, dt * 12)); P.vz = lerp(P.vz, vz, Math.min(1, dt * 12)); const moving = Math.hypot(P.vx, P.vz) > .3; P.x += P.vx * dt; P.z += P.vz * dt; if (slock && !S.cam.top) P.yaw = S.cam.yaw + Math.PI; else if (moving) P.yaw = Math.atan2(P.vx, P.vz);
      for (const c of W.colliders) { const cx = clamp(P.x, c.x0, c.x1), cz = clamp(P.z, c.z0, c.z1), dx = P.x - cx, dz = P.z - cz, d = Math.hypot(dx, dz); if (d < .32 && d > 1e-6) { P.x = cx + dx / d * .32; P.z = cz + dz / d * .32; } else if (d <= 1e-6) { P.z += .02; } }
      P.x = clamp(P.x, SV.up.lounge ? -19.7 : -9.7, SV.up.terrasse ? 19.7 : 9.7); P.z = clamp(P.z, -7.7, 7.7);
      chef.anim(moving ? (runK ? 'run' : 'walk') : 'idle', dt, moving ? 1.2 : 1); if (P.chop > 0) { P.chop -= dt; chef.arms[1].a.rotation.x = -1.3 + Math.sin(P.chop * 40) * .5; chef.arms[1].e.rotation.x = -.8; } if (S.held) { chef.arms.forEach((a) => { a.a.rotation.x = -1.2; a.e.rotation.x = -.5; }); }
      if (moving && Math.random() < dt * 4) SND.step();
      // Interaktion
      const st = nearestStation(), seat = nearestSeat(); let prompt = null, act = null;
      if (S.held && S.held.kind === 'dish' && seat && seat.cust && seat.cust.state === 'wait') { prompt = `Servieren an ${SS.CUST[seat.cust.kind].n}`; act = () => trySeat(seat); }
      else if (st) { const p = stationPrompt(st); if (p) { prompt = p; act = () => useStation(st); } }
      $('prompt').innerHTML = prompt ? `<b>${isTouch ? '✋' : 'E'}</b> ${prompt}` : ''; $('prompt').style.display = prompt ? 'block' : 'none';
      if (useEdge && act) act(); useEdge = false;
      // Tag
      if (S.open) { S.dayT += dt; runEvents(); if (S.dayT >= S.DAY) { S.open = false; banner('🔔 Letzte Bestellungen', 'Das Restaurant schließt – bediene die letzten Gäste!'); } } else if (S.dayT >= S.DAY && !S.cust.some((c) => c.state !== 'leave') && S.state === 'play') endDay();
      const hr = 11 + (S.dayT / S.DAY) * 11; $('clock').textContent = `🕐 ${String(Math.floor(hr)).padStart(2, '0')}:${String(Math.floor((hr % 1) * 60)).padStart(2, '0')}`;
      updateStations(dt); updateCustomers(dt); updateTickets(); updateProgUI(); if (Math.floor(S.t * 2) !== Math.floor((S.t - dt) * 2)) updateHUD(); }
    else { useEdge = false; if (S.state === 'modal' || S.state === 'pause' || S.state === 'dayend') { /* Zeit steht */ } }
    // Demo-Gäste am Titel
    for (const c of S.demo || []) { c.A.anim('idle', dt); c.A.g.position.set(c.x, c.A.R ? 0 : .32, c.z); c.A.g.rotation.y = c.yaw; if (Math.random() < dt * .3) c.A.eat(dt); }
    // Blasen an Gäste heften
    for (const c of S.cust) if (c.bubble) projectEl(c.bubble, V(c.x, (SS.CUST[c.kind].h || 1.6) * (c.A.sitting ? .8 : 1) + .45, c.z));
    // Tür, Licht flackern, Tageszeit
    W.doorT = Math.max(0, (W.doorT || 0) - dt); doorA = lerp(doorA, W.doorT > 0 ? -1.4 : 0, Math.min(1, dt * 5)); W.door.rotation.y = doorA;
    const dk = clamp(S.state === 'title' ? .75 : S.dayT / S.DAY, 0, 1); const top = new T.Color(0x5a9ae0).lerp(new T.Color(0x2a2a5a), ease((dk - .55) / .45)), bot = new T.Color(0xd8e8f0).lerp(new T.Color(0xff9a5a), ease((dk - .5) / .4)).lerp(new T.Color(0x3a2a4a), ease((dk - .85) / .15)); skyU.top.value.copy(top); skyU.bot.value.copy(bot); scene.fog.color.copy(bot);
    W.sun.intensity = lerp(1.4, .25, ease((dk - .5) / .5)); W.sun.color.set(dk > .6 ? 0xffa060 : 0xfff0d8); W.sun.position.set(14 - dk * 30, 22 - dk * 15, 18); W.hemi.intensity = lerp(.35, .22, dk);
    for (const l of W.lights) { const f = l.userData.flick || 0; if (f > 0) { l.userData.flick = f - dt; l.intensity = (l.userData.base || (l.userData.base = l.intensity)) * (Math.random() < .5 ? .1 : 1); } else if (l.userData.base) { l.intensity = l.userData.base * (1 + dk * .3); } else l.userData.base = l.intensity; }
    if (W.aqWal) W.aqWal.position.x = Math.sin(S.t * .6) * .5;
    if (crowdG) crowdG.gain.value = lerp(crowdG.gain.value, Math.min(.05, S.cust.length * .008) * (S.state === 'play' ? 1 : .3), .05);
    puffs.update(dt);
    // Kamera
    chef.g.position.set(P.x, 0, P.z); chef.g.rotation.y = P.yaw;
    W.ceil.visible = !(S.cam.top && S.state !== 'title'); if (W.sign) W.sign.visible = true;
    if (S.state === 'title') { const a = S.t * .08; camera.position.set(Math.sin(a) * 5.5, 2.4, 3.2 + Math.cos(a) * 3.2); camera.lookAt(0, 1.1, 2.4); }
    else if (S.cam.top) { camera.position.lerp(V(P.x, 13, P.z + 6), Math.min(1, dt * 4)); camera.lookAt(P.x, 0, P.z); }
    else { const d = S.cam.dist, p = S.cam.pitch, y = S.cam.yaw; const want = V(P.x + Math.sin(y) * Math.cos(p) * d, 1.2 + Math.sin(p) * d, P.z + Math.cos(y) * Math.cos(p) * d); want.y = Math.min(want.y, 3.3);
      // Kamera darf nicht hinter/in die Wände (sonst sieht man nur eine grelle Wand)
      { const hx = P.x, hz = P.z, x0 = SV.up.lounge ? -19.55 : -9.55, x1 = SV.up.terrasse ? 19.55 : 9.55, z0 = -7.55, z1 = 7.55; let k = 1; if (want.x > x1) k = Math.min(k, (x1 - hx) / (want.x - hx)); if (want.x < x0) k = Math.min(k, (x0 - hx) / (want.x - hx)); if (want.z > z1) k = Math.min(k, (z1 - hz) / (want.z - hz)); if (want.z < z0) k = Math.min(k, (z0 - hz) / (want.z - hz)); k = clamp(k, 0, 1); if (k < 1) { want.x = hx + (want.x - hx) * k; want.z = hz + (want.z - hz) * k; want.y = Math.min(3.3, want.y + (1 - k) * 1.6); } }
      camera.position.lerp(want, Math.min(1, dt * 8)); camera.lookAt(P.x, 1.1, P.z); }
    composer ? composer.render() : renderer.render(scene, camera); }
  updateHUD(); updateHeldUI(); requestAnimationFrame(frame);
  if (DEBUG) window.SSD = { S, SV, P, W, scene, camera, renderer, startPlay, spawnCustomer, setHeld, useStation, applyQuality, trySeat, buy, endDay, get composer() { return composer; } };
})();
