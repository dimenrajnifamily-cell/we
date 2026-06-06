import { Link } from 'react-router-dom';
import { Globe, Mail, Share2, Rss } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-brand-black text-brand-white">
      {/* Newsletter */}
      <div className="border-b border-brand-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h3 className="font-serif text-2xl md:text-3xl font-medium mb-2">Join the Inner Circle</h3>
            <p className="text-brand-gray-400 text-sm">Be the first to know about new collections and exclusive offers.</p>
          </div>
          <form className="flex w-full md:w-auto gap-0" onSubmit={e => e.preventDefault()}>
            <input
              type="email"
              placeholder="Your email address"
              className="flex-1 md:w-72 bg-transparent border border-brand-gray-700 px-4 py-3 text-sm text-white placeholder-brand-gray-500 focus:outline-none focus:border-brand-gray-400 transition-colors"
            />
            <button type="submit" className="bg-brand-white text-brand-black px-6 py-3 text-sm font-medium tracking-widest uppercase hover:bg-brand-gray-100 transition-colors whitespace-nowrap">
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <div>
            <h4 className="text-xs tracking-widest uppercase font-medium text-brand-gray-400 mb-6">Shop</h4>
            <ul className="space-y-3">
              {['Women', 'Men', 'New Arrivals', 'Sale', 'Collections'].map(item => (
                <li key={item}>
                  <Link to="/" className="text-sm text-brand-gray-300 hover:text-white transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs tracking-widest uppercase font-medium text-brand-gray-400 mb-6">Help</h4>
            <ul className="space-y-3">
              {['Size Guide', 'Shipping & Returns', 'Order Tracking', 'FAQ', 'Contact Us'].map(item => (
                <li key={item}>
                  <Link to="/" className="text-sm text-brand-gray-300 hover:text-white transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs tracking-widest uppercase font-medium text-brand-gray-400 mb-6">Company</h4>
            <ul className="space-y-3">
              {['About Us', 'Careers', 'Press', 'Sustainability', 'Stores'].map(item => (
                <li key={item}>
                  <Link to="/" className="text-sm text-brand-gray-300 hover:text-white transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs tracking-widest uppercase font-medium text-brand-gray-400 mb-6">Legal</h4>
            <ul className="space-y-3">
              {['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Accessibility'].map(item => (
                <li key={item}>
                  <Link to="/" className="text-sm text-brand-gray-300 hover:text-white transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-16 pt-8 border-t border-brand-gray-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <Link to="/" className="font-serif text-2xl tracking-widest uppercase">Maison</Link>
          <p className="text-brand-gray-500 text-xs text-center">© 2024 Maison. All rights reserved.</p>
          <div className="flex items-center gap-5">
            {[
              { Icon: Globe, label: 'Instagram' },
              { Icon: Share2, label: 'Twitter' },
              { Icon: Mail, label: 'Newsletter' },
              { Icon: Rss, label: 'RSS' },
            ].map(({ Icon, label }) => (
              <a key={label} href="#" aria-label={label} className="text-brand-gray-400 hover:text-white transition-colors">
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
