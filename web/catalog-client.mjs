import { cbc } from '@noble/ciphers/aes.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';
import { parse } from 'csv-parse/browser/esm/sync';
import { gunzipSync } from 'fflate';

const columns = {
  products: ['id,name,brand,category,seller_id,instagram_post_url,purchase_url,starts_at,ends_at'],
  sellers: ['id,name,instagram_handle,instagram_url'],
};
// Older snapshots can still have a separate table for deal schedules and links.
const previousDealsColumns = 'id,product_id,seller_id,instagram_post_url,purchase_url,starts_at,ends_at';
const previousPricedDealsColumns = previousDealsColumns + ',price_krw';
const previousColumns = {
  deals: [
    previousDealsColumns,
    previousPricedDealsColumns,
    previousPricedDealsColumns + ',verified_at',
    previousPricedDealsColumns + ',sold_out,verified_at',
  ],
  products: ['id,name,brand,category'],
  sellers: columns.sellers,
};
const hashPattern = /^[0-9a-f]{64}$/;
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

function base64Bytes(value) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

async function decompressTable(compressed) {
  if (typeof DecompressionStream === 'undefined') {
    return textDecoder.decode(gunzipSync(compressed));
  }
  const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).text();
}

function validateManifest(manifest) {
  if (!hashPattern.test(manifest?.hash) || !Number.isFinite(Date.parse(manifest.date))) {
    throw new Error('공구 데이터 버전 파일을 읽을 수 없어요.');
  }
  const snapshotColumns = Object.keys(manifest.sheets ?? {}).includes('deals') ? previousColumns : columns;
  for (const name of Object.keys(snapshotColumns)) {
    const entry = manifest.sheets?.[name];
    if (entry?.path !== name + '.dat' || !hashPattern.test(entry.hash)
      || !Number.isSafeInteger(entry.size) || entry.size <= 0) {
      throw new Error('공구 데이터 파일 정보가 올바르지 않아요.');
    }
  }
  return snapshotColumns;
}

async function decodeTable(name, entry, data, encryption, expectedHeaders) {
  if (typeof data !== 'string') throw new Error(name + '.dat 파일이 없어요.');
  const bytes = textEncoder.encode(data);
  if (bytes.length !== entry.size || bytesToHex(sha256(bytes)) !== entry.hash) {
    throw new Error(name + '.dat 파일의 해시가 일치하지 않아요.');
  }
  const decrypted = cbc(hexToBytes(encryption.key), hexToBytes(encryption.iv)).decrypt(base64Bytes(data));
  const compressed = base64Bytes(textDecoder.decode(decrypted));
  const csv = textDecoder.decode(base64Bytes(await decompressTable(compressed)));
  return parse(csv, {
    bom: true,
    skip_empty_lines: true,
    columns(header) {
      if (!expectedHeaders.includes(header.join(','))) throw new Error(name + '의 CSV 열이 일치하지 않아요.');
      return header;
    },
  });
}

function indexById(records) {
  const result = new Map();
  for (const record of records) {
    if (!record.id || result.has(record.id)) throw new Error('비어 있거나 중복된 데이터 ID가 있어요.');
    result.set(record.id, record);
  }
  return result;
}

function parseDate(value) {
  if (!value) return {};
  const match = /^(\d{4}-\d{2}-\d{2})(?:[ T]([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?)?$/.exec(value);
  const date = match?.[1];
  const timestamp = Date.parse(date);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) {
    throw new Error('공구 일정의 날짜가 올바르지 않아요.');
  }
  return { date, time: match[2] ? match[2] + ':' + match[3] : '' };
}

function optionalUrl(value) {
  if (!value) return '';
  const url = new URL(value);
  if (!['https:', 'http:'].includes(url.protocol)) throw new Error('공구 링크 주소가 올바르지 않아요.');
  return url.href;
}

// A bad profile link only drops the fallback button; it must not reject the whole catalog.
function profileUrl(value) {
  try {
    return optionalUrl(value);
  } catch {
    return '';
  }
}

function joinCatalog(tables) {
  const products = indexById(tables.products);
  const sellersById = indexById(tables.sellers.map((seller) => ({
    id: seller.id, name: seller.name, account: seller.instagram_handle.replace(/^@/, ''),
    instagramUrl: profileUrl(seller.instagram_url),
  })));
  const rows = tables.deals
    ? [...indexById(tables.deals).values()].map((row) => ({ ...products.get(row.product_id), ...row }))
    : [...products.values()];
  const deals = rows.map((row) => {
    const seller = sellersById.get(row.seller_id);
    if (!row.name || !seller?.name) throw new Error('공구에 연결된 상품이나 셀러가 없어요.');
    const start = parseDate(row.starts_at);
    const end = parseDate(row.ends_at);
    return {
      id: row.id, name: row.name, brand: row.brand, category: row.category,
      sellerId: seller.id, seller: seller.name, account: seller.account,
      starts: start.date, startsTime: start.time, ends: end.date, endsTime: end.time,
      purchaseUrl: optionalUrl(row.purchase_url),
      instagramUrl: optionalUrl(row.instagram_post_url),
      sellerInstagramUrl: seller.instagramUrl
        || (/^[\w.]+$/.test(seller.account) ? `https://www.instagram.com/${seller.account}/` : ''),
    };
  });
  return { deals, sellers: [...sellersById.values()] };
}

async function decodeSnapshot(snapshot, encryption) {
  const snapshotColumns = validateManifest(snapshot.manifest);
  const tables = await Promise.all(Object.entries(snapshotColumns).map(async ([name, expectedHeaders]) => [
    name, await decodeTable(name, snapshot.manifest.sheets[name], snapshot.files[name], encryption, expectedHeaders),
  ]));
  return joinCatalog(Object.fromEntries(tables));
}

async function request(url, options, readAs) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error('데이터 요청 실패 (' + response.status + ')');
  return response[readAs]();
}

// `showDeals.setDataStatus`, when present, receives the CDN check result for the menu's data info.
export async function loadCatalog(config, showDeals) {
  const setStatus = (state) => showDeals.setDataStatus?.({ state, at: new Date() });
  async function showSnapshot(snapshot, source) {
    const { deals, sellers } = await decodeSnapshot(snapshot, config.encryption);
    showDeals(deals, sellers, { date: snapshot.manifest.date, hash: snapshot.manifest.hash, source });
  }

  const baseline = { manifest: config.manifest, files: config.files };
  await showSnapshot(baseline, 'bundled');
  if (!config.versionUrl) {
    setStatus('off');
    return;
  }
  setStatus('checking');

  const versionUrl = new URL(config.versionUrl, window.location.href);
  const cacheKey = 'gonggumoah-catalog-v2:' + versionUrl.href;
  const previousCacheKey = 'gonggumoah-catalog-v1:' + versionUrl.href;
  let current = baseline;

  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey) ?? localStorage.getItem(previousCacheKey));
    if (cached && cached.manifest.hash !== current.manifest.hash
      && Date.parse(cached.manifest.date) >= Date.parse(baseline.manifest.date)) {
      await showSnapshot(cached, 'cached');
      current = cached;
    }
  } catch {
    // The bundled data remains available when browser storage cannot be used.
  }

  try {
    const manifest = await request(versionUrl, { cache: 'no-cache' }, 'json');
    const snapshotColumns = validateManifest(manifest);
    if (manifest.hash === current.manifest.hash) {
      setStatus('latest');
      return;
    }
    const directory = new URL(manifest.hash + '/', versionUrl);
    const files = await Promise.all(Object.keys(snapshotColumns).map(async (name) => {
      const entry = manifest.sheets[name];
      if (entry.hash === current.manifest.sheets[name]?.hash) return [name, current.files[name]];
      if (entry.hash === baseline.manifest.sheets[name]?.hash) return [name, baseline.files[name]];
      return [name, await request(new URL(entry.path, directory), {}, 'text')];
    }));
    const next = { manifest, files: Object.fromEntries(files) };
    await showSnapshot(next, 'cdn');
    setStatus('updated');
    try {
      localStorage.setItem(cacheKey, JSON.stringify(next));
    } catch {
      // Data can still be displayed if storing it fails.
    }
  } catch (error) {
    console.warn('CDN 공구 데이터 갱신을 건너뛰었어요.', error);
    setStatus('failed');
  }
}
