export const previousProductHeader = 'id,name,brand,category,seller_id,instagram_post_url,purchase_url,starts_at,ends_at';
export const productHeader = previousProductHeader + ',order';
export const previousSellerHeader = 'id,name,instagram_handle,instagram_url';
export const sellerHeader = previousSellerHeader + ',official';

export function parseProductOrder(value, id) {
  if (value === undefined || value === '') return undefined;
  const order = Number(value);
  if (!/^\d+$/.test(value) || order < 1 || order > 2147483647) {
    throw new Error(`Invalid order for product ${id}: ${value}.`);
  }
  return order;
}

export function parseSellerOfficial(value, id) {
  if (value === undefined || value === '') return undefined;
  const normalized = value.toLowerCase();
  if (normalized === 'true') return true;
  if (normalized === 'false') return false;
  throw new Error(`Invalid official value for seller ${id}: ${value}.`);
}
