import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const directory = new URL('../public/data/', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('version.txt', directory), 'utf8'));
const files = Object.fromEntries(Object.entries(manifest.sheets).map(([name, { path }]) => [
  name, readFileSync(new URL(`${manifest.hash}/${path}`, directory), 'utf8'),
]));
const key = process.env.SHEET_CSV_AES_KEY;
const iv = process.env.SHEET_CSV_AES_IV;
const encryption = key !== undefined || iv !== undefined
  ? { key, iv }
  : JSON.parse(readFileSync(new URL('../env/web-data-encryption.json', import.meta.url), 'utf8'));
const versionUrl = process.env.GONGGUMOAH_CDN_VERSION_URL?.trim() || '';

const generated = new URL('../src/generated/', import.meta.url);
mkdirSync(generated, { recursive: true });
const temp = fileURLToPath(new URL(`catalog-${process.pid}.json`, generated));
writeFileSync(temp, JSON.stringify({ manifest, files, encryption, versionUrl }) + '\n');
renameSync(temp, new URL('catalog.json', generated));
