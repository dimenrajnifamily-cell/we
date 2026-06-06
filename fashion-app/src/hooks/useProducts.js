import { useState, useEffect } from 'react';
import { fetchProducts, fetchProductById, fetchFeatured, fetchNewArrivals } from '../lib/products';
import {
  products as localProducts,
  getProductById as localGetById,
  getFeaturedProducts as localFeatured,
  getNewArrivals as localNew,
  getProductsByCategory as localByCategory,
} from '../data/products';

/** Normalize a DB product row to match the local data shape */
function normalize(p) {
  if (!p) return null;
  return {
    id:            p.id,
    name:          p.name,
    category:      p.category,
    subcategory:   p.subcategory,
    price:         Number(p.price),
    originalPrice: p.original_price ? Number(p.original_price) : null,
    images:        p.images?.length ? p.images : ['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&q=80'],
    sizes:         p.sizes || [],
    colors:        p.colors || [],
    description:   p.description || '',
    badge:         p.badge || null,
    isNew:         p.is_new || false,
    isTrending:    p.is_trending || false,
    rating:        Number(p.rating) || 0,
    reviews:       p.reviews_count || 0,
  };
}

export function useProductList({ category, subcategory, isNew, isTrending, limit } = {}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchProducts({ category, subcategory, isNew, isTrending, limit })
      .then(rows => setProducts(rows.map(normalize)))
      .catch(err => {
        console.warn('[useProducts] DB fetch failed, using local data:', err.message);
        // Fallback to local data
        let local = category ? localByCategory(category) : localProducts;
        if (isNew)      local = local.filter(p => p.isNew);
        if (isTrending) local = local.filter(p => p.isTrending);
        if (limit)      local = local.slice(0, limit);
        setProducts(local);
        setError(err);
      })
      .finally(() => setLoading(false));
  }, [category, subcategory, isNew, isTrending, limit]);

  return { products, loading, error };
}

export function useProduct(id) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchProductById(id)
      .then(row => setProduct(normalize(row)))
      .catch(err => {
        console.warn('[useProduct] DB fetch failed, using local data:', err.message);
        setProduct(localGetById(id) || null);
        setError(err);
      })
      .finally(() => setLoading(false));
  }, [id]);

  return { product, loading, error };
}

export function useFeatured(limit = 4) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    fetchFeatured(limit)
      .then(rows => setProducts(rows.map(normalize)))
      .catch(() => setProducts(localFeatured()))
      .finally(() => setLoading(false));
  }, [limit]);

  return { products, loading };
}

export function useNewArrivals(limit = 4) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    fetchNewArrivals(limit)
      .then(rows => setProducts(rows.map(normalize)))
      .catch(() => setProducts(localNew()))
      .finally(() => setLoading(false));
  }, [limit]);

  return { products, loading };
}
