const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.join(__dirname, '..');
const toolHeadPath = path.join(rootDir, '_includes/tool-head.html');
const toolsDataPath = path.join(rootDir, '_data/tools.yml');
const toolsDir = path.join(rootDir, 'tools');

test('tool-head.html contains valid JSON-LD template with WebApplication and BreadcrumbList', () => {
  const content = fs.readFileSync(toolHeadPath, 'utf8');
  assert.ok(content.includes('<script type="application/ld+json">'), 'Must contain ld+json script tag');
  assert.ok(content.includes('"@context": "https://schema.org"'), 'Must have Schema.org context');
  assert.ok(content.includes('"@type": "WebApplication"'), 'Must declare WebApplication');
  assert.ok(content.includes('"@type": "BreadcrumbList"'), 'Must declare BreadcrumbList');
  assert.ok(content.includes('page.application_category'), 'Must support front matter application_category');
  assert.ok(content.includes('tool_data.application_category'), 'Must support _data/tools.yml application_category');
  assert.ok(content.includes('default: "WebApplication"'), 'Must provide WebApplication fallback for new tools');
  assert.ok(content.includes('page.feature_list'), 'Must support front matter feature_list');
  assert.ok(content.includes('default: page.description'), 'Must provide description fallback for featureList');
  assert.ok(content.includes('"isAccessibleForFree": true'), 'Must declare free accessibility');
  assert.ok(content.includes('"browserRequirements": "Requires JavaScript. Requires HTML5."'), 'Must declare browser requirements');
  assert.ok(content.includes('"permissions":'), 'Must declare privacy / permission note');
  assert.ok(content.includes('"name": "首页"'), 'Must have 首页 breadcrumb');
  assert.ok(content.includes('"name": "工具"'), 'Must have 工具 breadcrumb');
});

test('_data/tools.yml defines application_category and feature_list for all registered tools', () => {
  const content = fs.readFileSync(toolsDataPath, 'utf8');
  const validCategories = new Set([
    'FinanceApplication',
    'DesignApplication',
    'GameApplication',
    'UtilitiesApplication',
    'WebApplication',
    'BusinessApplication'
  ]);

  const toolBlocks = content.split(/\n(?=[a-z0-9-_]+:\s*\n)/);
  assert.ok(toolBlocks.length >= 3, 'Must have at least 3 tools in _data/tools.yml');

  for (const block of toolBlocks) {
    const idMatch = block.match(/^([a-z0-9-_]+):/);
    if (!idMatch) continue;
    const toolId = idMatch[1];

    const categoryMatch = block.match(/application_category:\s*"([^"]+)"/);
    assert.ok(categoryMatch, `Tool ${toolId} must define application_category`);
    const category = categoryMatch[1];
    assert.ok(validCategories.has(category), `Tool ${toolId} category "${category}" must be valid Schema.org category`);

    const featureMatch = block.match(/feature_list:\s*"([^"]+)"/);
    assert.ok(featureMatch, `Tool ${toolId} must define feature_list`);
    assert.ok(featureMatch[1].length > 10, `Tool ${toolId} feature_list must have descriptive content`);
  }
});

test('all subdirectories under tools/ contain index.html that includes tool-head.html', () => {
  const entries = fs.readdirSync(toolsDir, { withFileTypes: true });
  const toolFolders = entries.filter((e) => e.isDirectory()).map((e) => e.name);

  assert.ok(toolFolders.length >= 3, 'Expected at least 3 tool directories');

  for (const folder of toolFolders) {
    const indexPath = path.join(toolsDir, folder, 'index.html');
    assert.ok(fs.existsSync(indexPath), `Tool directory ${folder} must have index.html`);
    const html = fs.readFileSync(indexPath, 'utf8');

    assert.ok(html.includes('{% include tool-head.html %}'), `${folder}/index.html must include tool-head.html`);
    assert.ok(html.includes(`tool_id: ${folder}`) || html.includes(`tool_id: "${folder}"`), `${folder}/index.html front matter must declare tool_id`);
    assert.ok(html.includes('title:'), `${folder}/index.html must declare title in front matter`);
    assert.ok(html.includes('description:'), `${folder}/index.html must declare description in front matter`);
  }
});

test('tool inline CSS and shared editorial styles have balanced rule blocks', () => {
  const checkBlocks = (css, file) => {
    let depth = 0;
    const rules = css.replace(/\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '');
    for (const brace of rules.match(/[{}]/g) || []) {
      depth += brace === '{' ? 1 : -1;
      assert.ok(depth >= 0, file + ': unmatched closing brace');
    }
    assert.equal(depth, 0, file + ': unclosed rule');
  };
  for (const file of ['edition.css', 'edition-tools.css', 'editorial-tokens.css']) {
    checkBlocks(fs.readFileSync(path.join(rootDir, 'assets/css', file), 'utf8'), file);
  }
  for (const dir of fs.readdirSync(toolsDir, { withFileTypes: true }).filter(d => d.isDirectory())) {
    const html = fs.readFileSync(path.join(toolsDir, dir.name, 'index.html'), 'utf8');
    for (const [, css] of html.matchAll(/<style>([\s\S]*?)<\/style>/g)) checkBlocks(css, dir.name);
  }
});

test('tool-head.html and all tool index.html files include shared theme, brand mark and favicon setup', () => {
  const toolHeadContent = fs.readFileSync(toolHeadPath, 'utf8');
  const siteHead = fs.readFileSync(path.join(rootDir, '_includes/head.html'), 'utf8');
  const toolMark = fs.readFileSync(path.join(rootDir, '_includes/tool-brand-mark.html'), 'utf8');
  const svg = fs.readFileSync(path.join(rootDir, 'assets/images/favicon.svg'), 'utf8');
  assert.doesNotMatch(svg, /<text\b/);
  assert.match(svg, /<path fill="#1E1D1B"/);
  const iconVersion = siteHead.match(/favicon\.svg' \| relative_url \}\}\?v=(\d+)/)?.[1];
  assert.ok(iconVersion, 'Site favicon must have a cache version');
  for (const head of [siteHead, toolHeadContent]) {
    assert.ok(head.includes('<meta name="color-scheme" content="light">'), 'Site and tools default to light even without JavaScript');
    assert.ok(head.includes('<meta name="theme-color" content="#F5F1EA">'), 'Site and tool browser chrome must match the default paper background');
    for (const ext of ['svg', 'png']) {
      assert.ok(head.includes(`favicon.${ext}' | relative_url }}?v=${iconVersion}"`), 'Site and tools must reference the same icon version');
    }
  }
  assert.ok(toolMark.includes(`favicon.svg' | relative_url }}?v=${iconVersion}"`));
  assert.ok(toolHeadContent.includes('editorial-tokens.css'), 'Standalone tools must share the editorial palette');
  assert.ok(toolHeadContent.includes('tool-theme.js'), 'tool-head.html must load shared tool-theme.js');

  const entries = fs.readdirSync(toolsDir, { withFileTypes: true });
  const toolFolders = entries.filter((e) => e.isDirectory()).map((e) => e.name);
  for (const folder of toolFolders) {
    const indexPath = path.join(toolsDir, folder, 'index.html');
    const html = fs.readFileSync(indexPath, 'utf8');
    assert.ok(html.includes('{% include tool-head.html %}'), `${folder}/index.html must include tool-head.html`);
    assert.ok(html.includes('{% include tool-theme-toggle.html %}'), `${folder}/index.html must include tool-theme-toggle.html`);
    assert.ok(html.includes('{% include tool-brand-mark.html'), `${folder}/index.html must include tool-brand-mark.html`);
  }
});
