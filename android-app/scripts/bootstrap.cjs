// APK içinde nodejs-mobile ile çalışan başlatıcı.
const { app } = require('bridge');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

process.on('uncaughtException', e => console.error('[jarvis] yakalanmayan hata:', e));
process.on('unhandledRejection', e => console.error('[jarvis] reddedilen söz:', e));

const payload = path.join(__dirname, 'payload');
const root = path.join(app.datadir(), 'jarvis');
fs.mkdirSync(root, { recursive: true });
const stamp = fs.readFileSync(path.join(payload, 'VERSION'), 'utf8');
const stampFile = path.join(root, '.version');
if (!fs.existsSync(stampFile) || fs.readFileSync(stampFile, 'utf8') !== stamp) {
  // kod ve arayüz yenilenir; server/data (anahtarlar, sohbetler) korunur
  for (const d of ['server/src', 'server/config', 'server/node_modules', 'server/package.json', 'web']) fs.rmSync(path.join(root, d), { recursive: true, force: true });
  fs.cpSync(payload, root, { recursive: true });
  fs.writeFileSync(stampFile, stamp);
}
fs.mkdirSync(path.join(root, 'server', 'data'), { recursive: true });
process.env.PORT = process.env.PORT || '8787';
import(pathToFileURL(path.join(root, 'server', 'src', 'index.js')).href).catch(e => console.error('[jarvis] sunucu açılamadı:', e));
