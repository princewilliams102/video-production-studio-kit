// Read exact numbers for one video. Navigate the tab to the video URL first
// (fetching the HTML instead often returns a page with no data), then run this.
// Output: play, likes, saves, likes %, post date, account created, followers, video count, bio, caption,
// on-screen text (empty when the creator burned the text into the video instead), cover URL.
// "NODATA" means the page did not carry the data: wait 60 s and load the page again once.
(async () => {
  const mute = () => document.querySelectorAll('video,audio').forEach(m => { m.muted = true; m.volume = 0; m.pause(); });
  mute(); clearInterval(window.__mute); window.__mute = setInterval(mute, 100);
  await new Promise(r => setTimeout(r, 1500));
  const s = document.getElementById('__UNIVERSAL_DATA_FOR_REHYDRATION__');
  let it = null;
  try { it = JSON.parse(s.textContent).__DEFAULT_SCOPE__['webapp.video-detail']?.itemInfo?.itemStruct; } catch (e) {}
  if (!it) return 'NODATA ' + location.pathname;
  return JSON.stringify({
    u: location.pathname, play: it.stats.playCount, likes: it.stats.diggCount, saves: it.stats.collectCount,
    pct: (it.stats.diggCount / it.stats.playCount * 100).toFixed(2),
    date: new Date(it.createTime * 1000).toISOString().slice(0, 10),
    created: new Date(it.author.createTime * 1000).toISOString().slice(0, 10),
    f: it.authorStats.followerCount, vc: it.authorStats.videoCount,
    bio: it.author.signature, desc: it.desc,
    // text placed on screen with TikTok's text tool: the hook, and often the app name when captions are only hashtags
    onscreen: (it.stickersOnItem || []).flatMap(s => s.stickerText || []).join(' | '),
    cover: it.video.cover || it.video.originCover
  });
})()
