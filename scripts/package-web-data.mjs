#!/usr/bin/env node

import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const input = join(root, 'data');
const output = join(root, 'public', 'data');
const envDirectory = join(root, 'env');
const lock = join(input, '.sync');
const tables = {
  deals: 'id,product_id,seller_id,instagram_post_url,purchase_url,starts_at,ends_at,price_krw,sold_out,verified_at',
  products: 'id,name,brand,category',
  sellers: 'id,name,instagram_handle,instagram_url',
};

function readEncryptionConfig() {
  const key = process.env.SHEET_CSV_AES_KEY;
  const iv = process.env.SHEET_CSV_AES_IV;
  if (key !== undefined || iv !== undefined) {
    if (!/^[a-f\d]{32}$/i.test(key ?? '') || !/^[a-f\d]{32}$/i.test(iv ?? '')) {
      throw new Error('Set both SHEET_CSV_AES_KEY and SHEET_CSV_AES_IV to 32 hexadecimal characters.');
    }
    return { key, iv };
  }

  const configFile = join(envDirectory, 'web-data-encryption.json');
  if (!existsSync(configFile)) {
    const config = { key: randomBytes(16).toString('hex'), iv: randomBytes(16).toString('hex') };
    writeFileSync(configFile, JSON.stringify(config) + '\n', { mode: 0o600, flag: 'wx' });
  }
  return JSON.parse(readFileSync(configFile, 'utf8'));
}

function copyCsvFiles(destination) {
  mkdirSync(destination);
  for (const [name, expectedHeader] of Object.entries(tables)) {
    const file = join(input, `${name}.csv`);
    const [header] = readFileSync(file, 'utf8').split(/\r?\n/);
    if (header !== expectedHeader) throw new Error(`Unexpected columns in data/${name}.csv.`);
    copyFileSync(file, join(destination, `${name}.csv`));
  }
}

function publishPackage(packageDirectory) {
  const manifest = JSON.parse(readFileSync(join(packageDirectory, 'version.txt'), 'utf8'));
  if (!/^[a-f\d]{64}$/.test(manifest.hash)) throw new Error('Invalid SheetEncryptor package hash.');
  for (const name of Object.keys(tables)) {
    const entry = manifest.sheets[name];
    const file = join(packageDirectory, `${name}.dat`);
    const bytes = readFileSync(file);
    const hash = createHash('sha256').update(bytes).digest('hex');
    if (entry.path !== `${name}.dat` || entry.size !== bytes.length || entry.hash !== hash) {
      throw new Error(`SheetEncryptor metadata does not match ${name}.dat.`);
    }
  }

  mkdirSync(output, { recursive: true });
  const release = join(output, manifest.hash);
  if (!existsSync(release)) renameSync(packageDirectory, release);

  const versionFile = join(output, 'version.txt');
  const releaseVersion = join(release, 'version.txt');
  if (!existsSync(versionFile) || !readFileSync(versionFile).equals(readFileSync(releaseVersion))) {
    const stagedVersion = `${packageDirectory}.version.txt`;
    copyFileSync(releaseVersion, stagedVersion);
    renameSync(stagedVersion, versionFile);
  }
}

function packageWebData() {
  mkdirSync(lock);
  let workspace;
  try {
    mkdirSync(envDirectory, { recursive: true });
    workspace = mkdtempSync(join(envDirectory, '.web-data-'));
    const csvDirectory = join(workspace, 'csv');
    const packageDirectory = join(workspace, 'package');
    copyCsvFiles(csvDirectory);
    const { key, iv } = readEncryptionConfig();
    const project = join(root, 'SheetLoader', 'SheetEncryptor', 'SheetEncryptor.csproj');
    const result = spawnSync('dotnet', ['run', '--project', project, '--', csvDirectory, packageDirectory], {
      env: { ...process.env, SHEET_CSV_AES_KEY: key, SHEET_CSV_AES_IV: iv },
      encoding: 'utf8',
    });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(result.stderr.trim() || result.stdout.trim() || 'SheetEncryptor failed.');
    publishPackage(packageDirectory);
    console.log(`Web data package: ${output}`);
  } finally {
    if (workspace) rmSync(workspace, { recursive: true, force: true });
    rmdirSync(lock);
  }
}

try {
  if (process.argv.length !== 2) throw new Error('Usage: ./scripts/package-web-data.mjs');
  packageWebData();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
