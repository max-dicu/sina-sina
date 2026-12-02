'use strict';
// Jahreszeiten & Feiertage für alle Spiele (Maxi D. Studio) – nach deutscher Uhrzeit (Europe/Berlin), jedes Jahr automatisch, für immer.
//   Winter Dez–Feb · Frühling Mär–Mai · Sommer Jun–Aug · Herbst Sep–Nov (meteorologisch)
//   Advent 1.–24.12. · Nikolaus 6.12. · Weihnachten 24.–26.12. · Weihnachtsdeko 1.12.–6.1. · Silvester 31.12. · Neujahr 1.1.
//   Fasching (Weiberfastnacht bis Faschingsdienstag) · Ostern (Karfreitag bis Ostermontag) · Halloween (25.–31.10.)
// Test: ?datum=2027-03-28 oder ?datum=2026-12-31T23:30
// FESTE.start({ menu: '#menu', always: false }) – Partikel + Gruß im Menü (Schnee, Blüten, Blätter, Feuerwerk, Konfetti, Ostereier, Fledermäuse)
(function () {
  if (window.FESTE) return;
  const q = (() => { try { return new URLSearchParams(location.search).get('datum'); } catch (e) { return null; } })();
  let fmt = null; try { fmt = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false }); } catch (e) { fmt = null; }
  function now() { if (q) { const d = new Date(q.length <= 10 ? q + 'T12:00:00' : q); if (!isNaN(d)) return d; } const d = new Date(); if (!fmt) return d; const o = {}; for (const p of fmt.formatToParts(d)) o[p.type] = +p.value; return new Date(o.year, o.month - 1, o.day, o.hour % 24, o.minute); }
  function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451); return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1); }
  function info(dt) { const d = dt || now(), y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate(), h = d.getHours();
    const season = m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'fruehling' : m <= 8 ? 'sommer' : 'herbst';
    const E = easter(y), dd = Math.round((new Date(y, m - 1, day) - E) / 864e5);
    const f = { season, y, m, d: day, h, advent: m === 12 && day <= 24, nikolaus: m === 12 && day === 6, weihnachten: m === 12 && day >= 24 && day <= 26, xmas: m === 12 || (m === 1 && day <= 6), silvester: m === 12 && day === 31, neujahr: m === 1 && day === 1, ostern: dd >= -2 && dd <= 1, fasching: dd >= -52 && dd <= -47, halloween: m === 10 && day >= 25 };
    f.fest = f.silvester || (f.neujahr && h < 3) ? 'feuerwerk' : f.neujahr ? 'neujahr' : f.weihnachten ? 'weihnachten' : f.nikolaus ? 'nikolaus' : f.advent ? 'advent' : f.xmas ? 'winterdeko' : f.ostern ? 'ostern' : f.fasching ? 'fasching' : f.halloween ? 'halloween' : '';
    f.name = { winter: 'Winter', fruehling: 'Frühling', sommer: 'Sommer', herbst: 'Herbst' }[season];
    f.gruss = { feuerwerk: f.neujahr ? '🎆 Frohes neues Jahr ' + y + '!' : '🎆 Guten Rutsch ins neue Jahr!', neujahr: '🎆 Frohes neues Jahr ' + y + '!', weihnachten: '🎄 Frohe Weihnachten!', nikolaus: '🎅 Schönen Nikolaustag!', advent: '🕯️ Schöne Adventszeit – ' + (24 - day) + ' Tage bis Heiligabend', winterdeko: '❄️ Schöne Winterzeit!', ostern: '🐣 Frohe Ostern!', fasching: '🎭 Helau & Alaaf – Fasching!', halloween: '🎃 Happy Halloween!' }[f.fest] || { winter: '❄️ Winter', fruehling: '🌸 Frühling', sommer: '☀️ Sommer', herbst: '🍂 Herbst' }[season];
    return f; }
  // ---------- Partikel-Overlay ----------
  function start(o) { o = o || {}; const I = info(); const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:' + (o.z || 40); document.body.appendChild(cv); const g = cv.getContext('2d');
    const kind = I.fest === 'feuerwerk' || I.fest === 'neujahr' ? 'fw' : I.fest === 'fasching' ? 'konfetti' : I.fest === 'ostern' ? 'eier' : I.fest === 'halloween' ? 'bats' : I.season === 'winter' ? 'schnee' : I.season === 'fruehling' ? 'blueten' : I.season === 'herbst' ? 'blaetter' : 'sonne';
    const menuEl = o.menu ? document.querySelector(o.menu) : null; const visible = () => o.always || !menuEl || (menuEl.offsetParent !== null && getComputedStyle(menuEl).display !== 'none' && !menuEl.classList.contains('hide') && !menuEl.classList.contains('hidden'));
    if (menuEl && o.gruss !== false) { const b = document.createElement('div'); b.className = 'feste-gruss'; b.textContent = I.gruss; b.style.cssText = 'margin:8px auto;padding:6px 14px;border-radius:12px;background:rgba(0,0,0,.45);color:#fff;font:bold 16px Arial,sans-serif;text-align:center;max-width:90%;text-shadow:0 1px 3px #000;position:relative;z-index:5'; menuEl.insertBefore(b, menuEl.firstChild); }
    let W = 0, H = 0; const rs = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; }; addEventListener('resize', rs); rs();
    const P = [], R = (a, b) => a + Math.random() * (b - a), N = kind === 'schnee' ? 140 : kind === 'sonne' ? 14 : 60;
    const cols = { blueten: ['#ffc8dc', '#ffe0ec', '#fff4f8'], blaetter: ['#d2691e', '#e8a020', '#b8401a', '#c8a030'], konfetti: ['#ff3a3a', '#3aff6a', '#3a8aff', '#ffd23a', '#ff3ad8'], eier: ['#ff8ab8', '#8ad8ff', '#ffe06a', '#a8ff8a', '#d8a8ff'] }[kind] || ['#fff'];
    for (let i = 0; i < N; i++) P.push({ x: R(0, 1), y: R(0, 1), s: R(.5, 1.4), v: R(.3, 1), a: R(0, 6.3), c: cols[i % cols.length] });
    const fws = []; let last = performance.now();
    function frame(t) { requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000); last = t; if (!visible()) { if (cv.style.display !== 'none') cv.style.display = 'none'; return; } cv.style.display = ''; g.clearRect(0, 0, W, H);
      if (kind === 'fw') { if (Math.random() < dt * 1.6) { const x = R(.15, .85) * W, y = R(.12, .45) * H, c = 'hsl(' + R(0, 360) + ',100%,62%)'; for (let k = 0; k < 60; k++) { const a = k / 60 * 6.283, sp = R(60, 180); fws.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: 1.4, c }); } }
        for (let i = fws.length - 1; i >= 0; i--) { const p = fws[i]; p.l -= dt; if (p.l <= 0) { fws.splice(i, 1); continue; } p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.min(1, p.l); g.fillStyle = p.c; g.fillRect(p.x, p.y, 3, 3); } g.globalAlpha = 1; return; }
      for (const p of P) { p.a += dt * p.v; if (kind === 'sonne') { g.globalAlpha = .12 + Math.sin(p.a) * .08; g.fillStyle = '#fff2a0'; g.beginPath(); g.arc(p.x * W, p.y * H, 20 * p.s, 0, 7); g.fill(); continue; }
        p.y += dt * p.v * (kind === 'schnee' ? .06 : kind === 'bats' ? -.0 : .08); p.x += dt * (Math.sin(p.a) * .03 + (kind === 'bats' ? .08 * p.v : 0)); if (p.y > 1.05) { p.y = -.05; p.x = R(0, 1); } if (p.x > 1.05) p.x = -.05;
        const x = p.x * W, y = p.y * H; g.globalAlpha = .85;
        if (kind === 'schnee') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 2.2 * p.s, 0, 7); g.fill(); }
        else if (kind === 'blueten' || kind === 'blaetter' || kind === 'konfetti') { g.save(); g.translate(x, y); g.rotate(p.a * 2); g.fillStyle = p.c; if (kind === 'konfetti') g.fillRect(-4, -2, 8, 4); else { g.beginPath(); g.ellipse(0, 0, 7 * p.s, 3.5 * p.s, 0, 0, 7); g.fill(); } g.restore(); }
        else if (kind === 'eier') { g.fillStyle = p.c; g.beginPath(); g.ellipse(x, y, 7 * p.s, 9.5 * p.s, Math.sin(p.a) * .3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - 6 * p.s, y - 1, 12 * p.s, 2); }
        else if (kind === 'bats') { g.fillStyle = '#111'; g.font = 20 * p.s + 'px serif'; g.fillText(Math.sin(p.a * 6) > 0 ? '🦇' : '🦇', x, y); } }
      g.globalAlpha = 1; }
    requestAnimationFrame(frame); return I; }
  window.FESTE = { now, info, easter, start };
})();
