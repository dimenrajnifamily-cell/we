import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Search, User, Menu, X, ChevronDown, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';

const navLinks = [
  { label: 'Women', to: '/women', sub: ['Dresses', 'Blazers', 'Trousers', 'Knitwear', 'Skirts', 'Outerwear'] },
  { label: 'Men', to: '/men', sub: ['Suits', 'Shirts', 'Knitwear', 'Trousers', 'Outerwear'] },
  { label: 'New In', to: '/women?filter=new', sub: [] },
  { label: 'Sale', to: '/women?filter=sale', sub: [] },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredLink, setHoveredLink] = useState(null);
  const { totalItems } = useCart();
  const location = useLocation();

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  const transparent = isHome && !scrolled;
  const navBg = transparent
    ? 'bg-transparent'
    : 'bg-brand-white/95 backdrop-blur-md border-b border-brand-gray-100 shadow-sm';
  const textColor = transparent ? 'text-white' : 'text-brand-black';
  const logoColor = transparent ? 'text-white' : 'text-brand-black';

  return (
    <>
      {/* Top bar */}
      <div className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navBg}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">

            {/* Left nav */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map(link => (
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => link.sub.length && setHoveredLink(link.label)}
                  onMouseLeave={() => setHoveredLink(null)}
                >
                  <Link
                    to={link.to}
                    className={`nav-link ${textColor} flex items-center gap-1`}
                  >
                    {link.label}
                    {link.sub.length > 0 && (
                      <ChevronDown size={11} className={`transition-transform duration-200 ${hoveredLink === link.label ? 'rotate-180' : ''}`} />
                    )}
                  </Link>

                  {/* Dropdown */}
                  <AnimatePresence>
                    {hoveredLink === link.label && link.sub.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 mt-3 bg-white border border-brand-gray-100 shadow-card-hover min-w-[160px] py-2 z-50"
                      >
                        {link.sub.map(sub => (
                          <Link
                            key={sub}
                            to={`${link.to.split('?')[0]}?sub=${sub.toLowerCase()}`}
                            className="block px-5 py-2.5 text-xs tracking-wider uppercase font-medium text-brand-gray-500 hover:text-brand-black hover:bg-brand-gray-50 transition-colors"
                          >
                            {sub}
                          </Link>
                        ))}
                        <div className="border-t border-brand-gray-100 mt-2 pt-2 px-5 pb-1">
                          <Link to={link.to} className="text-[10px] tracking-[0.2em] uppercase font-semibold text-brand-accent flex items-center gap-1.5 hover:gap-2.5 transition-all">
                            View All <ArrowRight size={10} />
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>

            {/* Logo */}
            <Link
              to="/"
              className={`font-serif text-2xl md:text-3xl font-medium tracking-[0.2em] uppercase ${logoColor} transition-colors duration-300 absolute left-1/2 -translate-x-1/2`}
            >
              Maison
            </Link>

            {/* Right icons */}
            <div className="flex items-center gap-4 md:gap-5 ml-auto">
              <button
                onClick={() => setSearchOpen(true)}
                className={`${textColor} hover:opacity-60 transition-opacity`}
                aria-label="Search"
              >
                <Search size={19} />
              </button>
              <Link
                to="/account"
                className={`hidden md:block ${textColor} hover:opacity-60 transition-opacity`}
                aria-label="Account"
              >
                <User size={19} />
              </Link>
              <Link
                to="/cart"
                className={`relative ${textColor} hover:opacity-60 transition-opacity`}
                aria-label="Cart"
              >
                <ShoppingBag size={19} />
                <AnimatePresence>
                  {totalItems > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-2 -right-2 bg-brand-accent text-white text-[9px] w-4.5 h-4.5 min-w-[18px] min-h-[18px] rounded-full flex items-center justify-center font-bold leading-none px-1"
                    >
                      {totalItems > 9 ? '9+' : totalItems}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
              <button
                className={`md:hidden ${textColor} hover:opacity-60 transition-opacity`}
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={21} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] bg-brand-white flex flex-col"
          >
            <div className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-brand-gray-100">
              <span className="font-serif text-xl tracking-widest uppercase">Search</span>
              <button onClick={() => setSearchOpen(false)} aria-label="Close search" className="hover:opacity-60 transition-opacity">
                <X size={22} />
              </button>
            </div>
            <div className="flex-1 flex flex-col items-center justify-start pt-20 px-6">
              <div className="w-full max-w-2xl">
                <input
                  autoFocus
                  type="text"
                  placeholder="Search for products..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full text-2xl md:text-4xl font-serif font-light border-b-2 border-brand-black pb-4 focus:outline-none bg-transparent placeholder-brand-gray-200"
                />
                <p className="mt-5 text-brand-gray-400 text-xs tracking-widest uppercase">
                  Popular: Silk Dress · Blazer · Cashmere · Linen Shirt
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-[59]"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="fixed left-0 top-0 bottom-0 w-[85vw] max-w-sm bg-white z-[60] flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-brand-gray-100">
                <span className="font-serif text-xl tracking-[0.2em] uppercase">Maison</span>
                <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="hover:opacity-60 transition-opacity">
                  <X size={22} />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-6 py-8">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                  >
                    <Link
                      to={link.to}
                      className="flex items-center justify-between py-4 border-b border-brand-gray-100 group"
                    >
                      <span className="font-serif text-2xl font-medium group-hover:text-brand-gray-500 transition-colors">{link.label}</span>
                      <ArrowRight size={16} className="text-brand-gray-300 group-hover:text-brand-black group-hover:translate-x-1 transition-all" />
                    </Link>
                  </motion.div>
                ))}
                <div className="mt-8 space-y-4">
                  <Link to="/account" className="flex items-center gap-3 text-sm text-brand-gray-500 hover:text-brand-black transition-colors">
                    <User size={16} /> My Account
                  </Link>
                  <Link to="/cart" className="flex items-center gap-3 text-sm text-brand-gray-500 hover:text-brand-black transition-colors">
                    <ShoppingBag size={16} /> Cart ({totalItems})
                  </Link>
                </div>
              </nav>
              <div className="px-6 py-6 border-t border-brand-gray-100">
                <p className="text-[10px] text-brand-gray-400 tracking-widest uppercase">Free shipping on orders over $150</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
