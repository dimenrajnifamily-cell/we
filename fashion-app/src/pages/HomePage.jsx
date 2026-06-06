import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Play, Star, Quote } from 'lucide-react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import { heroSlides, getFeaturedProducts, getNewArrivals, collections } from '../data/products';

// ── Shared animation variants ──────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.25, 0.46, 0.45, 0.94] } },
};
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.7 } },
};
const stagger = {
  visible: { transition: { staggerChildren: 0.13 } },
};

function AnimatedSection({ children, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div ref={ref} initial="hidden" animate={inView ? 'visible' : 'hidden'} variants={stagger} className={className}>
      {children}
    </motion.div>
  );
}

// ── Hero Slider ────────────────────────────────────────────────────────────
function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [prev, setPrev] = useState(null);
  const [dir, setDir] = useState(1);

  const go = (idx) => {
    setDir(idx > current ? 1 : -1);
    setPrev(current);
    setCurrent(idx);
  };

  useEffect(() => {
    const t = setInterval(() => go((current + 1) % heroSlides.length), 6500);
    return () => clearInterval(t);
  }, [current]);

  const slide = heroSlides[current];
  const alignClass = slide.align === 'left'
    ? 'items-start text-left'
    : slide.align === 'right'
    ? 'items-end text-right'
    : 'items-center text-center';

  return (
    <section className="relative h-screen min-h-[640px] overflow-hidden bg-brand-black">
      {/* Slides */}
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={current}
          custom={dir}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="absolute inset-0"
        >
          <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/65" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className={`relative h-full flex flex-col justify-end pb-24 px-8 md:px-16 lg:px-28 ${alignClass}`}>
        <div className={`max-w-2xl ${slide.align === 'center' ? 'mx-auto' : ''}`}>
          <motion.div
            key={`line-${current}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className={`h-px w-16 bg-brand-accent mb-5 ${slide.align === 'center' ? 'mx-auto' : ''}`}
          />
          <motion.p
            key={`sub-${current}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="text-brand-accent text-[11px] tracking-[0.35em] uppercase font-semibold mb-4"
          >
            {slide.subtitle}
          </motion.p>
          <motion.h1
            key={`title-${current}`}
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.3 }}
            className="font-serif text-5xl md:text-7xl lg:text-[88px] font-medium text-white leading-none mb-6 tracking-tight"
          >
            {slide.title}
          </motion.h1>
          <motion.p
            key={`desc-${current}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="text-white/75 text-base md:text-lg mb-10 font-light leading-relaxed max-w-md"
          >
            {slide.description}
          </motion.p>
          <motion.div
            key={`cta-${current}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.6 }}
            className="flex flex-wrap gap-4"
          >
            <Link to={slide.ctaLink} className="btn-white gap-3">
              {slide.cta} <ArrowRight size={15} />
            </Link>
            <Link to={slide.ctaLink === '/women' ? '/men' : '/women'} className="btn-ghost gap-3">
              Explore All
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Slide counter */}
      <div className="absolute bottom-8 right-8 md:right-16 text-white/50 text-xs tracking-widest font-light">
        <span className="text-white font-medium">{String(current + 1).padStart(2, '0')}</span>
        {' / '}
        {String(heroSlides.length).padStart(2, '0')}
      </div>

      {/* Dot indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2.5">
        {heroSlides.map((_, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            className={`transition-all duration-500 rounded-full ${i === current ? 'w-10 h-1.5 bg-brand-accent' : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/70'}`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Arrow controls */}
      {[
        { dir: -1, Icon: ChevronLeft, pos: 'left-4 md:left-8' },
        { dir: 1, Icon: ChevronRight, pos: 'right-4 md:right-8' },
      ].map(({ dir: d, Icon, pos }) => (
        <button
          key={pos}
          onClick={() => go((current + d + heroSlides.length) % heroSlides.length)}
          className={`absolute ${pos} top-1/2 -translate-y-1/2 w-11 h-11 border border-white/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/15 hover:border-white/60 transition-all duration-300`}
          aria-label={d === -1 ? 'Previous' : 'Next'}
        >
          <Icon size={20} />
        </button>
      ))}
    </section>
  );
}

// ── Marquee ticker ─────────────────────────────────────────────────────────
function Marquee() {
  const items = [
    'Free Shipping on Orders Over $150',
    '✦',
    'New Summer Collection Now Live',
    '✦',
    'Complimentary Returns Within 30 Days',
    '✦',
    'Exclusive Members-Only Access',
    '✦',
    'Sustainably Crafted Since 2010',
    '✦',
  ];
  return (
    <div className="bg-brand-black text-white py-3.5 overflow-hidden border-y border-brand-gray-800">
      <div className="flex animate-marquee whitespace-nowrap">
        {[...items, ...items].map((item, i) => (
          <span key={i} className={`text-[10px] tracking-[0.25em] uppercase mx-8 ${item === '✦' ? 'text-brand-accent' : 'text-white/80'}`}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Category split ─────────────────────────────────────────────────────────
function CategoryHighlights() {
  const cats = [
    {
      label: 'Women',
      sub: 'New Season Arrivals',
      link: '/women',
      img: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=900&q=85',
    },
    {
      label: 'Men',
      sub: 'The Tailored Edit',
      link: '/men',
      img: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=900&q=85',
    },
  ];
  return (
    <section className="grid grid-cols-1 md:grid-cols-2" style={{ height: 'clamp(480px, 72vh, 780px)' }}>
      {cats.map((cat, i) => (
        <Link key={cat.label} to={cat.link} className="relative overflow-hidden group block">
          <motion.img
            src={cat.img}
            alt={cat.label}
            className="w-full h-full object-cover transition-transform duration-[1.2s] ease-premium group-hover:scale-[1.07]"
            initial={{ scale: 1.08, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, delay: i * 0.15 }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/80 transition-all duration-500" />

          {/* Content */}
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-14 px-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.3 + i * 0.15 }}
              className="text-center"
            >
              <p className="text-brand-accent text-[10px] tracking-[0.3em] uppercase font-semibold mb-3">{cat.sub}</p>
              <h2 className="font-serif text-5xl md:text-6xl lg:text-7xl font-medium text-white mb-5 leading-none">{cat.label}</h2>
              <div className="inline-flex items-center gap-2 text-white text-xs tracking-[0.2em] uppercase font-semibold border-b border-white/50 pb-0.5 group-hover:border-white group-hover:gap-3 transition-all duration-300">
                Shop Now <ArrowRight size={13} />
              </div>
            </motion.div>
          </div>

          {/* Side label */}
          <div className="absolute top-8 left-6 writing-vertical text-white/30 text-[10px] tracking-[0.3em] uppercase font-medium hidden lg:block">
            {cat.label}'s Collection
          </div>
        </Link>
      ))}
    </section>
  );
}

// ── Video Hero ─────────────────────────────────────────────────────────────
function VideoHero() {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) { videoRef.current.pause(); setPlaying(false); }
    else { videoRef.current.play(); setPlaying(true); }
  };

  return (
    <section className="relative overflow-hidden" style={{ height: 'clamp(520px, 90vh, 900px)' }}>
      {/* Video */}
      <video
        ref={videoRef}
        src="https://www.pexels.com/download/video/9801508/"
        autoPlay
        loop
        muted={muted}
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Multi-layer overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

      {/* Decorative accent line */}
      <motion.div
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, delay: 0.4 }}
        className="absolute left-16 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-brand-accent/60 to-transparent origin-top hidden lg:block"
      />

      {/* Content */}
      <div className="relative h-full flex flex-col justify-center px-8 md:px-16 lg:px-28">
        <div className="max-w-xl">
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: '3rem' }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="h-px bg-brand-accent mb-6 overflow-hidden"
          />
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-brand-accent text-[11px] tracking-[0.35em] uppercase font-semibold mb-5"
          >
            The New Collection
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85, delay: 0.4 }}
            className="font-serif text-5xl md:text-6xl lg:text-7xl font-medium text-white leading-none mb-6 tracking-tight"
          >
            Wear the<br />
            <span className="italic font-normal">Moment</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.55 }}
            className="text-white/70 text-base md:text-lg font-light leading-relaxed mb-10 max-w-sm"
          >
            Fashion that moves with you. Discover pieces crafted for the modern life — effortless, intentional, timeless.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="flex flex-wrap gap-4"
          >
            <Link to="/women" className="btn-white gap-3">
              Shop Now <ArrowRight size={15} />
            </Link>
            <Link to="/men" className="btn-ghost gap-3">
              Men's Edit
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Video controls */}
      <div className="absolute bottom-8 right-8 flex items-center gap-3">
        <button
          onClick={togglePlay}
          className="w-10 h-10 border border-white/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/15 transition-all duration-300"
          aria-label={playing ? 'Pause video' : 'Play video'}
        >
          {playing ? (
            <span className="flex gap-0.5">
              <span className="w-0.5 h-3.5 bg-white rounded-full" />
              <span className="w-0.5 h-3.5 bg-white rounded-full" />
            </span>
          ) : (
            <Play size={14} className="ml-0.5" />
          )}
        </button>
        <button
          onClick={() => setMuted(m => !m)}
          className="w-10 h-10 border border-white/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/15 transition-all duration-300 text-[10px] tracking-wider font-semibold"
          aria-label={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? 'OFF' : 'ON'}
        </button>
      </div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/50"
      >
        <span className="text-[9px] tracking-[0.3em] uppercase">Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-white/50 to-transparent" />
      </motion.div>
    </section>
  );
}

// ── Featured Products ──────────────────────────────────────────────────────
function FeaturedProducts() {
  const featured = getFeaturedProducts();
  return (
    <section className="py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <motion.div variants={fadeUp} className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
            <div>
              <p className="section-subtitle mb-4">Curated for You</p>
              <h2 className="section-title">Trending Now</h2>
              <div className="divider-left mt-5" />
            </div>
            <Link
              to="/women"
              className="hidden md:inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-brand-gray-500 hover:text-brand-black hover:gap-3 transition-all duration-300 group"
            >
              View All Styles
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-7">
            {featured.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>

          <motion.div variants={fadeUp} className="mt-12 text-center md:hidden">
            <Link to="/women" className="btn-outline">View All Styles</Link>
          </motion.div>
        </AnimatedSection>
      </div>
    </section>
  );
}

// ── Promo Banner ───────────────────────────────────────────────────────────
function PromoBanner() {
  return (
    <section className="relative overflow-hidden" style={{ minHeight: '480px' }}>
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=85"
          alt="Sale"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30" />
      </div>

      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-brand-accent/5" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-brand-accent/20" />

      <div className="relative max-w-7xl mx-auto px-8 md:px-16 lg:px-28 py-28 flex flex-col md:flex-row items-center justify-between gap-12">
        <div className="max-w-lg">
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-brand-accent text-[11px] tracking-[0.35em] uppercase font-semibold mb-5"
          >
            Limited Time Offer
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="font-serif text-5xl md:text-6xl lg:text-7xl font-medium text-white leading-none mb-6 tracking-tight"
          >
            Up to 40%<br />
            <span className="italic font-normal text-brand-accent">Off</span> Selected<br />
            Styles
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-white/65 text-base font-light leading-relaxed mb-10"
          >
            Discover exceptional pieces at exceptional prices.<br />Offer ends this Sunday at midnight.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="flex flex-wrap gap-4"
          >
            <Link to="/women?filter=sale" className="btn-accent gap-3">
              Shop the Sale <ArrowRight size={15} />
            </Link>
            <Link to="/men?filter=sale" className="btn-ghost gap-3">
              Men's Sale
            </Link>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.75, delay: 0.2 }}
          className="grid grid-cols-2 gap-6 md:gap-8"
        >
          {[
            { num: '40%', label: 'Max Discount' },
            { num: '200+', label: 'Sale Items' },
            { num: '3', label: 'Days Left' },
            { num: 'Free', label: 'Returns' },
          ].map(s => (
            <div key={s.label} className="text-center border border-white/15 p-6 backdrop-blur-sm">
              <p className="font-serif text-3xl font-medium text-brand-accent mb-1">{s.num}</p>
              <p className="text-white/60 text-[10px] tracking-[0.2em] uppercase">{s.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ── New Arrivals ───────────────────────────────────────────────────────────
function NewArrivals() {
  const newItems = getNewArrivals();
  return (
    <section className="py-24 lg:py-32 bg-brand-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <motion.div variants={fadeUp} className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
            <div>
              <p className="section-subtitle mb-4">Just Landed</p>
              <h2 className="section-title">New Arrivals</h2>
              <div className="divider-left mt-5" />
            </div>
            <Link
              to="/women?filter=new"
              className="hidden md:inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-brand-gray-500 hover:text-brand-black hover:gap-3 transition-all duration-300 group"
            >
              See All New In
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-7">
            {newItems.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}

// ── Collections Grid ───────────────────────────────────────────────────────
function CollectionsGrid() {
  return (
    <section className="py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <motion.div variants={fadeUp} className="text-center mb-14">
            <p className="section-subtitle mb-4">Explore</p>
            <h2 className="section-title">Our Collections</h2>
            <div className="divider mt-5" />
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
            {collections.map((col, i) => (
              <motion.div
                key={col.id}
                variants={fadeUp}
                custom={i}
              >
                <Link to={col.link} className="group block relative overflow-hidden aspect-[4/5]">
                  <img
                    src={col.image}
                    alt={col.name}
                    className="w-full h-full object-cover transition-transform duration-[1.1s] ease-premium group-hover:scale-[1.07]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <div className="absolute inset-0 bg-brand-black/0 group-hover:bg-brand-black/15 transition-colors duration-500" />

                  {/* Content */}
                  <div className="absolute bottom-0 left-0 right-0 p-7">
                    <div className="h-px w-8 bg-brand-accent mb-4 group-hover:w-14 transition-all duration-500" />
                    <h3 className="font-serif text-2xl font-medium text-white mb-2 leading-tight">{col.name}</h3>
                    <p className="text-white/65 text-sm mb-4 font-light">{col.description}</p>
                    <span className="inline-flex items-center gap-2 text-white text-[10px] tracking-[0.2em] uppercase font-semibold opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-400">
                      Explore <ArrowRight size={11} />
                    </span>
                  </div>

                  {/* Number label */}
                  <div className="absolute top-6 right-6 font-serif text-white/20 text-5xl font-medium leading-none">
                    {String(i + 1).padStart(2, '0')}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}

// ── Testimonials ───────────────────────────────────────────────────────────
const testimonials = [
  {
    id: 1,
    name: 'Sophia Laurent',
    role: 'Fashion Editor, Paris',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&q=80',
    rating: 5,
    text: 'Maison has completely redefined my wardrobe. The quality is unmatched — every piece feels like it was made specifically for me. The silk wrap dress is an absolute masterpiece.',
    product: 'Silk Wrap Dress',
  },
  {
    id: 2,
    name: 'James Whitfield',
    role: 'Creative Director, London',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&q=80',
    rating: 5,
    text: 'The tailoring is exceptional. I ordered the slim-fit suit and it arrived perfectly pressed. The attention to detail is what sets Maison apart from every other brand I\'ve tried.',
    product: 'Slim Fit Suit',
  },
  {
    id: 3,
    name: 'Amara Osei',
    role: 'Stylist & Influencer',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=120&q=80',
    rating: 5,
    text: 'I\'ve been recommending Maison to all my clients. The cashmere turtleneck is the softest thing I\'ve ever worn. Shipping was fast and the packaging was absolutely beautiful.',
    product: 'Cashmere Turtleneck',
  },
  {
    id: 4,
    name: 'Elena Marchetti',
    role: 'Architect, Milan',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&q=80',
    rating: 5,
    text: 'Minimalist, elegant, and incredibly well-made. The linen blazer has become my go-to for everything from client meetings to weekend brunches. Worth every penny.',
    product: 'Linen Blazer',
  },
  {
    id: 5,
    name: 'Marcus Chen',
    role: 'Entrepreneur, New York',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&q=80',
    rating: 5,
    text: 'The merino crewneck is a revelation. I\'ve worn it on flights, in meetings, and at dinners — it always looks sharp. Maison understands what modern men actually need.',
    product: 'Merino Crewneck',
  },
];

function Testimonials() {
  const [active, setActive] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  useEffect(() => {
    if (!autoplay) return;
    const t = setInterval(() => setActive(a => (a + 1) % testimonials.length), 5000);
    return () => clearInterval(t);
  }, [autoplay]);

  return (
    <section className="py-24 lg:py-32 bg-brand-black overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <AnimatedSection>
          <motion.div variants={fadeUp} className="text-center mb-16">
            <p className="text-brand-accent text-[11px] tracking-[0.35em] uppercase font-semibold mb-4">What They Say</p>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-white leading-tight">
              Loved by Thousands
            </h2>
            <div className="divider mt-5" />
          </motion.div>
        </AnimatedSection>

        {/* Main testimonial */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-center mb-14">
          {/* Large quote */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <Quote size={40} className="text-brand-accent/40 mb-6" />
                <p className="font-serif text-xl md:text-2xl lg:text-3xl text-white font-light leading-relaxed mb-8 italic">
                  "{testimonials[active].text}"
                </p>
                <div className="flex items-center gap-1 mb-6">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} size={14} className="fill-brand-accent text-brand-accent" />
                  ))}
                </div>
                <div className="flex items-center gap-4">
                  <img
                    src={testimonials[active].avatar}
                    alt={testimonials[active].name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-brand-accent/40"
                  />
                  <div>
                    <p className="text-white font-semibold text-sm">{testimonials[active].name}</p>
                    <p className="text-brand-gray-400 text-xs tracking-wide">{testimonials[active].role}</p>
                  </div>
                  <div className="ml-auto">
                    <span className="text-[10px] text-brand-accent tracking-[0.2em] uppercase border border-brand-accent/30 px-3 py-1">
                      {testimonials[active].product}
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Thumbnail list */}
          <div className="lg:col-span-2 flex flex-row lg:flex-col gap-3 overflow-x-auto scrollbar-hide lg:overflow-visible">
            {testimonials.map((t, i) => (
              <button
                key={t.id}
                onClick={() => { setActive(i); setAutoplay(false); }}
                className={`flex items-center gap-3 p-3 border transition-all duration-300 flex-shrink-0 text-left ${
                  i === active
                    ? 'border-brand-accent bg-brand-accent/10'
                    : 'border-brand-gray-800 hover:border-brand-gray-600'
                }`}
              >
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                <div className="min-w-0">
                  <p className={`text-xs font-semibold truncate ${i === active ? 'text-white' : 'text-brand-gray-400'}`}>{t.name}</p>
                  <p className="text-brand-gray-600 text-[10px] truncate">{t.role}</p>
                </div>
                {i === active && (
                  <div className="ml-auto w-1 h-8 bg-brand-accent flex-shrink-0 rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-2">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => { setActive(i); setAutoplay(false); }}
              className={`h-0.5 transition-all duration-500 rounded-full ${i === active ? 'w-12 bg-brand-accent' : 'w-4 bg-brand-gray-700 hover:bg-brand-gray-500'}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Brand Values ───────────────────────────────────────────────────────────
function BrandValues() {
  const values = [
    {
      num: '01',
      title: 'Sustainable',
      desc: 'Ethically sourced materials and responsible production practices at every step.',
    },
    {
      num: '02',
      title: 'Timeless',
      desc: 'Designs that transcend seasonal trends and stand the test of time.',
    },
    {
      num: '03',
      title: 'Crafted',
      desc: 'Every piece made with meticulous attention to detail and premium materials.',
    },
    {
      num: '04',
      title: 'Inclusive',
      desc: 'Fashion for every body, every story, and every occasion.',
    },
  ];
  return (
    <section className="py-24 lg:py-32 bg-brand-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <motion.div variants={fadeUp} className="text-center mb-16">
            <p className="section-subtitle mb-4">Our Promise</p>
            <h2 className="section-title">The Maison Standard</h2>
            <div className="divider mt-5" />
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {values.map((v, i) => (
              <motion.div
                key={v.title}
                variants={fadeUp}
                className="group relative"
              >
                <div className="font-serif text-6xl font-medium text-brand-gray-100 group-hover:text-brand-accent/20 transition-colors duration-500 leading-none mb-4 select-none">
                  {v.num}
                </div>
                <div className="h-px w-8 bg-brand-accent mb-5 group-hover:w-14 transition-all duration-500" />
                <h3 className="font-serif text-xl font-medium mb-3 text-brand-black">{v.title}</h3>
                <p className="text-brand-gray-500 text-sm leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}

// ── Instagram-style strip ──────────────────────────────────────────────────
function InstagramStrip() {
  const imgs = [
    'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&q=80',
    'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&q=80',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&q=80',
    'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400&q=80',
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&q=80',
    'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=400&q=80',
  ];
  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="section-subtitle mb-2">Follow Us</p>
            <h2 className="font-serif text-2xl font-medium">@maisonofficial</h2>
          </div>
          <a href="#" className="btn-outline text-xs py-2.5 px-6">Follow on Instagram</a>
        </div>
      </div>
      <div className="grid grid-cols-3 md:grid-cols-6 gap-1">
        {imgs.map((src, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.07 }}
            className="aspect-square overflow-hidden group cursor-pointer relative"
          >
            <img src={src} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-brand-black/0 group-hover:bg-brand-black/30 transition-colors duration-400 flex items-center justify-center">
              <span className="text-white text-[10px] tracking-[0.2em] uppercase font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                View
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

// ── Page export ────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <main>
      <HeroSlider />
      <Marquee />
      <CategoryHighlights />
      <FeaturedProducts />
      <VideoHero />
      <PromoBanner />
      <NewArrivals />
      <CollectionsGrid />
      <Testimonials />
      <BrandValues />
      <InstagramStrip />
    </main>
  );
}
