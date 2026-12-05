import { strToU8, zipSync } from 'fflate';
import { sources } from '../invitation/sources';

const ASSET_REFERENCE = /\.\/assets\/([A-Za-z0-9._-]+)/g;

const MIME_TYPES: Record<string, string> = {
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.otf': 'font/otf',
  '.mp3': 'audio/mpeg',
};

const SITE_FOLDER = 'dawat-e-nikah';

const README = `Dawat-e-Nikah - static wedding invitation (replica of yargatti-wedding.vercel.app)

Open index.html in any browser, or upload this folder to any static host
(Netlify, Vercel, GitHub Pages, cPanel, ...). No build step is needed.

Files
  index.html        page markup and all the wording - edit names, dates and venues here
  invitation.css    styles
  glass.js          liquid-glass lens on the header and language button
  languages.js      English / Urdu / Hindi / Kannada translations
  invitation.js     envelope intro, scroll reveals, music toggle
  assets/           images, fonts and the background melody
`;

type LoadedAsset = { bytes: Uint8Array; dataUri: string };

let assetCache: Promise<Map<string, LoadedAsset>> | null = null;

/** Every file under ./assets/ that the markup or the stylesheet refers to. */
export function listAssetNames(): string[] {
  const names = new Set<string>();
  for (const text of [sources.html, sources.css]) {
    for (const match of text.matchAll(ASSET_REFERENCE)) names.add(match[1]);
  }
  return [...names].sort();
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function loadAssets(): Promise<Map<string, LoadedAsset>> {
  assetCache ??= (async () => {
    const entries = await Promise.all(
      listAssetNames().map(async (name) => {
        const response = await fetch(`./assets/${name}`);
        if (!response.ok) throw new Error(`Could not load assets/${name} (HTTP ${response.status}).`);
        const bytes = new Uint8Array(await response.arrayBuffer());
        const extension = name.slice(name.lastIndexOf('.'));
        const mime = MIME_TYPES[extension] ?? 'application/octet-stream';
        return [name, { bytes, dataUri: `data:${mime};base64,${toBase64(bytes)}` }] as const;
      }),
    );
    return new Map(entries);
  })().catch((error: unknown) => {
    assetCache = null;
    throw error;
  });
  return assetCache;
}

/**
 * The whole site as one HTML file: styles and scripts are inlined and every
 * asset becomes a data URI, so the file works on its own from any host.
 */
export async function buildSingleFileHtml(): Promise<string> {
  const assets = await loadAssets();
  const inlineAssets = (text: string) =>
    text.replace(ASSET_REFERENCE, (reference, name: string) => assets.get(name)?.dataUri ?? reference);

  const scripts = sources.scripts
    .map(({ code }) => `<script>\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>`)
    .join('\n');

  const html = sources.html
    .replace(
      /[ \t]*<link rel="stylesheet" href="\.\/invitation\.css[^"]*">\n?/,
      () => `<style>\n${inlineAssets(sources.css)}\n</style>\n`,
    )
    // The deferred scripts move to the end of <body> so the DOM exists when they run.
    .replace(/[ \t]*<script src="\.\/(?:glass|languages|invitation)\.js[^"]*" defer><\/script>\n?/g, '');

  return inlineAssets(html).replace('</body>', () => `${scripts}\n</body>`);
}

/** The editable multi-file site: index.html, the three scripts, the stylesheet and assets/. */
export async function buildSiteZip(): Promise<Uint8Array> {
  const assets = await loadAssets();
  const text = { level: 6 as const };
  const files: Record<string, [Uint8Array, { level: 0 | 6 }]> = {
    [`${SITE_FOLDER}/index.html`]: [strToU8(sources.html), text],
    [`${SITE_FOLDER}/invitation.css`]: [strToU8(sources.css), text],
    [`${SITE_FOLDER}/README.txt`]: [strToU8(README), text],
  };
  for (const { name, code } of sources.scripts) {
    files[`${SITE_FOLDER}/${name}`] = [strToU8(code), text];
  }
  // Images, fonts and audio are already compressed, so they are stored as they are.
  for (const [name, asset] of assets) {
    files[`${SITE_FOLDER}/assets/${name}`] = [asset.bytes, { level: 0 }];
  }
  return zipSync(files);
}

export function downloadFile(content: Uint8Array | string, filename: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content as BlobPart], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
