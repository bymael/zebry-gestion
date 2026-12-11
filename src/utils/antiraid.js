const counters = new Map();

function track(guildId, key, windowMs) {
  const now = Date.now();
  const fullKey = `${guildId}_${key}`;
  const list = counters.get(fullKey) || [];
  const recent = list.filter(t => now - t < windowMs);
  recent.push(now);
  counters.set(fullKey, recent);
  if (counters.size > 1000) {
    for (const [k, v] of counters.entries()) {
      if (!v.length || now - v[v.length - 1] > 60000) counters.delete(k);
    }
  }
  return recent.length;
}

async function punish(guild, guildData, target, reason = 'Antiraid') {
  const p = guildData.antiraid.punish || 'kick';
  try {
    if (p === 'derank') {
      const member = await guild.members.fetch(target.id).catch(() => null);
      if (member) await member.roles.set([], reason).catch(() => {});
    } else if (p === 'ban') {
      await guild.members.ban(target.id, { reason, deleteMessageSeconds: 3600 }).catch(() => {});
    } else {
      const member = await guild.members.fetch(target.id).catch(() => null);
      if (member) await member.kick(reason).catch(() => {});
    }
  } catch {}
}

function isWhitelisted(guildData, userId) {
  return guildData.antiraid.whitelist?.includes(userId);
}

async function getAuditExecutor(guild, type) {
  try {
    const logs = await guild.fetchAuditLogs({ type, limit: 1 });
    const entry = logs.entries.first();
    if (!entry) return null;
    if (Date.now() - entry.createdTimestamp > 10000) return null;
    return entry.executor;
  } catch {
    return null;
  }
}

module.exports = { track, punish, isWhitelisted, getAuditExecutor };