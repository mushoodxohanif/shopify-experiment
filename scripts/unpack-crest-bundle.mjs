#!/usr/bin/env node
/**
 * Unpack Crest bundled HTML into Shopify theme assets.
 *
 * Reads __bundler/manifest, __bundler/template, and __bundler/ext_resources
 * from the standalone HTML export and writes:
 *   - assets/crest-*          (images, fonts — flat, no subfolders)
 *   - assets/crest-base.css     (fonts + component styles)
 *   - assets/crest-theme.js     (vanilla JS, no React/Tweaks)
 *   - snippets/crest-svg-renders.liquid
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const HTML_FILE = path.join(ROOT, 'Crest Tri-Proof Product Page (standalone).html');

const ASSETS_DIR = path.join(ROOT, 'assets');
const SNIPPETS_DIR = path.join(ROOT, 'snippets');

/** UUID → friendly filename for binary assets */
const ASSET_NAMES = {
  '50d10a0f-626f-402f-a093-e0bdc92e8993': 'crest-logo.png',
  '9f8b6a70-cabb-439a-96a3-6bb825218d0a': 'app-production-halls.jpg',
  '1a9f4b7a-6f2d-425a-b0ec-145e3e2e180a': 'app-warehouses.jpg',
  'c424274a-e8a3-4abf-89cb-5ee76cb9d82b': 'app-bottling.jpg',
  '556e3065-4d45-4253-a235-1313ae6eb849': 'app-food-processing.jpg',
  '5ce98042-c6df-4f4f-8f12-78947ba43ff6': 'app-textile.jpg',
  '3f260a96-5043-45bc-8894-3162e8f9ae0a': 'results-lotte-akhtar.jpg',
  'b70e9cdb-7375-4b3f-943e-fd1df7dc39cc': 'hanken-grotesk-cyrillic-ext.woff2',
  '91c24b33-1e20-4f44-a8fc-4412a2448948': 'hanken-grotesk-vietnamese.woff2',
  'f8edc217-2c1c-468a-b884-d31db91e6a53': 'hanken-grotesk-latin-ext.woff2',
  '02bae210-97b9-4d3a-8c47-67705f6bb901': 'hanken-grotesk-latin.woff2',
};

/** Bundled CDN scripts dropped from theme output */
const DROPPED_JS_UUIDS = new Set([
  '4a2f34e2-d803-4bf2-98e1-8526992408ec', // runtime loader
  '8c668005-d67e-44d0-ae8f-8e7021e916b6', // React
  'dacaf6e9-457a-4594-9eff-265507ab5dcd', // Babel
  'cb27de2c-05ed-4f4e-bba9-cf007de7bba5', // Tweaks panel JSX
]);

function readBundleScript(html, type) {
  const re = new RegExp(
    `<script type="${type.replace('/', '\\/')}">\\s*([\\s\\S]*?)\\s*</script>`
  );
  const match = html.match(re);
  if (!match) throw new Error(`Missing <script type="${type}">`);
  return match[1];
}

function decodeAsset(entry) {
  const bytes = Buffer.from(entry.data, 'base64');
  if (!entry.compressed) return bytes;
  return zlib.gunzipSync(bytes);
}

function extensionForMime(mime) {
  const map = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'font/woff2': '.woff2',
    'text/javascript': '.js',
    'text/jsx': '.jsx',
  };
  return map[mime] || '';
}

function extractStyleBlocks(template) {
  return [...template.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
}

function extractInlineScript(template) {
  const scripts = [...template.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)];
  const inline = scripts.find(([, attrs, body]) => !/src=/i.test(attrs) && body.trim().length > 0);
  if (!inline) throw new Error('No inline script found in template');
  return inline[2];
}

function splitSvgAndThemeJs(inlineScript) {
  const svgStart = inlineScript.indexOf('const SVG');
  if (svgStart === -1) throw new Error('SVG block not found in inline script');

  const svgOpenBrace = inlineScript.indexOf('{', svgStart);
  let depth = 0;
  let svgEnd = -1;
  for (let i = svgOpenBrace; i < inlineScript.length; i++) {
    const ch = inlineScript[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        svgEnd = i + 1;
        break;
      }
    }
  }
  if (svgEnd === -1) throw new Error('Could not find end of SVG object');

  let svgBlock = inlineScript.slice(svgStart, svgEnd).trim();
  if (!svgBlock.endsWith(';')) svgBlock += ';';

  let themeJs = inlineScript.slice(svgEnd).trim();
  if (themeJs.startsWith(';')) themeJs = themeJs.slice(1).trim();

  // Drop Tweaks panel hooks
  themeJs = themeJs.replace(
    /\n\/\* expose hooks for Tweaks panel \*\/[\s\S]*?window\.__crest\s*=\s*\{[\s\S]*?\};\n?/,
    '\n'
  );

  return { svgBlock, themeJs };
}

function crestAssetName(filename) {
  return filename.startsWith('crest-') ? filename : `crest-${filename}`;
}

function rewriteFontUrls(css, uuidToFilename) {
  let out = css;
  for (const [uuid, filename] of Object.entries(uuidToFilename)) {
    out = out.split(uuid).join(crestAssetName(filename));
  }
  return out;
}

function buildSvgSnippet(svgBlock) {
  return `{%- comment -%} Crest product SVG renders — gallery, thumbs, compare, related {%- endcomment -%}
<script>
${svgBlock}
</script>
`;
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function main() {
  if (!fs.existsSync(HTML_FILE)) {
    console.error(`Bundle not found: ${HTML_FILE}`);
    process.exit(1);
  }

  const html = fs.readFileSync(HTML_FILE, 'utf8');
  const manifest = JSON.parse(readBundleScript(html, '__bundler/manifest'));
  const template = JSON.parse(readBundleScript(html, '__bundler/template'));
  // ext_resources is present but empty in this bundle; parsed for forward compatibility
  JSON.parse(readBundleScript(html, '__bundler/ext_resources'));

  ensureDir(ASSETS_DIR);
  ensureDir(SNIPPETS_DIR);

  const uuidToFilename = { ...ASSET_NAMES };
  const written = [];

  for (const [uuid, entry] of Object.entries(manifest)) {
    if (DROPPED_JS_UUIDS.has(uuid)) {
      console.log(`  skip (dropped): ${uuid} (${entry.mime})`);
      continue;
    }

    const bytes = decodeAsset(entry);
    const filename =
      uuidToFilename[uuid] ||
      `${uuid}${extensionForMime(entry.mime) || '.bin'}`;

    if (!uuidToFilename[uuid]) uuidToFilename[uuid] = filename;

    const assetName = crestAssetName(filename);
    const outPath = path.join(ASSETS_DIR, assetName);
    fs.writeFileSync(outPath, bytes);
    written.push({ uuid, filename: assetName, bytes: bytes.length, mime: entry.mime });
    console.log(`  wrote assets/${assetName} (${bytes.length} bytes)`);
  }

  const [fontCss, componentCss] = extractStyleBlocks(template);
  const crestBaseCss = rewriteFontUrls(`${fontCss.trim()}\n\n${componentCss.trim()}\n`, uuidToFilename);
  fs.writeFileSync(path.join(ASSETS_DIR, 'crest-base.css'), crestBaseCss);
  console.log(`  wrote assets/crest-base.css (${crestBaseCss.length} chars)`);

  const inlineScript = extractInlineScript(template);
  const { svgBlock, themeJs } = splitSvgAndThemeJs(inlineScript);

  const themeJsWrapped = `/**
 * Crest theme interactions — extracted from bundled HTML.
 * Requires crest-svg-renders.liquid (defines global SVG).
 */
(function () {
  'use strict';

${themeJs.split('\n').map((line) => (line ? `  ${line}` : '')).join('\n')}
})();
`;
  fs.writeFileSync(path.join(ASSETS_DIR, 'crest-theme.js'), themeJsWrapped);
  console.log(`  wrote assets/crest-theme.js (${themeJsWrapped.length} chars)`);

  const svgSnippet = buildSvgSnippet(svgBlock);
  fs.writeFileSync(path.join(SNIPPETS_DIR, 'crest-svg-renders.liquid'), svgSnippet);
  console.log(`  wrote snippets/crest-svg-renders.liquid (${svgSnippet.length} chars)`);

  console.log(`\nDone — ${written.length} binary assets, CSS, JS, and SVG snippet extracted.`);
}

main();
