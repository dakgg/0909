import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import icon from '../docs/design/app-icon/icon-192.png';
import Catalog from './catalog';

export default function Page() {
  const root = process.cwd();
  const source = readFileSync(join(root, 'docs/design/favorites-calendar.html'), 'utf8');
  const markup = source.match(/<body>([\s\S]+?)<script src="retention-analytics.js">/)?.[1]
    ?.replace('src="app-icon/icon-192.png"', `src="${icon.src}"`);
  if (!markup) throw new Error('Missing catalog screen markup.');

  const publicData = join(root, 'public/data');
  const manifest = JSON.parse(readFileSync(join(publicData, 'version.txt'), 'utf8'));
  const files = Object.fromEntries(Object.entries(manifest.sheets).map(([name, { path }]) => [
    name, readFileSync(join(publicData, manifest.hash, path), 'utf8'),
  ]));
  const key = process.env.SHEET_CSV_AES_KEY;
  const iv = process.env.SHEET_CSV_AES_IV;
  const encryption = key !== undefined || iv !== undefined
    ? { key, iv }
    : JSON.parse(readFileSync(join(root, 'env/web-data-encryption.json'), 'utf8'));
  const versionUrl = process.env.GONGGUMOAH_CDN_VERSION_URL?.trim() || '';
  return <Catalog markup={markup} config={{ manifest, files, encryption, versionUrl }} />;
}
