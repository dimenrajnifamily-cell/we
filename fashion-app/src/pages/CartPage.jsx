import { Link } from 'react-router-dom';
import { Minus, Plus, X, ShoppingBag, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalItems, totalPrice } = useCart();

  const shipping = totalPrice >= 150 ? 0 : 12;
  const tax = totalPrice * 0.08;
  const orderTotal = totalPrice + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="pt-20 min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <ShoppingBag size={64} className="text-brand-gray-200 mb-6" />
        <h1 className="font-serif text-3xl font-medium mb-3">Your cart is empty</h1>
        <p className="text-brand-gray-400 mb-8">Looks like you haven't added anything yet.</p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/women" className="btn-primary">Shop Women</Link>
          <Link to="/men" className="btn-outline">Shop Men</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-serif text-3xl md:text-4xl font-medium mb-10">
          Shopping Cart <span className="text-brand-gray-400 text-2xl font-normal">({totalItems})</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Items */}
          <div className="lg:col-span-2">
            {/* Free shipping bar */}
            {totalPrice < 150 && (
              <div className="bg-brand-gray-50 p-4 mb-8">
                <p className="text-sm text-brand-gray-600">
                  Add <span className="font-medium">${(150 - totalPrice).toFixed(2)}</span> more for free shipping
                </p>
                <div className="mt-2 h-1 bg-brand-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-black rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((totalPrice / 150) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}
            {totalPrice >= 150 && (
              <div className="bg-green-50 border border-green-200 p-4 mb-8">
                <p className="text-sm text-green-700 font-medium">You qualify for free shipping!</p>
              </div>
            )}

            <AnimatePresence>
              {items.map(item => (
                <motion.div
                  key={`${item.id}-${item.selectedSize}`}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                  className="flex gap-5 py-6 border-b border-brand-gray-100"
                >
                  {/* Image */}
                  <Link to={`/product/${item.id}`} className="w-24 md:w-32 aspect-[3/4] flex-shrink-0 overflow-hidden bg-brand-gray-50">
                    <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                  </Link>

                  {/* Info */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-brand-gray-400 tracking-wider uppercase mb-1 capitalize">{item.subcategory}</p>
                        <Link to={`/product/${item.id}`} className="font-medium hover:text-brand-gray-600 transition-colors">{item.name}</Link>
                        <p className="text-sm text-brand-gray-400 mt-1">Size: {item.selectedSize}</p>
                      </div>
                      <button
                        onClick={() => removeItem(item.id, item.selectedSize)}
                        className="text-brand-gray-400 hover:text-brand-black transition-colors flex-shrink-0"
                        aria-label="Remove item"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      {/* Quantity */}
                      <div className="flex items-center border border-brand-gray-200">
                        <button
                          onClick={() => updateQuantity(item.id, item.selectedSize, item.quantity - 1)}
                          className="w-9 h-9 flex items-center justify-center hover:bg-brand-gray-50 transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-10 text-center text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.selectedSize, item.quantity + 1)}
                          className="w-9 h-9 flex items-center justify-center hover:bg-brand-gray-50 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      {/* Price */}
                      <div className="text-right">
                        <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                        {item.quantity > 1 && (
                          <p className="text-xs text-brand-gray-400">${item.price} each</p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-brand-gray-50 p-6 sticky top-24">
              <h2 className="font-medium text-lg mb-6 tracking-wide">Order Summary</h2>
              <div className="space-y-3 text-sm mb-6">
                <div className="flex justify-between">
                  <span className="text-brand-gray-500">Subtotal ({totalItems} items)</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-brand-gray-500">Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                    {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-brand-gray-500">Estimated Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>

              {/* Promo code */}
              <div className="flex gap-2 mb-6">
                <input
                  type="text"
                  placeholder="Promo code"
                  className="flex-1 input-field text-xs"
                />
                <button className="px-4 py-2 border border-brand-black text-xs font-medium tracking-wider uppercase hover:bg-brand-black hover:text-white transition-colors">
                  Apply
                </button>
              </div>

              <div className="flex justify-between font-medium text-base border-t border-brand-gray-200 pt-4 mb-6">
                <span>Total</span>
                <span>${orderTotal.toFixed(2)}</span>
              </div>

              <Link to="/checkout" className="btn-primary w-full flex items-center justify-center gap-3">
                Checkout <ArrowRight size={16} />
              </Link>
              <Link to="/women" className="mt-3 w-full flex items-center justify-center text-sm text-brand-gray-500 hover:text-brand-black transition-colors py-2">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
