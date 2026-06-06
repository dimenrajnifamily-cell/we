import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star, ChevronDown, Truck, RotateCcw, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useProduct, useProductList } from '../hooks/useProducts';
import ProductCard from '../components/ProductCard';

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={14}
          className={i <= Math.round(rating) ? 'fill-brand-black text-brand-black' : 'text-brand-gray-200'}
        />
      ))}
    </div>
  );
}

function AccordionItem({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-brand-gray-100">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-4 text-sm font-medium tracking-wider uppercase"
      >
        {title}
        <ChevronDown size={16} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="pb-4 text-sm text-brand-gray-500 leading-relaxed">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const { product, loading } = useProduct(id);
  const { products: related } = useProductList({ category: product?.category });
  const { addItem } = useCart();

  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [wishlist, setWishlist] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [sizeError, setSizeError] = useState(false);

  if (loading) {
    return (
      <div className="pt-32 flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-brand-black border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pt-32 text-center min-h-screen">
        <p className="text-brand-gray-400 text-lg mb-4">Product not found</p>
        <Link to="/" className="btn-primary inline-block">Back to Home</Link>
      </div>
    );
  }

  const relatedProducts = (related || []).filter(p => p.id !== product.id).slice(0, 4);

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError(true);
      setTimeout(() => setSizeError(false), 2000);
      return;
    }
    addItem(product, selectedSize);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <div className="pt-20 min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex items-center gap-2 text-xs text-brand-gray-400">
          <Link to="/" className="hover:text-brand-black transition-colors">Home</Link>
          <span>/</span>
          <Link to={`/${product.category}`} className="hover:text-brand-black transition-colors capitalize">{product.category}</Link>
          <span>/</span>
          <span className="text-brand-black">{product.name}</span>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Images */}
          <div className="flex gap-4">
            {/* Thumbnails */}
            <div className="hidden md:flex flex-col gap-3 w-20">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImg(i)}
                  className={`aspect-square overflow-hidden border-2 transition-colors ${selectedImg === i ? 'border-brand-black' : 'border-transparent'}`}
                >
                  <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            {/* Main image */}
            <div className="flex-1">
              <div className="aspect-[3/4] overflow-hidden bg-brand-gray-50 relative">
                <motion.img
                  key={selectedImg}
                  src={product.images[selectedImg]}
                  alt={product.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4 }}
                  className="w-full h-full object-cover"
                />
                {product.badge === 'Sale' && <span className="badge-sale">{product.badge}</span>}
                {product.badge === 'New' && <span className="badge">{product.badge}</span>}
                {discount && (
                  <span className="absolute top-3 right-3 bg-red-600 text-white text-xs px-2 py-1 font-medium">
                    -{discount}%
                  </span>
                )}
              </div>
              {/* Mobile thumbnails */}
              <div className="flex md:hidden gap-2 mt-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImg(i)}
                    className={`w-16 aspect-square overflow-hidden border-2 transition-colors ${selectedImg === i ? 'border-brand-black' : 'border-transparent'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <p className="text-xs text-brand-gray-400 tracking-widest uppercase mb-2 capitalize">{product.subcategory}</p>
            <h1 className="font-serif text-3xl md:text-4xl font-medium mb-4">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-6">
              <StarRating rating={product.rating} />
              <span className="text-sm text-brand-gray-400">{product.rating} ({product.reviews} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mb-8">
              <span className="text-2xl font-medium">${product.price}</span>
              {product.originalPrice && (
                <>
                  <span className="text-lg text-brand-gray-400 line-through">${product.originalPrice}</span>
                  <span className="text-red-600 text-sm font-medium">Save {discount}%</span>
                </>
              )}
            </div>

            {/* Color */}
            <div className="mb-6">
              <p className="text-xs tracking-widest uppercase font-medium mb-3">
                Color: <span className="font-normal text-brand-gray-500">{selectedColor || 'Select'}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 text-xs border transition-colors ${
                      selectedColor === color
                        ? 'border-brand-black bg-brand-black text-white'
                        : 'border-brand-gray-200 hover:border-brand-black'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <p className={`text-xs tracking-widest uppercase font-medium ${sizeError ? 'text-red-500' : ''}`}>
                  {sizeError ? 'Please select a size' : `Size: ${selectedSize || 'Select'}`}
                </p>
                <button className="text-xs text-brand-gray-400 underline hover:text-brand-black transition-colors">
                  Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => { setSelectedSize(size); setSizeError(false); }}
                    className={`min-w-[48px] h-12 px-3 text-sm border transition-all duration-200 ${
                      selectedSize === size
                        ? 'border-brand-black bg-brand-black text-white'
                        : 'border-brand-gray-200 hover:border-brand-black'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={handleAddToCart}
                className={`flex-1 flex items-center justify-center gap-3 py-4 text-sm font-medium tracking-widest uppercase transition-all duration-300 ${
                  addedToCart
                    ? 'bg-green-600 text-white'
                    : 'bg-brand-black text-white hover:bg-brand-gray-700'
                }`}
              >
                <ShoppingBag size={18} />
                {addedToCart ? 'Added to Cart!' : 'Add to Cart'}
              </button>
              <button
                onClick={() => setWishlist(w => !w)}
                className={`w-14 h-14 border flex items-center justify-center transition-colors ${
                  wishlist ? 'border-red-500 bg-red-50' : 'border-brand-gray-200 hover:border-brand-black'
                }`}
                aria-label="Add to wishlist"
              >
                <Heart size={18} className={wishlist ? 'fill-red-500 text-red-500' : ''} />
              </button>
            </div>

            {/* Shipping info */}
            <div className="grid grid-cols-3 gap-4 py-6 border-y border-brand-gray-100 mb-8">
              {[
                { Icon: Truck, label: 'Free Shipping', sub: 'Orders over $150' },
                { Icon: RotateCcw, label: 'Free Returns', sub: 'Within 30 days' },
                { Icon: Shield, label: 'Secure Payment', sub: 'SSL encrypted' },
              ].map(({ Icon, label, sub }) => (
                <div key={label} className="text-center">
                  <Icon size={20} className="mx-auto mb-2 text-brand-gray-400" />
                  <p className="text-xs font-medium">{label}</p>
                  <p className="text-xs text-brand-gray-400">{sub}</p>
                </div>
              ))}
            </div>

            {/* Accordion */}
            <div>
              <AccordionItem title="Description">
                <p>{product.description}</p>
              </AccordionItem>
              <AccordionItem title="Details & Care">
                <ul className="space-y-1">
                  <li>• Premium quality fabric</li>
                  <li>• Machine wash cold, gentle cycle</li>
                  <li>• Do not tumble dry</li>
                  <li>• Iron on low heat</li>
                  <li>• Imported</li>
                </ul>
              </AccordionItem>
              <AccordionItem title="Shipping & Returns">
                <p>Free standard shipping on orders over $150. Express shipping available at checkout. Returns accepted within 30 days of delivery in original condition.</p>
              </AccordionItem>
            </div>
          </div>
        </div>

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <div className="mt-24">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="section-subtitle mb-2">You May Also Like</p>
                <h2 className="font-serif text-3xl font-medium">Related Styles</h2>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {relatedProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
