// Screen one TikTok profile from its grid. Run on https://www.tiktok.com/@HANDLE
// after the page loads and after a 0.1-scale screenshot (that forces the grid to render).
// Paste the whole file into javascript_tool (top-level await works there).
// Set APP to the app name in lowercase if you know it; it only sharpens the "A" hint.
// Output: one line
//   RES OK|no <handle> [ERR] [GONE] n10=<10K+ in last 15> p3=<% at 3K+> A=<app hints>/<n> :: views@age ... :: top <views> <url>
// "OK" means rules 1-3 pass on grid numbers (active, viral, not a fluke). Everything else is checked later.
(async () => {
  const mute = () => document.querySelectorAll('video,audio').forEach(m => { m.muted = true; m.volume = 0; m.pause(); });
  mute(); clearInterval(window.__mute); window.__mute = setInterval(mute, 100);
  const APP = "";
  const now = Date.now() / 1000;
  const num = s => { const m = String(s || '').replace(/,/g, '').match(/([\d.]+)([KMB]?)/i); return m ? parseFloat(m[1]) * ({ '': 1, K: 1e3, M: 1e6, B: 1e9 }[m[2].toUpperCase()]) : 0; };
  const rd = () => [...document.querySelectorAll('[data-e2e="user-post-item"]')].map(el => {
    const a = el.querySelector('a[href*="/video/"],a[href*="/photo/"]');
    const id = a?.href.match(/\/(?:video|photo)\/(\d+)/)?.[1];
    const lines = el.innerText.split('\n').map(s => s.trim()).filter(Boolean);
    const alt = (el.querySelector('img')?.alt || '').toLowerCase().split(' created by ')[0];
    return {
      v: lines.find(l => /^[\d.,]+[KMB]?$/i.test(l)),
      p: /pinned/i.test(el.innerText),
      h: id ? Math.round((now - Number(BigInt(id) >> 32n)) / 3600) : null, // age in hours, from the video id
      u: a?.href,
      a: (APP.length > 2 && alt.includes(APP)) || /\bapp\b|apps\b|app ?store|download|link in (my )?bio|play ?store|waitlist|\bai\b|#\w*app\b|\btool\b/.test(alt)
    };
  });
  let g = rd();
  const np = () => g.filter(x => !x.p);
  const ok = () => np().length && np().slice(0, 18).every(x => x.v);
  for (let i = 0; i < 24 && !ok(); i++) { await new Promise(r => setTimeout(r, 500)); g = rd(); }
  if (np().length < 18 && g.length >= 12) {
    window.scrollTo(0, document.body.scrollHeight);
    for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 500)); g = rd(); if (np().length >= 18 && ok()) break; }
  }
  const L = np();
  const top = L.filter(x => x.h != null && x.h <= 720 && x.v).sort((a, b) => num(b.v) - num(a.v))[0];
  const t = document.body.innerText;
  const l15 = L.filter(x => x.h >= 16).slice(0, 15); // last 15, skipping videos under 16 h old
  const n10 = l15.filter(x => num(x.v) >= 1e4).length;
  const p3 = l15.length ? l15.filter(x => num(x.v) >= 3e3).length / l15.length : 0;
  const act = L.length && L[0].h <= 360;
  const vir = top && num(top.v) >= 1e4;
  const pre = (act && vir && n10 >= 2 && p3 >= 0.5) ? 'OK' : 'no';
  return 'RES ' + pre + ' ' + location.pathname.slice(2)
    + (/Something went wrong/.test(t) ? ' ERR' : '')
    + (/This account is private|Couldn't find this account/i.test(t) ? ' GONE' : '')
    + ' n10=' + n10 + ' p3=' + Math.round(p3 * 100) + ' A=' + l15.filter(x => x.a).length + '/' + l15.length
    + ' :: ' + L.slice(0, 16).map(x => x.v + '@' + Math.round(x.h / 24) + 'd' + (x.a ? 'A' : '')).join(' ')
    + ' :: top ' + (top ? top.v + ' ' + top.u.split('?')[0] : '-');
})()
