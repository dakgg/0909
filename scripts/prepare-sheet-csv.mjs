import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'csv-parse/sync';
import { parseProductOrder, parseSellerOfficial, productHeader, sellerHeader } from '../web/catalog-schema.mjs';

const columns = {
  products: productHeader.split(','),
  sellers: sellerHeader.split(','),
};

function readTable(directory, name) {
  const path = join(directory, `${name}.csv`);
  if (!existsSync(path)) throw new Error(`Missing ${name}.csv. Check that the sheet has data rows.`);
  const expectedHeader = columns[name];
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

export function validateSheetCsv(directory) {
  const products = readTable(directory, 'products');
  const sellers = readTable(directory, 'sellers');
  indexRows('products', products);
  const sellersById = indexRows('sellers', sellers);
  for (const seller of sellers) parseSellerOfficial(seller.official, seller.id);
  for (const product of products) {
    if (!product.name) throw new Error(`Product ${product.id} has no name.`);
    parseProductOrder(product.order, product.id);
    if (!sellersById.get(product.seller_id)?.name) {
      throw new Error(`Deal ${product.id} references an unknown or unnamed seller: ${product.seller_id}.`);
    }
  }
}

const entry = process.argv[1];
if (entry && existsSync(entry) && realpathSync(entry) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length !== 3) throw new Error('Usage: node scripts/prepare-sheet-csv.mjs <staging-directory>');
    validateSheetCsv(process.argv[2]);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
