/**
 * Bundles /home/antigravity/public into a single self-contained standalone HTML file
 * suitable for instant preview or offline film-set playback (open directly in any browser).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PUB = path.join(ROOT, 'public');

const outPath = process.argv[2] || path.join(ROOT, 'dist', 'blackthorne-os-standalone.html');

const html = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(PUB, 'css', 'blackthorne.css'), 'utf8');

const jsFiles = [
  'js/audio.js',
  'js/data.js',
  'js/uplink-login.js',
  'js/modules/terminal.js',
  'js/modules/sigint-map.js',
  'js/modules/intrusion.js',
  'js/modules/dossiers.js',
  'js/modules/surveillance.js',
  'js/modules/tactical-fx.js',
  'js/app.js'
];

// Strip ES module import/export syntax so the single-file bundle works identically via file:// or sandboxed preview
let bundledJs = jsFiles
  .map((rel) => {
    const raw = fs.readFileSync(path.join(PUB, rel), 'utf8');
    return `// === ${rel} ===\n` + raw
      .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .replace(/^export\s+(?=(class|const|let|var|function)\s)/gm, '');
  })
  .join('\n\n');

const hvtPhotoPath = path.join(PUB, 'assets', 'hvt-morozov.jpg');
if (fs.existsSync(hvtPhotoPath)) {
  const b64 = fs.readFileSync(hvtPhotoPath).toString('base64');
  bundledJs = bundledJs.replace('./assets/hvt-morozov.jpg', () => `data:image/jpeg;base64,${b64}`);
}

const standalone = html
  .replace('<link rel="stylesheet" href="./css/blackthorne.css" />', () => `<style>\n${css}\n</style>`)
  .replace('<script type="module" src="./js/app.js"></script>', () => `<script>\n(function(){\n${bundledJs}\n})();\n</script>`);

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, standalone, 'utf8');
console.log(`Bundled standalone HTML -> ${outPath} (${(standalone.length / 1024).toFixed(1)} KB)`);
