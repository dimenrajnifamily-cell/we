import { supabase } from './supabase';
import { clearCart } from './cart';

/**
 * Place a new order from the current cart items.
 * @param {object} shipping  - Shipping address fields
 * @param {Array}  cartItems - Items from CartContext / fetchCart()
 * @param {object} totals    - { subtotal, shippingCost, tax, total }
 */
export async function placeOrder(shipping, cartItems, totals) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // 1. Create the order
  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .insert([{
      user_id:          user.id,
      status:           'confirmed',
      subtotal:         totals.subtotal,
      shipping_cost:    totals.shippingCost,
      tax:              totals.tax,
      total:            totals.total,
      shipping_name:    shipping.name,
      shipping_email:   shipping.email,
      shipping_phone:   shipping.phone,
      shipping_line1:   shipping.line1,
      shipping_line2:   shipping.line2 || null,
      shipping_city:    shipping.city,
      shipping_state:   shipping.state,
      shipping_zip:     shipping.zip,
      shipping_country: shipping.country || 'United States',
      payment_method:   'card',
      payment_status:   'paid',
    }])
    .select()
    .single();
  if (orderErr) throw orderErr;

  // 2. Insert order items
  const items = cartItems.map(item => ({
    order_id:      order.id,
    product_id:    item.id,
    product_name:  item.name,
    product_image: item.images?.[0] ?? null,
    selected_size: item.selectedSize,
    selected_color: item.selectedColor ?? null,
    quantity:      item.quantity,
    unit_price:    item.price,
    total_price:   item.price * item.quantity,
  }));
  const { error: itemsErr } = await supabase.from('order_items').insert(items);
  if (itemsErr) throw itemsErr;

  // 3. Insert initial status history entry
  await supabase.from('order_status_history').insert([{
    order_id: order.id,
    status:   'confirmed',
    note:     'Order placed successfully',
  }]);

  // 4. Clear the cart
  await clearCart();

  return order;
}

/** Fetch all orders for the current user */
export async function fetchOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id, status, total, subtotal, shipping_cost, tax,
      payment_status, created_at, updated_at,
      shipping_name, shipping_city, shipping_country,
      order_items (
        id, product_name, product_image, selected_size,
        quantity, unit_price, total_price
      )
    `)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/** Fetch a single order with full status history */
export async function fetchOrderById(orderId) {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*),
      order_status_history (id, status, note, created_at)
    `)
    .eq('id', orderId)
    .single();
  if (error) throw error;
  return data;
}

/** Upload a payment receipt/document */
export async function uploadPaymentDoc(file, orderId) {
  const ext  = file.name.split('.').pop();
  const path = `orders/${orderId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('payment-uploads').upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from('payment-uploads').getPublicUrl(path);
  return data.publicUrl;
}

// Status display helpers
export const ORDER_STATUS_STEPS = ['confirmed', 'processing', 'shipped', 'delivered'];

export const STATUS_LABELS = {
  pending:    'Pending',
  confirmed:  'Confirmed',
  processing: 'Processing',
  shipped:    'Shipped',
  delivered:  'Delivered',
  cancelled:  'Cancelled',
  refunded:   'Refunded',
};

export const STATUS_COLORS = {
  pending:    'bg-yellow-100 text-yellow-700',
  confirmed:  'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped:    'bg-orange-100 text-orange-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
  refunded:   'bg-gray-100 text-gray-600',
};
