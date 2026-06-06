import { insforge } from './insforge';

export async function fetchCart() {
  const { data, error } = await insforge.database
    .from('cart_items')
    .select('*, product:products(*)')
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map(item => ({
    cartItemId:    item.id,
    quantity:      item.quantity,
    selectedSize:  item.selected_size,
    selectedColor: item.selected_color,
    ...normalizeProduct(item.product),
  }));
}

export async function addToCart({ productId, selectedSize, selectedColor = null, quantity = 1 }) {
  // Check for existing item
  const { data: existing } = await insforge.database
    .from('cart_items')
    .select('id, quantity')
    .eq('product_id', productId)
    .eq('selected_size', selectedSize)
    .maybeSingle();

  if (existing) {
    const { error } = await insforge.database
      .from('cart_items')
      .update({ quantity: existing.quantity + quantity })
      .eq('id', existing.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await insforge.database
      .from('cart_items')
      .insert([{ product_id: productId, selected_size: selectedSize, selected_color: selectedColor, quantity }]);
    if (error) throw new Error(error.message);
  }
}

export async function updateCartItem(cartItemId, quantity) {
  if (quantity <= 0) return removeFromCart(cartItemId);
  const { error } = await insforge.database
    .from('cart_items')
    .update({ quantity })
    .eq('id', cartItemId);
  if (error) throw new Error(error.message);
}

export async function removeFromCart(cartItemId) {
  const { error } = await insforge.database
    .from('cart_items')
    .delete()
    .eq('id', cartItemId);
  if (error) throw new Error(error.message);
}

export async function clearCart() {
  const { error } = await insforge.database
    .from('cart_items')
    .delete()
    .neq('id', 0);
  if (error) throw new Error(error.message);
}

function normalizeProduct(p) {
  if (!p) return {};
  return {
    id:            p.id,
    name:          p.name,
    category:      p.category,
    subcategory:   p.subcategory,
    price:         Number(p.price),
    originalPrice: p.original_price ? Number(p.original_price) : null,
    images:        p.images?.length ? p.images : [],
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
