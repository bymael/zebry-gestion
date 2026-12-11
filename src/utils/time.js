const ms = require('ms');

function parseDuration(str) {
  const v = ms(str);
  if (!v || v < 1000) return null;
  return v;
}

function formatDuration(msValue) {
  const s = Math.floor(msValue / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [d && `${d}j`, h && `${h}h`, m && `${m}m`, sec && `${sec}s`].filter(Boolean).join(' ');
}

module.exports = { parseDuration, formatDuration };