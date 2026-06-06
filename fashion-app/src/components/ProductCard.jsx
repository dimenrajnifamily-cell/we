import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product, className = '', index = 0 }) {
  const [wishlist, setWishlist] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, product.sizes[0], 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <Link to={`/product/${product.id}`} className={`product-card group block ${className}`}>
        {/* ── Image container ── */}
        <div
          className="product-image-wrap aspect-[3/4] mb-4 shadow-card group-hover:shadow-card-hover transition-shadow duration-500"
          onMouseEnter={() => product.images[1] && setImgIdx(1)}
          onMouseLeave={() => setImgIdx(0)}
        >
          {/* Main image */}
          <img
            src={product.images[imgIdx]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-premium group-hover:scale-[1.06]"
          />

          {/* Gradient overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Badges */}
          {product.badge === 'Sale' && discount && (
            <span className="badge-sale">-{discount}%</span>
          )}
          {product.badge === 'New' && (
            <span className="badge-new">New</span>
          )}

          {/* Wishlist button */}
          <motion.button
            onClick={e => { e.preventDefault(); e.stopPropagation(); setWishlist(w => !w); }}
            whileTap={{ scale: 0.85 }}
            className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white"
            aria-label="Add to wishlist"
          >
            <Heart
              size={15}
              className={`transition-all duration-200 ${wishlist ? 'fill-red-500 text-red-500 scale-110' : 'text-brand-gray-600'}`}
            />
          </motion.button>

          {/* Quick view button */}
          <motion.div
            className="absolute top-3 right-14 opacity-0 group-hover:opacity-100 transition-all duration-300"
          >
            <div className="w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:bg-white">
              <Eye size={15} className="text-brand-gray-600" />
            </div>
          </motion.div>

          {/* Quick add bar */}
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-400 ease-premium">
            <button
              onClick={handleQuickAdd}
              className={`w-full py-3.5 text-[10px] tracking-[0.2em] uppercase font-semibold flex items-center justify-center gap-2 transition-all duration-300 ${
                added
                  ? 'bg-green-600 text-white'
                  : 'bg-brand-black text-white hover:bg-brand-gray-700'
              }`}
            >
              <ShoppingBag size={13} />
              {added ? 'Added!' : 'Quick Add'}
            </button>
          </div>
        </div>

        {/* ── Product info ── */}
        <div className="space-y-1.5 px-0.5">
          <p className="text-[10px] text-brand-accent tracking-[0.2em] uppercase font-semibold">{product.subcategory}</p>
          <h3 className="text-sm font-medium text-brand-black group-hover:text-brand-gray-600 transition-colors duration-200 leading-snug">
            {product.name}
          </h3>

          {/* Price row */}
          <div className="flex items-center gap-2 pt-0.5">
            <span className="text-sm font-semibold text-brand-black">${product.price}</span>
            {product.originalPrice && (
              <span className="text-xs text-brand-gray-400 line-through">${product.originalPrice}</span>
            )}
            {discount && (
              <span className="text-[10px] text-red-500 font-semibold ml-auto">-{discount}%</span>
            )}
          </div>

          {/* Color swatches */}
          <div className="flex items-center gap-2 pt-1">
            {product.colors.slice(0, 3).map((color, i) => (
              <span
                key={color}
                className="text-[10px] text-brand-gray-400 tracking-wide"
              >
                {color}{i < Math.min(product.colors.length, 3) - 1 ? ' ·' : ''}
              </span>
            ))}
            {product.colors.length > 3 && (
              <span className="text-[10px] text-brand-gray-400">+{product.colors.length - 3}</span>
            )}
          </div>

          {/* Rating dots */}
          <div className="flex items-center gap-1 pt-0.5">
            {[1,2,3,4,5].map(i => (
              <div
                key={i}
                className={`w-1.5 h-1.5 rounded-full ${i <= Math.round(product.rating) ? 'bg-brand-accent' : 'bg-brand-gray-200'}`}
              />
            ))}
            <span className="text-[10px] text-brand-gray-400 ml-1">({product.reviews})</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
