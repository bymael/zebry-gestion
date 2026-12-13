const fs = require('fs');
const path = require('path');

const localesDir = path.join(__dirname, '../locales');
const translations = {};

function loadAll() {
  for (const file of fs.readdirSync(localesDir).filter(f => f.endsWith('.json'))) {
    const lang = file.replace('.json', '');
    translations[lang] = JSON.parse(fs.readFileSync(path.join(localesDir, file), 'utf-8'));
  }
}

function t(pathStr, lang = 'fr', vars = {}) {
  const parts = pathStr.split('.');
  let value = translations[lang];
  for (const p of parts) {
    if (!value) break;
    value = value[p];
  }
  if (typeof value !== 'string') return pathStr;
  return value.replace(/{(\w+)}/g, (_, k) => vars[k] ?? `{${k}}`);
}

loadAll();

module.exports = { t, translations };