import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const TOKENS_CSS = path.join(ROOT, 'src/tokens/tokens.css');
const SKINS_CSS = path.join(ROOT, 'src/tokens/skins.css');
const EMBEDDED_CSS = path.join(ROOT, 'src/tokens/embedded.css');
const GENERATED_DIR = path.join(ROOT, 'generated');
const DIST_STYLES_DIR = path.join(ROOT, 'dist/styles');

fs.mkdirSync(GENERATED_DIR, { recursive: true });
fs.mkdirSync(DIST_STYLES_DIR, { recursive: true });

function parseCssVars(cssText) {
  const vars = {};
  const re = /(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);/g;
  let match;
  while ((match = re.exec(cssText)) !== null) {
    const name = match[1].trim();
    const val = match[2].trim();
    if (!(name in vars)) vars[name] = val;
  }
  return vars;
}

function inferType(name, value) {
  if (/^#|rgb|hsl|oklch|color-mix/.test(value)) return 'color';
  if (name.includes('-m-') || name.includes('duration') || /^\d+ms$/.test(value)) return 'duration';
  if (name.includes('-e-') || value.startsWith('cubic-bezier')) return 'cubicBezier';
  if (name.includes('-r-') || name.includes('radius') || name.includes('-s-') || /^\d+(\.\d+)?(px|rem|ch|em)$/.test(value)) return 'dimension';
  if (name.includes('font')) return 'fontFamily';
  return 'string';
}

const tokensText = fs.readFileSync(TOKENS_CSS, 'utf8');
const rawVars = parseCssVars(tokensText);

const dtcg = {
  $schema: 'https://tr.designtokens.org/format/',
  $description: 'Salesforce Next Design System canonical W3C DTCG tokens',
  tokens: {},
};

for (const [name, value] of Object.entries(rawVars)) {
  const clean = name.replace(/^--/, '');
  dtcg.tokens[clean] = {
    $value: value,
    $type: inferType(name, value),
    cssVar: name,
  };
}

fs.writeFileSync(path.join(GENERATED_DIR, 'tokens.json'), JSON.stringify(dtcg, null, 2) + '\n');

// Copy standalone CSS entrypoints into dist/styles/
fs.copyFileSync(TOKENS_CSS, path.join(DIST_STYLES_DIR, 'tokens.css'));
fs.copyFileSync(SKINS_CSS, path.join(DIST_STYLES_DIR, 'skins.css'));
fs.copyFileSync(EMBEDDED_CSS, path.join(DIST_STYLES_DIR, 'embedded.css'));

console.log(`build-tokens: wrote generated/tokens.json (${Object.keys(rawVars).length} tokens) and dist/styles/*.css`);
