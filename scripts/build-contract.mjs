import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'src');

function walk(dir, extRe) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, extRe));
    else if (extRe.test(entry.name) && !entry.name.includes('.test.')) out.push(full);
  }
  return out;
}

const cssFiles = walk(SRC, /\.css$/).filter((f) => !f.includes('/showcase/'));
const tsxFiles = walk(SRC, /\.tsx$/).filter((f) => !f.includes('/showcase/') && !f.endsWith('main.tsx'));

const tokens = new Set();
const classes = new Set();
const dataAttrs = new Set();

for (const file of cssFiles) {
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(/(--[a-zA-Z0-9-]+)\s*:/g)) tokens.add(m[1]);
  for (const m of text.matchAll(/\.((?:sf|sfnxt)-[a-zA-Z0-9_-]+)/g)) classes.add(m[1]);
  for (const m of text.matchAll(/\[(data-[a-zA-Z0-9-]+)(?:="([^"]+)")?\]/g)) {
    dataAttrs.add(m[2] ? `${m[1]}=${m[2]}` : m[1]);
  }
}

const components = [];
for (const file of tsxFiles) {
  const rel = path.relative(SRC, file);
  const layer = rel.split(path.sep)[0];
  const text = fs.readFileSync(file, 'utf8');
  const exportRe = /export\s+function\s+([A-Z][A-Za-z0-9_]*)\s*(?:<[^>]+>)?\s*\(/g;
  let m;
  while ((m = exportRe.exec(text)) !== null) {
    const name = m[1];
    // Extract props interface if present
    const propRe = new RegExp(`export\\s+interface\\s+${name}Props[^{]*\\{([\\s\\S]*?)\\n\\}`, 'm');
    const propMatch = text.match(propRe);
    const props = [];
    if (propMatch) {
      for (const line of propMatch[1].split('\n')) {
        const cleaned = line.trim();
        const pm = cleaned.match(/^([a-zA-Z0-9_]+)(\?)?:\s*([^;]+);/);
        if (pm) {
          props.push({ name: pm[1], optional: Boolean(pm[2]), type: pm[3].trim() });
        }
      }
    }
    components.push({
      name,
      layer,
      importPath: `@salesforce/next-design-system/${layer}`,
      source: `src/${rel}`,
      props,
    });
  }
}

components.sort((a, b) => a.name.localeCompare(b.name));

const NOT_IN_KIT = [
  { need: 'file upload / dropzone', guidance: 'Compose Progress with a native file input; keep domain upload handlers in the app until graduated.' },
  { need: 'virtualized spreadsheet / editable data grid', guidance: 'Table supports sorting, selection, expansion, and optimistic states, but not virtualization or inline cell editing.' },
  { need: 'date range picker / time picker', guidance: 'DatePicker selects a single YYYY-MM-DD date; pair two DatePickers for a range.' },
  { need: 'rich-text / WYSIWYG editor', guidance: 'Use Textarea for plain input and CodeBlock / JsonView for structured technical views.' },
  { need: 'geographic choropleth map', guidance: 'Use D3Treemap, D3Heatmap (with explicit values), or D3BarChart for regional breakdowns; bring topojson/d3-geo in the host app for cartographic maps.' },
];

const contract = {
  name: '@salesforce/next-design-system',
  version: '0.2.0',
  skins: ['next', 'pa', 'obsidian', 'slds', 'colourfield', 'spectrum'],
  modes: ['light', 'dark'],
  palettes: ['mist', 'salesforce', 'vivid', 'earth', 'aurora', 'dusk', 'mono'],
  elevations: ['flat', 'soft', 'lifted', 'floating'],
  densities: ['default', 'compact'],
  dataStates: ['ready', 'loading', 'empty', 'unavailable', 'partial', 'stale', 'error'],
  agentSafetyAttrs: ['data-agent-confirm', 'data-agent-secret', 'data-agent-hidden'],
  counts: {
    tokens: tokens.size,
    classes: classes.size,
    dataAttrs: dataAttrs.size,
    components: components.length,
  },
  tokens: [...tokens].sort(),
  classes: [...classes].sort(),
  dataAttrs: [...dataAttrs].sort(),
};

fs.mkdirSync(path.join(ROOT, 'contract'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'generated'), { recursive: true });

fs.writeFileSync(path.join(ROOT, 'contract/contract.json'), JSON.stringify(contract, null, 2) + '\n');
fs.writeFileSync(
  path.join(ROOT, 'generated/manifest.json'),
  JSON.stringify({ version: contract.version, components, notInKit: NOT_IN_KIT }, null, 2) + '\n',
);

// Generate concise llms.txt
const byLayer = {};
for (const c of components) {
  (byLayer[c.layer] ??= []).push(c.name);
}

const llmsLines = [
  '# Salesforce Next Design System (`@salesforce/next-design-system`)',
  '',
  `> ${components.length} components, ${tokens.size} tokens, 6 skins (${contract.skins.join(', ')}), 7 palettes, 4 elevations, 2 densities.`,
  '',
  '## Non-negotiable rules',
  '- Tokens only (`--sfnxt-*` and semantic vars). Zero raw hex/`rgb()`/`hsl()` in component code.',
  '- Agent color = ownership (`AgentPicture`, `AgentOrb`, left edge). Status = neutral glyph + word; `--sfnxt-risk` only for `failed`/`attention`.',
  '- Safe action first: `Cancel`/`Decline` always precedes destructive or approval actions.',
  '- Data honesty: never render a failed read as `0`. Use `Provenance`, `SourceError`, `Unavailable`, `Stat`, or `ChartFrame`.',
  '- Loader timing: <300ms nothing, 300ms-2s `Skeleton`/`Spinner`, >2s `Progress` (use `Loading`).',
  '- Destructive ladder: undoable -> `Toast` with Undo; irreversible -> `ConfirmDialog` (verb + count); high-stakes -> `ConfirmDialog` with `requirePhrase`.',
  '- Agent runtime safety: annotate with `agentConfirm`, `agentSecret`, `agentHidden` (`data-agent-confirm/secret/hidden`).',
  '- Embedded profile (Live Apps / MCP Apps): wrap in `<Page embedded>` or `<AutoHeightFrame>`, no `AppShell` or `h1`.',
  '',
  '## Component catalog by layer',
  ...Object.entries(byLayer).map(([layer, names]) => `- **${layer}** (${names.length}): ${names.join(', ')}`),
  '',
  '## Not in the kit (do not invent imports)',
  ...NOT_IN_KIT.map((item) => `- **${item.need}**: ${item.guidance}`),
  '',
  '## CLI commands',
  '- `sfnxt list --card` — print compact API card for prompts',
  '- `sfnxt search "<query>"` — search components by name, layer, or prop',
  '- `sfnxt info <Name> --json` — inspect exact props and import path',
  '- `sfnxt lint <dir> --strict` — check raw colors, unknown tokens, and embedded rules',
  '- `sfnxt doctor <dir>` — report `/* Kit gap: ... */` comments',
  '- `sfnxt contrast` — inspect WCAG 2.x contrast audit across all 6 skins',
  '',
];

fs.writeFileSync(path.join(ROOT, 'generated/llms.txt'), llmsLines.join('\n'));

const llmsFullLines = [
  ...llmsLines,
  '## Component API Reference',
  '',
  ...components.map((c) => {
    const propStr =
      c.props.length > 0
        ? c.props.map((p) => `  - \`${p.name}${p.optional ? '?' : ''}: ${p.type}\``).join('\n')
        : '  - (no custom interface props)';
    return `### ${c.name}\n- Import: \`import { ${c.name} } from '${c.importPath}';\`\n- Source: \`${c.source}\`\n${propStr}\n`;
  }),
];

fs.writeFileSync(path.join(ROOT, 'generated/llms-full.txt'), llmsFullLines.join('\n'));

console.log(
  `build-contract: ${components.length} components, ${tokens.size} tokens, ${classes.size} classes -> contract/contract.json + generated/{manifest.json,llms.txt,llms-full.txt}`,
);
