import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Lock, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { placeOrder } from '../lib/orders';

const steps = ['Contact', 'Shipping', 'Payment'];

function StepIndicator({ current }) {
  return (
    <div className="flex items-center gap-0 mb-10">
      {steps.map((step, i) => (
        <div key={step} className="flex items-center">
          <div className={`flex items-center gap-2 ${i <= current ? 'text-brand-black' : 'text-brand-gray-300'}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium border-2 transition-colors ${
              i < current ? 'bg-brand-black border-brand-black text-white' :
              i === current ? 'border-brand-black text-brand-black' :
              'border-brand-gray-200 text-brand-gray-300'
            }`}>
              {i < current ? <CheckCircle size={14} /> : i + 1}
            </div>
            <span className="text-xs font-medium tracking-wider uppercase hidden sm:block">{step}</span>
          </div>
          {i < steps.length - 1 && (
            <div className={`w-12 sm:w-20 h-px mx-3 transition-colors ${i < current ? 'bg-brand-black' : 'bg-brand-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function InputField({ label, type = 'text', placeholder, required, half }) {
  return (
    <div className={half ? 'col-span-1' : 'col-span-2'}>
      <label className="block text-xs font-medium tracking-wider uppercase text-brand-gray-500 mb-2">{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        required={required}
        className="input-field"
      />
    </div>
  );
}

export default function CheckoutPage() {
  const [step, setStep] = useState(0);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [formData, setFormData] = useState({});
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const shipping = totalPrice >= 150 ? 0 : 12;
  const tax = totalPrice * 0.08;
  const orderTotal = totalPrice + shipping + tax;

  const handleNext = async (e) => {
    e.preventDefault();
    // Collect form fields from the event
    const fd = new FormData(e.target);
    const fields = Object.fromEntries(fd.entries());
    const merged = { ...formData, ...fields };
    setFormData(merged);

    if (step < steps.length - 1) {
      setStep(s => s + 1);
      return;
    }

    // Final step — place order
    setPlacing(true);
    try {
      if (user) {
        const order = await placeOrder(
          {
            name:    `${merged['First Name'] || ''} ${merged['Last Name'] || ''}`.trim(),
            email:   merged['Email Address'] || user.email,
            phone:   merged['Phone Number'] || '',
            line1:   merged['Address Line 1'] || '',
            line2:   merged['Address Line 2'] || '',
            city:    merged['City'] || '',
            state:   merged['State / Province'] || '',
            zip:     merged['ZIP / Postal Code'] || '',
            country: merged['Country'] || 'United States',
          },
          items,
          { subtotal: totalPrice, shippingCost: shipping, tax, total: orderTotal }
        );
        setPlacedOrderId(order.id);
      } else {
        // Guest checkout — just clear local cart
        clearCart();
      }
      setOrderPlaced(true);
    } catch (err) {
      console.error('Order failed:', err);
      alert('There was a problem placing your order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-green-600" />
          </div>
          <h1 className="font-serif text-3xl font-medium mb-3">Order Confirmed!</h1>
          <p className="text-brand-gray-500 mb-2">Thank you for your purchase.</p>
          <p className="text-brand-gray-400 text-sm mb-8">
            A confirmation email has been sent to your inbox. Your order will arrive in 3–5 business days.
          </p>
          <p className="text-xs text-brand-gray-400 mb-8">
            Order #{placedOrderId ? placedOrderId : `MN-${Math.floor(Math.random() * 90000) + 10000}`}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {user && <Link to="/account" className="btn-outline">View My Orders</Link>}
            <Link to="/" className="btn-primary">Continue Shopping</Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link to="/" className="font-serif text-2xl tracking-widest uppercase">Maison</Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Form */}
          <div className="lg:col-span-3">
            <StepIndicator current={step} />

            <form onSubmit={handleNext}>
              <AnimatePresence mode="wait">
                {step === 0 && (
                  <motion.div
                    key="contact"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <h2 className="font-serif text-2xl font-medium mb-6">Contact Information</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <InputField label="First Name" placeholder="John" required half />
                      <InputField label="Last Name" placeholder="Doe" required half />
                      <InputField label="Email Address" type="email" placeholder="john@example.com" required />
                      <InputField label="Phone Number" type="tel" placeholder="+1 (555) 000-0000" />
                    </div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" className="accent-brand-black" />
                      <span className="text-sm text-brand-gray-500">Subscribe to our newsletter for exclusive offers</span>
                    </label>
                  </motion.div>
                )}

                {step === 1 && (
                  <motion.div
                    key="shipping"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <h2 className="font-serif text-2xl font-medium mb-6">Shipping Address</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <InputField label="Address Line 1" placeholder="123 Main Street" required />
                      <InputField label="Address Line 2" placeholder="Apt, Suite, etc. (optional)" />
                      <InputField label="City" placeholder="New York" required half />
                      <InputField label="State / Province" placeholder="NY" required half />
                      <InputField label="ZIP / Postal Code" placeholder="10001" required half />
                      <div className="col-span-1">
                        <label className="block text-xs font-medium tracking-wider uppercase text-brand-gray-500 mb-2">Country</label>
                        <div className="relative">
                          <select className="input-field appearance-none pr-10">
                            <option>United States</option>
                            <option>United Kingdom</option>
                            <option>Canada</option>
                            <option>Australia</option>
                            <option>France</option>
                          </select>
                          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gray-400 pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    {/* Shipping method */}
                    <div>
                      <p className="text-xs font-medium tracking-wider uppercase text-brand-gray-500 mb-3">Shipping Method</p>
                      <div className="space-y-3">
                        {[
                          { id: 'standard', label: 'Standard Shipping', sub: '3–5 business days', price: totalPrice >= 150 ? 'Free' : '$12.00' },
                          { id: 'express', label: 'Express Shipping', sub: '1–2 business days', price: '$24.00' },
                        ].map(method => (
                          <label key={method.id} className="flex items-center justify-between p-4 border border-brand-gray-200 cursor-pointer hover:border-brand-black transition-colors">
                            <div className="flex items-center gap-3">
                              <input type="radio" name="shipping" defaultChecked={method.id === 'standard'} className="accent-brand-black" />
                              <div>
                                <p className="text-sm font-medium">{method.label}</p>
                                <p className="text-xs text-brand-gray-400">{method.sub}</p>
                              </div>
                            </div>
                            <span className="text-sm font-medium">{method.price}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="payment"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <h2 className="font-serif text-2xl font-medium mb-6">Payment</h2>
                    <div className="flex items-center gap-2 text-xs text-brand-gray-400 mb-4">
                      <Lock size={12} />
                      <span>Your payment information is encrypted and secure</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <InputField label="Cardholder Name" placeholder="John Doe" required />
                      <InputField label="Card Number" placeholder="1234 5678 9012 3456" required />
                      <InputField label="Expiry Date" placeholder="MM / YY" required half />
                      <InputField label="CVV" placeholder="123" required half />
                    </div>
                    <div className="flex gap-3 mt-2">
                      {['visa', 'mastercard', 'amex', 'paypal'].map(card => (
                        <div key={card} className="px-3 py-1.5 border border-brand-gray-200 rounded text-xs text-brand-gray-400 uppercase font-medium">
                          {card}
                        </div>
                      ))}
                    </div>
                    <label className="flex items-center gap-3 cursor-pointer mt-4">
                      <input type="checkbox" className="accent-brand-black" />
                      <span className="text-sm text-brand-gray-500">Billing address same as shipping</span>
                    </label>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center justify-between mt-10">
                {step > 0 ? (
                  <button type="button" onClick={() => setStep(s => s - 1)} className="text-sm text-brand-gray-500 hover:text-brand-black transition-colors flex items-center gap-2">
                    ← Back
                  </button>
                ) : (
                  <Link to="/cart" className="text-sm text-brand-gray-500 hover:text-brand-black transition-colors">
                    ← Back to Cart
                  </Link>
                )}
                <button type="submit" disabled={placing} className={`btn-primary flex items-center gap-3 ${placing ? 'opacity-60 cursor-not-allowed' : ''}`}>
                  {placing ? (
                    <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing…</>
                  ) : step === steps.length - 1 ? (
                    <>Place Order — ${orderTotal.toFixed(2)}</>
                  ) : (
                    <>Continue</>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-2">
            <div className="bg-brand-gray-50 p-6 sticky top-24">
              <h3 className="font-medium mb-6 tracking-wide">Order Summary</h3>
              <div className="space-y-4 mb-6 max-h-64 overflow-y-auto scrollbar-hide">
                {items.map(item => (
                  <div key={`${item.id}-${item.selectedSize}`} className="flex gap-3">
                    <div className="relative w-16 aspect-[3/4] flex-shrink-0 overflow-hidden bg-brand-gray-100">
                      <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-brand-gray-500 text-white text-xs rounded-full flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium leading-tight">{item.name}</p>
                      <p className="text-xs text-brand-gray-400 mt-0.5">Size: {item.selectedSize}</p>
                      <p className="text-sm font-medium mt-1">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-brand-gray-200 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-brand-gray-500">
                  <span>Subtotal</span><span>${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-brand-gray-500">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600' : ''}>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-brand-gray-500">
                  <span>Tax</span><span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-medium text-base pt-2 border-t border-brand-gray-200">
                  <span>Total</span><span>${orderTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
