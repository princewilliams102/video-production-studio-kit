// Run right after every navigate, before any wait: keeps every video and audio element silent and paused.
const mute = () => document.querySelectorAll('video,audio').forEach(m => { m.muted = true; m.volume = 0; m.pause(); });
mute(); clearInterval(window.__mute); window.__mute = setInterval(mute, 100); 'muted'
