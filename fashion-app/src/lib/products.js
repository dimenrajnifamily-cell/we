import { insforge } from './insforge';

export async function fetchProducts({ category, subcategory, isNew, isTrending, limit } = {}) {
  let q = insforge.database.from('products').select().eq('in_stock', true);
  if (category)    q = q.eq('category', category);
  if (subcategory) q = q.eq('subcategory', subcategory);
  if (isNew)       q = q.eq('is_new', true);
  if (isTrending)  q = q.eq('is_trending', true);
  if (limit)       q = q.limit(limit);
  q = q.order('created_at', { ascending: false });
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function fetchProductById(id) {
  const { data, error } = await insforge.database
    .from('products')
    .select()
    .eq('id', id)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchFeatured(limit = 4) {
  return fetchProducts({ isTrending: true, limit });
}

export async function fetchNewArrivals(limit = 4) {
  return fetchProducts({ isNew: true, limit });
}

export async function uploadProductImage(file, productId) {
  const { data, error } = await insforge.storage
    .from('product-images')
    .uploadAuto(file);
  if (error) throw new Error(error.message);
  return data.url;
}
