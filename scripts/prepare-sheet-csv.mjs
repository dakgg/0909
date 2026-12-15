import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'csv-parse/sync';

const columns = {
  deals: ['id', 'product_id', 'seller_id', 'instagram_post_url', 'purchase_url', 'starts_at', 'ends_at'],
  products: ['id', 'name', 'brand', 'category'],
  sellers: ['id', 'name', 'instagram_handle', 'instagram_url'],
};
const mergedProductColumns = [...columns.products, ...columns.deals.slice(2)];

function readTable(directory, name, headers = [columns[name]]) {
  const path = join(directory, `${name}.csv`);
  if (!existsSync(path)) throw new Error(`Missing ${name}.csv. Check that the sheet has data rows.`);
  let matchedHeader;
  const rows = parse(readFileSync(path), {
    bom: true,
    skip_empty_lines: true,
    columns(header) {
      matchedHeader = headers.find((expected) =>
        expected.length === header.length && expected.every((column, index) => column === header[index]));
      if (!matchedHeader) throw new Error(`Unexpected columns in ${name}.csv.`);
      return matchedHeader;
    },
  });
  if (rows.length === 0) throw new Error(`No data rows in ${name}.csv.`);
  return { rows, header: matchedHeader };
}

function indexRows(name, rows) {
  const index = new Map();
  for (const row of rows) {
    if (!/^\d+$/.test(row.id) || Number(row.id) < 1 || Number(row.id) > 2147483647) {
      throw new Error(`Invalid ID in ${name}.csv: ${row.id}.`);
    }
    if (index.has(row.id)) throw new Error(`Duplicate ID in ${name}.csv: ${row.id}.`);
    index.set(row.id, row);
  }
  return index;
}

function writeTable(directory, name, rows) {
  const header = columns[name];
  const lines = rows.map((row) => header.map((column) => {
    const value = row[column];
    return /[,"\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
  }).join(','));
  writeFileSync(join(directory, `${name}.csv`), [header.join(','), ...lines, ''].join('\n'));
}

function prepareSheetCsv(directory) {
  const products = readTable(directory, 'products', [columns.products, mergedProductColumns]);
  const sellers = readTable(directory, 'sellers');
  const merged = products.header === mergedProductColumns;
  const dealRows = merged
    ? products.rows.map((row) => ({ ...row, product_id: row.id }))
    : readTable(directory, 'deals').rows;

  const productsById = indexRows('products', products.rows);
  const sellersById = indexRows('sellers', sellers.rows);
  for (const deal of indexRows('deals', dealRows).values()) {
    if (!productsById.get(deal.product_id)?.name) {
      throw new Error(`Deal ${deal.id} references an unknown or unnamed product: ${deal.product_id}.`);
    }
    if (!sellersById.get(deal.seller_id)?.name) {
      throw new Error(`Deal ${deal.id} references an unknown or unnamed seller: ${deal.seller_id}.`);
    }
  }

  if (merged) {
    writeTable(directory, 'deals', dealRows);
    writeTable(directory, 'products', products.rows);
  }
}

try {
  if (process.argv.length !== 3) throw new Error('Usage: node scripts/prepare-sheet-csv.mjs <staging-directory>');
  prepareSheetCsv(process.argv[2]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
