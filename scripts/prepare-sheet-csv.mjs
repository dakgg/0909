import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'csv-parse/sync';

const columns = {
  deals: ['id', 'product_id', 'seller_id', 'instagram_post_url', 'purchase_url', 'starts_at', 'ends_at'],
  products: ['id', 'name', 'brand', 'category'],
  sellers: ['id', 'name', 'instagram_handle', 'instagram_url'],
};
const sheetProductColumns = [...columns.products, ...columns.deals.slice(2)];

function readTable(directory, name, expectedHeader) {
  const path = join(directory, `${name}.csv`);
  if (!existsSync(path)) throw new Error(`Missing ${name}.csv. Check that the sheet has data rows.`);
  const rows = parse(readFileSync(path), {
    bom: true,
    skip_empty_lines: true,
    columns(header) {
      if (header.length !== expectedHeader.length || expectedHeader.some((column, index) => column !== header[index])) {
        throw new Error(`Unexpected columns in ${name}.csv.`);
      }
      return header;
    },
  });
  if (rows.length === 0) throw new Error(`No data rows in ${name}.csv.`);
  return rows;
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
  const products = readTable(directory, 'products', sheetProductColumns);
  const sellers = readTable(directory, 'sellers', columns.sellers);
  indexRows('products', products);
  const sellersById = indexRows('sellers', sellers);
  for (const product of products) {
    if (!product.name) throw new Error(`Product ${product.id} has no name.`);
    if (!sellersById.get(product.seller_id)?.name) {
      throw new Error(`Deal ${product.id} references an unknown or unnamed seller: ${product.seller_id}.`);
    }
  }

  const deals = products.map((row) => ({ ...row, product_id: row.id }));
  writeTable(directory, 'deals', deals);
  writeTable(directory, 'products', products);
}

try {
  if (process.argv.length !== 3) throw new Error('Usage: node scripts/prepare-sheet-csv.mjs <staging-directory>');
  prepareSheetCsv(process.argv[2]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
