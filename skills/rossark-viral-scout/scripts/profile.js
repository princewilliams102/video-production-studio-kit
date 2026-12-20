// Read a profile's bio, link, creation date, followers, video count and the first 12 captions.
// Run on https://www.tiktok.com/@HANDLE (same page as grid.js, right after it).
// Captions come from the grid image alt text, so they are cut at about 90 characters.
(async () => {
  const mute = () => document.querySelectorAll('video,audio').forEach(m => { m.muted = true; m.volume = 0; m.pause(); });
  mute(); clearInterval(window.__mute); window.__mute = setInterval(mute, 100);
  await new Promise(r => setTimeout(r, 1500));
  const s = document.getElementById('__UNIVERSAL_DATA_FOR_REHYDRATION__');
  let u = null;
  try { u = JSON.parse(s.textContent).__DEFAULT_SCOPE__['webapp.user-detail']?.userInfo; } catch (e) {}
  const bio = u?.user?.signature || document.querySelector('[data-e2e="user-bio"]')?.innerText || '';
  const link = u?.user?.bioLink?.link || document.querySelector('[data-e2e="user-link"]')?.innerText || '';
  const caps = [...document.querySelectorAll('[data-e2e="user-post-item"]')]
    .filter(el => !/pinned/i.test(el.innerText)).slice(0, 12)
    .map(el => (el.querySelector('img')?.alt || '').split(' created by ')[0].slice(0, 90));
  return JSON.stringify({
    h: location.pathname, bio, link,
    created: u?.user?.createTime ? new Date(u.user.createTime * 1000).toISOString().slice(0, 10) : null,
    f: u?.stats?.followerCount || document.querySelector('[data-e2e="followers-count"]')?.innerText,
    vc: u?.stats?.videoCount, caps
  });
})()
