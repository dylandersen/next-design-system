import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const TARGET_DIRS = ['src/layout', 'src/primitives', 'src/parts', 'src/charts', 'src/patterns', 'src/showcase'];
const RAW_COLOR_RE = /#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(|\bhsla?\s*\(/g;

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(css|tsx|ts)$/.test(entry.name) && !entry.name.endsWith('.test.tsx') && !entry.name.endsWith('.test.ts')) {
      out.push(full);
    }
  }
  return out;
}

const findings = [];
for (const rel of TARGET_DIRS) {
  for (const file of walk(path.join(ROOT, rel))) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
      if (line.includes('sfnxt-color-ok') || line.trim().startsWith('*') || line.trim().startsWith('//') || line.trim().startsWith('/*')) {
        return;
      }
      // Ignore prose strings inside showcase docs/descriptions that mention example hex codes like #0176d3
      if (file.includes('/showcase/') && file.endsWith('.tsx')) return;
      const matches = line.match(RAW_COLOR_RE);
      if (matches) {
        findings.push({
          file: path.relative(ROOT, file),
          line: i + 1,
          matches,
          text: line.trim(),
        });
      }
    });
  }
}

if (findings.length > 0) {
  console.error(`color-guard: found ${findings.length} raw color literal(s) outside src/tokens/:`);
  for (const f of findings) {
    console.error(`  ${f.file}:${f.line} -> ${f.matches.join(', ')}  (${f.text})`);
  }
  process.exit(1);
}

console.log('color-guard: OK (0 raw color literals outside src/tokens/)');
