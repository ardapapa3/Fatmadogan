// Sunucuyu (TypeScript) ve web arayüzünü APK'ya gömülecek Node.js projesine çevirir: www/nodejs/
// Kullanım: node scripts/prepare-node.mjs   (repo kökünden bağımsız çalışır)
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const server = path.join(root, 'server');
const web = path.join(root, 'web');
const out = path.resolve(here, '..', 'www', 'nodejs');
const payload = path.join(out, 'payload');
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(payload, 'server'), { recursive: true });

// 1) Sunucu: dosya yapısını koruyarak yalnızca TypeScript'i çevir (import.meta.url ile hesaplanan yollar bozulmasın)
const skip = /(-test|selftest|listModels|voices|eleven-cli|ultron-kayit|toplanti-eval|guc-gercek)\.ts$/;
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p); else if (p.endsWith('.ts') && !skip.test(p)) files.push(p);
  }
})(path.join(server, 'src'));
const esb = path.join(server, 'node_modules', '.bin', 'esbuild');
run(`"${esb}" ${files.map(f => `"${f}"`).join(' ')} --outdir="${path.join(payload, 'server', 'src')}" --outbase="${path.join(server, 'src')}" --format=esm --platform=node --target=node22 --log-level=warning`, server);
fs.cpSync(path.join(server, 'config'), path.join(payload, 'server', 'config'), { recursive: true });

// 2) Çalışma zamanı bağımlılıkları (yalnızca saf JS olanlar)
const pkg = JSON.parse(fs.readFileSync(path.join(server, 'package.json'), 'utf8'));
const deps = { ...pkg.dependencies };
delete deps.esbuild; delete deps['playwright-core']; // telefonda çalışmaz; Kod Atölyesi / Gündem Dedektifi tarayıcısı kapalı
fs.writeFileSync(path.join(payload, 'server', 'package.json'), JSON.stringify({ type: 'module', dependencies: deps }));
run('npm install --omit=dev --no-audit --no-fund --no-package-lock', path.join(payload, 'server'));
// esbuild statik import ediliyor; telefonda yerel ikili yok → hata veren yer tutucu
const stub = path.join(payload, 'server', 'node_modules', 'esbuild');
fs.mkdirSync(stub, { recursive: true });
fs.writeFileSync(path.join(stub, 'package.json'), '{"name":"esbuild","version":"0.0.0","type":"module","main":"index.js"}');
fs.writeFileSync(path.join(stub, 'index.js'), "const no = () => { throw new Error('Bu özellik telefonda kullanılamıyor'); };\nexport const build = no; export const transform = no; export default { build, transform };\n");

// Sunucu web/src/data/world'i doğrudan import ediyor (Ultron'un Gözü); onu da çevir
fs.mkdirSync(path.join(payload, 'web', 'src', 'data'), { recursive: true });
run(`"${esb}" "${path.join(web, 'src', 'data', 'world.ts')}" --outdir="${path.join(payload, 'web', 'src', 'data')}" --format=esm --platform=node --target=node22 --log-level=warning`, server);

fs.writeFileSync(path.join(payload, 'web', 'package.json'), '{"type":"module"}');
// uzantısız import ESM'de çözülmez: .js ekle
const cg = path.join(payload, 'server', 'src', 'ultron', 'goz', 'cografya.js');
fs.writeFileSync(cg, fs.readFileSync(cg, 'utf8').replace(/web\/src\/data\/world(["'])/, 'web/src/data/world.js$1'));

// 3) Web arayüzü
if (!fs.existsSync(path.join(web, 'dist', 'index.html'))) run('npm run build', web);
fs.mkdirSync(path.join(payload, 'web'), { recursive: true });
fs.cpSync(path.join(web, 'dist'), path.join(payload, 'web', 'dist'), { recursive: true });

// 4) Başlatıcı (nodejs-mobile): verileri yazılabilir klasöre kopyalar ve sunucuyu açar
fs.writeFileSync(path.join(out, 'package.json'), JSON.stringify({ name: 'jarvis-node', version: '1.0.0', main: 'index.js' }));
fs.writeFileSync(path.join(payload, 'VERSION'), String(Date.now()));
fs.copyFileSync(path.join(here, 'bootstrap.cjs'), path.join(out, 'index.js'));
console.log('hazır:', out);
