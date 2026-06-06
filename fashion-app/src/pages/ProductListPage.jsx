import { useState, useMemo } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import { getProductsByCategory } from '../data/products';

const sortOptions = [
  { label: 'Featured', value: 'featured' },
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
];

const subcategories = {
  women: ['All', 'Dresses', 'Blazers', 'Trousers', 'Knitwear', 'Skirts', 'Outerwear'],
  men: ['All', 'Suits', 'Shirts', 'Knitwear', 'Trousers', 'Outerwear'],
};

export default function ProductListPage() {
  const { category } = useParams();
  const [searchParams] = useSearchParams();
  const filter = searchParams.get('filter');

  const [sort, setSort] = useState('featured');
  const [activeSubcat, setActiveSubcat] = useState('All');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [sortOpen, setSortOpen] = useState(false);

  const allProducts = getProductsByCategory(category);

  const filtered = useMemo(() => {
    let list = [...allProducts];
    if (filter === 'new') list = list.filter(p => p.isNew);
    if (filter === 'sale') list = list.filter(p => p.originalPrice);
    if (activeSubcat !== 'All') list = list.filter(p => p.subcategory === activeSubcat.toLowerCase());
    list = list.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
    switch (sort) {
      case 'newest': return list.sort((a, b) => b.id - a.id);
      case 'price-asc': return list.sort((a, b) => a.price - b.price);
      case 'price-desc': return list.sort((a, b) => b.price - a.price);
      default: return list.sort((a, b) => (b.isTrending ? 1 : 0) - (a.isTrending ? 1 : 0));
    }
  }, [allProducts, filter, activeSubcat, priceRange, sort]);

  const title = category === 'women' ? 'Women' : 'Men';
  const subtitle = filter === 'new' ? 'New Arrivals' : filter === 'sale' ? 'Sale' : 'All Styles';

  return (
    <div className="pt-20 min-h-screen">
      {/* Header */}
      <div className="bg-brand-gray-50 py-12 px-4 text-center">
        <p className="section-subtitle mb-2">{title}</p>
        <h1 className="section-title">{subtitle}</h1>
        <p className="text-brand-gray-400 text-sm mt-2">{filtered.length} styles</p>
      </div>

      {/* Subcategory tabs */}
      <div className="border-b border-brand-gray-100 overflow-x-auto scrollbar-hide">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-0 min-w-max">
            {(subcategories[category] || []).map(sub => (
              <button
                key={sub}
                onClick={() => setActiveSubcat(sub)}
                className={`px-5 py-4 text-sm font-medium tracking-wider uppercase whitespace-nowrap border-b-2 transition-colors duration-200 ${
                  activeSubcat === sub
                    ? 'border-brand-black text-brand-black'
                    : 'border-transparent text-brand-gray-400 hover:text-brand-black'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => setFiltersOpen(true)}
            className="flex items-center gap-2 text-sm font-medium tracking-wider uppercase hover:text-brand-gray-600 transition-colors"
          >
            <SlidersHorizontal size={16} />
            Filters
          </button>
          <div className="relative">
            <button
              onClick={() => setSortOpen(o => !o)}
              className="flex items-center gap-2 text-sm font-medium tracking-wider uppercase"
            >
              Sort: {sortOptions.find(o => o.value === sort)?.label}
              <ChevronDown size={14} className={`transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
            </button>
            {sortOpen && (
              <div className="absolute right-0 top-full mt-2 bg-white border border-brand-gray-100 shadow-lg z-20 min-w-[200px]">
                {sortOptions.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => { setSort(opt.value); setSortOpen(false); }}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-brand-gray-50 transition-colors ${sort === opt.value ? 'font-medium' : ''}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-brand-gray-400 text-lg mb-4">No products found</p>
            <button onClick={() => { setActiveSubcat('All'); setPriceRange([0, 1000]); }} className="btn-outline">
              Clear Filters
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
          >
            <AnimatePresence>
              {filtered.map((product, i) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                >
                  <ProductCard product={product} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Filter drawer */}
      <AnimatePresence>
        {filtersOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40"
              onClick={() => setFiltersOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed left-0 top-0 bottom-0 w-80 bg-white z-50 flex flex-col"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-brand-gray-100">
                <h3 className="font-medium tracking-wider uppercase text-sm">Filters</h3>
                <button onClick={() => setFiltersOpen(false)} aria-label="Close filters">
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-8 space-y-10">
                {/* Price */}
                <div>
                  <h4 className="text-xs tracking-widest uppercase font-medium mb-4">Price Range</h4>
                  <div className="space-y-3">
                    {[[0, 100], [100, 200], [200, 400], [400, 1000]].map(([min, max]) => (
                      <label key={`${min}-${max}`} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="price"
                          checked={priceRange[0] === min && priceRange[1] === max}
                          onChange={() => setPriceRange([min, max])}
                          className="accent-brand-black"
                        />
                        <span className="text-sm">${min} – {max === 1000 ? '1000+' : `$${max}`}</span>
                      </label>
                    ))}
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="price"
                        checked={priceRange[0] === 0 && priceRange[1] === 1000}
                        onChange={() => setPriceRange([0, 1000])}
                        className="accent-brand-black"
                      />
                      <span className="text-sm">All Prices</span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="px-6 py-5 border-t border-brand-gray-100">
                <button
                  onClick={() => { setPriceRange([0, 1000]); setActiveSubcat('All'); setFiltersOpen(false); }}
                  className="w-full btn-outline"
                >
                  Clear All
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
