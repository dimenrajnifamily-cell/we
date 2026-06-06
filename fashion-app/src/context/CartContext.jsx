import { createContext, useContext, useReducer, useEffect, useCallback, useState } from 'react';
import { useAuth } from './AuthContext';
import * as cartApi from '../lib/cart';

const CartContext = createContext(null);

// ── Local (guest) reducer ──────────────────────────────────────────────────
const localReducer = (state, action) => {
  switch (action.type) {
    case 'SET':
      return { ...state, items: action.payload };
    case 'ADD': {
      const key = i => `${i.id}-${i.selectedSize}`;
      const exists = state.items.find(i => key(i) === key(action.payload));
      if (exists) {
        return { ...state, items: state.items.map(i => key(i) === key(action.payload) ? { ...i, quantity: i.quantity + action.payload.quantity } : i) };
      }
      return { ...state, items: [...state.items, action.payload] };
    }
    case 'REMOVE':
      return { ...state, items: state.items.filter(i => !(i.id === action.id && i.selectedSize === action.selectedSize)) };
    case 'UPDATE':
      return {
        ...state,
        items: state.items
          .map(i => i.id === action.id && i.selectedSize === action.selectedSize ? { ...i, quantity: action.quantity } : i)
          .filter(i => i.quantity > 0),
      };
    case 'CLEAR':
      return { ...state, items: [] };
    default:
      return state;
  }
};

export function CartProvider({ children }) {
  const { user } = useAuth();
  const isLoggedIn = !!user;

  const [state, dispatch] = useReducer(localReducer, {
    items: JSON.parse(localStorage.getItem('cart_guest') || '[]'),
  });
  const [loading, setLoading] = useState(false);

  // ── Sync: load from backend when user logs in ──────────────────────────
  useEffect(() => {
    if (!isLoggedIn) {
      // Restore guest cart from localStorage
      const saved = JSON.parse(localStorage.getItem('cart_guest') || '[]');
      dispatch({ type: 'SET', payload: saved });
      return;
    }
    // Load from DB
    setLoading(true);
    cartApi.fetchCart()
      .then(items => dispatch({ type: 'SET', payload: items }))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isLoggedIn]);

  // ── Persist guest cart to localStorage ────────────────────────────────
  useEffect(() => {
    if (!isLoggedIn) {
      localStorage.setItem('cart_guest', JSON.stringify(state.items));
    }
  }, [state.items, isLoggedIn]);

  // ── Actions ───────────────────────────────────────────────────────────
  const addItem = useCallback(async (product, selectedSize, quantity = 1) => {
    if (isLoggedIn) {
      try {
        await cartApi.addToCart({ productId: product.id, selectedSize, quantity });
        const items = await cartApi.fetchCart();
        dispatch({ type: 'SET', payload: items });
      } catch (e) { console.error(e); }
    } else {
      dispatch({ type: 'ADD', payload: { ...product, selectedSize, quantity } });
    }
  }, [isLoggedIn]);

  const removeItem = useCallback(async (id, selectedSize) => {
    if (isLoggedIn) {
      const item = state.items.find(i => i.id === id && i.selectedSize === selectedSize);
      if (item?.cartItemId) {
        try {
          await cartApi.removeFromCart(item.cartItemId);
          dispatch({ type: 'REMOVE', id, selectedSize });
        } catch (e) { console.error(e); }
      }
    } else {
      dispatch({ type: 'REMOVE', id, selectedSize });
    }
  }, [isLoggedIn, state.items]);

  const updateQuantity = useCallback(async (id, selectedSize, quantity) => {
    if (isLoggedIn) {
      const item = state.items.find(i => i.id === id && i.selectedSize === selectedSize);
      if (item?.cartItemId) {
        try {
          await cartApi.updateCartItem(item.cartItemId, quantity);
          dispatch({ type: 'UPDATE', id, selectedSize, quantity });
        } catch (e) { console.error(e); }
      }
    } else {
      dispatch({ type: 'UPDATE', id, selectedSize, quantity });
    }
  }, [isLoggedIn, state.items]);

  const clearCart = useCallback(async () => {
    if (isLoggedIn) {
      try { await cartApi.clearCart(); } catch (e) { console.error(e); }
    }
    dispatch({ type: 'CLEAR' });
  }, [isLoggedIn]);

  const totalItems = state.items.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = state.items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items: state.items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice, loading }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
