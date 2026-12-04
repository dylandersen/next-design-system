#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const MANIFEST_PATH = path.join(ROOT, 'generated/manifest.json');
const CONTRACT_PATH = path.join(ROOT, 'contract/contract.json');
const CONTRAST_PATH = path.join(ROOT, 'generated/contrast-report.json');

function readJson(p) {
  if (!fs.existsSync(p)) {
    console.error(`Missing generated file: ${p}. Run "npm run docs:all" first.`);
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'dist-studio') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (/\.(tsx?|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const [, , cmd, ...args] = process.argv;
const jsonMode = args.includes('--json');
const strictMode = args.includes('--strict');
const cardMode = args.includes('--card');
const positional = args.filter((a) => !a.startsWith('--'));

if (!cmd || cmd === 'help' || cmd === '--help') {
  console.log(`sfnxt — Salesforce Next Design System CLI

Usage:
  sfnxt list [--card] [--json]        List components (or compact prompt card)
  sfnxt search <query> [--json]       Search components by name, layer, or prop
  sfnxt info <Component> [--json]     Inspect props and import path for a component
  sfnxt lint <dir> [--strict] [--json] Lint consumer code against contract.json
  sfnxt doctor <dir>                  Report Kit gap comments and debt
  sfnxt contrast [--json]             Print WCAG 2.x contrast audit across skins`);
  process.exit(0);
}

if (cmd === 'list') {
  const manifest = readJson(MANIFEST_PATH);
  if (jsonMode) {
    console.log(JSON.stringify(manifest.components, null, 2));
  } else if (cardMode) {
    console.log(`# @salesforce/next-design-system v${manifest.version} (${manifest.components.length} components)`);
    for (const c of manifest.components) {
      const pList = c.props.slice(0, 6).map((p) => p.name).join(', ');
      console.log(`- ${c.name} (${c.layer})${pList ? `: ${pList}` : ''}`);
    }
  } else {
    for (const c of manifest.components) {
      console.log(`${c.name.padEnd(24)} ${c.layer.padEnd(12)} ${c.importPath}`);
    }
  }
  process.exit(0);
}

if (cmd === 'search') {
  const q = (positional[0] ?? '').toLowerCase();
  const manifest = readJson(MANIFEST_PATH);
  const hits = manifest.components.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.layer.toLowerCase().includes(q) ||
      c.props.some((p) => p.name.toLowerCase().includes(q)),
  );
  const notInKit = manifest.notInKit.filter((n) => n.need.toLowerCase().includes(q));
  if (jsonMode) {
    console.log(JSON.stringify({ query: q, matches: hits, notInKit }, null, 2));
  } else {
    console.log(`Matches (${hits.length}) for "${q}":`);
    for (const h of hits) console.log(`  - ${h.name}  (${h.importPath})`);
    if (notInKit.length > 0) {
      console.log('Not in the kit:');
      for (const n of notInKit) console.log(`  ! ${n.need}: ${n.guidance}`);
    }
  }
  process.exit(0);
}

if (cmd === 'info') {
  const target = (positional[0] ?? '').toLowerCase();
  const manifest = readJson(MANIFEST_PATH);
  const comp = manifest.components.find((c) => c.name.toLowerCase() === target);
  if (!comp) {
    console.error(`Component "${positional[0] ?? ''}" not found. Try "sfnxt search <query>".`);
    process.exit(1);
  }
  if (jsonMode) {
    console.log(JSON.stringify(comp, null, 2));
  } else {
    console.log(`${comp.name} (${comp.layer})`);
    console.log(`Import: import { ${comp.name} } from '${comp.importPath}';`);
    console.log(`Source: ${comp.source}`);
    console.log('Props:');
    for (const p of comp.props) {
      console.log(`  - ${p.name}${p.optional ? '?' : ''}: ${p.type}`);
    }
  }
  process.exit(0);
}

if (cmd === 'lint') {
  const targetDir = path.resolve(process.cwd(), positional[0] ?? 'src');
  const contract = readJson(CONTRACT_PATH);
  const knownTokens = new Set(contract.tokens);
  const findings = [];
  const rawColorRe = /#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(|\bhsla?\s*\(/;
  const tokenRefRe = /var\((--sfnxt-[a-zA-Z0-9-]+)\)/g;

  for (const file of walkFiles(targetDir)) {
    if (file.includes('/tokens/') || file.includes('.test.')) continue;
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, idx) => {
      if (line.includes('sfnxt-color-ok')) return;
      if (file.endsWith('.css') && rawColorRe.test(line)) {
        findings.push({ rule: 'no-raw-colors', file, line: idx + 1, message: 'Raw color literal in CSS; use --sfnxt-* token.' });
      }
      for (const m of line.matchAll(tokenRefRe)) {
        if (!knownTokens.has(m[1])) {
          findings.push({ rule: 'known-tokens', file, line: idx + 1, message: `Unknown token ${m[1]} not in contract.json.` });
        }
      }
    });
  }

  if (jsonMode) {
    console.log(JSON.stringify({ targetDir, findings }, null, 2));
  } else if (findings.length === 0) {
    console.log(`sfnxt lint: clean (0 findings in ${targetDir})`);
  } else {
    for (const f of findings) console.error(`${f.file}:${f.line} [${f.rule}] ${f.message}`);
  }
  if (strictMode && findings.length > 0) process.exit(1);
  process.exit(0);
}

if (cmd === 'doctor') {
  const targetDir = path.resolve(process.cwd(), positional[0] ?? 'src');
  const gaps = [];
  for (const file of walkFiles(targetDir)) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, idx) => {
      const m = line.match(/Kit gap:\s*(.+?)(?:\*\/|$)/i);
      if (m) gaps.push({ file, line: idx + 1, gap: m[1].trim() });
    });
  }
  console.log(`sfnxt doctor (${targetDir}): ${gaps.length} Kit gap comment(s)`);
  for (const g of gaps) console.log(`  - ${g.file}:${g.line} -> ${g.gap}`);
  process.exit(0);
}

if (cmd === 'contrast') {
  const report = readJson(CONTRAST_PATH);
  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`WCAG 2.x Contrast Audit: ${report.totalChecks - report.failures}/${report.totalChecks} passed`);
    for (const r of report.results) {
      const minRatio = Math.min(...r.checks.map((c) => c.ratio));
      const ok = r.checks.every((c) => c.pass);
      console.log(`  ${r.skin.padEnd(13)} ${r.mode.padEnd(6)} min=${minRatio.toFixed(2)}:1  ${ok ? 'PASS' : 'FAIL'}`);
    }
  }
  process.exit(0);
}

console.error(`Unknown command "${cmd}". Run "sfnxt help".`);
process.exit(1);
