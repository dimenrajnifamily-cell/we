import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, User, Package, Heart, LogOut, Camera, CheckCircle, AlertCircle, ChevronRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { signIn, signUp, signOut, resetPassword } from '../lib/auth';
import { updateProfile, uploadAvatar } from '../lib/profile';
import { fetchOrders } from '../lib/orders';
import { ORDER_STATUS_STEPS, STATUS_LABELS, STATUS_COLORS } from '../lib/orders';

// ── Toast helper ──────────────────────────────────────────────────────────
function Toast({ msg, type }) {
  if (!msg) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      className={`flex items-center gap-2 px-4 py-3 text-sm mb-6 ${type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}
    >
      {type === 'error' ? <AlertCircle size={15} /> : <CheckCircle size={15} />}
      {msg}
    </motion.div>
  );
}

// ── Auth forms (Login / Signup / Forgot) ──────────────────────────────────
function AuthForms() {
  const [mode, setMode]       = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast]     = useState(null);
  const [form, setForm]       = useState({ email: '', password: '', confirmPassword: '', fullName: '' });
  const navigate = useNavigate();

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setToast(null);
    try {
      if (mode === 'login') {
        await signIn({ email: form.email, password: form.password });
        navigate('/account/profile');
      } else if (mode === 'signup') {
        if (form.password !== form.confirmPassword) throw new Error('Passwords do not match');
        await signUp({ email: form.email, password: form.password, fullName: form.fullName });
        setToast({ msg: 'Account created! Check your email to verify.', type: 'success' });
        setMode('login');
      } else {
        await resetPassword(form.email);
        setToast({ msg: 'Password reset email sent. Check your inbox.', type: 'success' });
        setMode('login');
      }
    } catch (err) {
      setToast({ msg: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-20 min-h-screen flex items-center justify-center px-4 bg-brand-gray-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link to="/" className="font-serif text-3xl tracking-widest uppercase">Maison</Link>
          <p className="text-brand-gray-400 text-sm mt-2">Your personal style account</p>
        </div>

        {/* Tabs */}
        {mode !== 'forgot' && (
          <div className="flex border-b border-brand-gray-200 mb-8">
            {['login', 'signup'].map(m => (
              <button key={m} onClick={() => { setMode(m); setToast(null); }}
                className={`flex-1 py-3 text-xs font-semibold tracking-[0.18em] uppercase transition-colors border-b-2 -mb-px ${mode === m ? 'border-brand-black text-brand-black' : 'border-transparent text-brand-gray-400 hover:text-brand-black'}`}>
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.form key={mode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }} className="bg-white p-8 shadow-card space-y-5" onSubmit={handleSubmit}>

            <AnimatePresence>{toast && <Toast msg={toast.msg} type={toast.type} />}</AnimatePresence>

            {mode === 'forgot' && (
              <div>
                <button type="button" onClick={() => setMode('login')} className="flex items-center gap-2 text-xs text-brand-gray-400 hover:text-brand-black mb-4 transition-colors">
                  <ArrowLeft size={13} /> Back to Sign In
                </button>
                <h2 className="font-serif text-xl font-medium mb-1">Reset Password</h2>
                <p className="text-brand-gray-400 text-sm mb-5">Enter your email and we'll send a reset link.</p>
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-brand-gray-500 mb-2">Full Name</label>
                <input type="text" value={form.fullName} onChange={set('fullName')} placeholder="Jane Doe" className="input-field" required />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-brand-gray-500 mb-2">Email Address</label>
              <input type="email" value={form.email} onChange={set('email')} placeholder="jane@example.com" className="input-field" required />
            </div>

            {mode !== 'forgot' && (
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-brand-gray-500 mb-2">Password</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder="••••••••" className="input-field pr-12" required />
                  <button type="button" onClick={() => setShowPass(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gray-400 hover:text-brand-black transition-colors">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-brand-gray-500 mb-2">Confirm Password</label>
                <input type="password" value={form.confirmPassword} onChange={set('confirmPassword')} placeholder="••••••••" className="input-field" required />
              </div>
            )}

            {mode === 'login' && (
              <div className="flex justify-end">
                <button type="button" onClick={() => { setMode('forgot'); setToast(null); }} className="text-xs text-brand-gray-400 hover:text-brand-black transition-colors">
                  Forgot password?
                </button>
              </div>
            )}

            <button type="submit" disabled={loading}
              className={`btn-primary w-full ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
            </button>

            {mode !== 'forgot' && (
              <>
                <div className="relative flex items-center gap-4 py-1">
                  <div className="flex-1 h-px bg-brand-gray-100" />
                  <span className="text-[10px] text-brand-gray-400 tracking-widest uppercase">or</span>
                  <div className="flex-1 h-px bg-brand-gray-100" />
                </div>
                <p className="text-center text-xs text-brand-gray-400">
                  {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                  <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setToast(null); }}
                    className="text-brand-black font-semibold underline">
                    {mode === 'login' ? 'Create one' : 'Sign in'}
                  </button>
                </p>
              </>
            )}
          </motion.form>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Order status tracker ──────────────────────────────────────────────────
function StatusTracker({ status }) {
  const idx = ORDER_STATUS_STEPS.indexOf(status);
  if (idx === -1) return <span className={`text-xs px-2 py-1 font-semibold rounded-sm ${STATUS_COLORS[status] || 'bg-gray-100 text-gray-600'}`}>{STATUS_LABELS[status] || status}</span>;
  return (
    <div className="flex items-center gap-0 mt-3">
      {ORDER_STATUS_STEPS.map((step, i) => (
        <div key={step} className="flex items-center flex-1 last:flex-none">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 transition-colors ${i <= idx ? 'bg-brand-black text-white' : 'bg-brand-gray-100 text-brand-gray-400'}`}>
            {i < idx ? '✓' : i + 1}
          </div>
          <div className={`hidden sm:block text-[9px] tracking-wider uppercase ml-1 mr-2 ${i <= idx ? 'text-brand-black font-semibold' : 'text-brand-gray-300'}`}>
            {STATUS_LABELS[step]}
          </div>
          {i < ORDER_STATUS_STEPS.length - 1 && (
            <div className={`flex-1 h-px mx-1 ${i < idx ? 'bg-brand-black' : 'bg-brand-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

// ── Dashboard (logged-in) ─────────────────────────────────────────────────
function Dashboard() {
  const { user, profile, refreshProfile } = useAuth();
  const [tab, setTab]         = useState('orders');
  const [orders, setOrders]   = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({ fullName: '', phone: '' });
  const [saving, setSaving]   = useState(false);
  const [toast, setToast]     = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (profile) setProfileForm({ fullName: profile.full_name || '', phone: profile.phone || '' });
  }, [profile]);

  useEffect(() => {
    if (tab === 'orders') {
      setOrdersLoading(true);
      fetchOrders().then(setOrders).catch(console.error).finally(() => setOrdersLoading(false));
    }
  }, [tab]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      await updateProfile({ fullName: profileForm.fullName, phone: profileForm.phone });
      await refreshProfile();
      setToast({ msg: 'Profile updated successfully.', type: 'success' });
    } catch (err) {
      setToast({ msg: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadAvatar(file);
      await refreshProfile();
      setToast({ msg: 'Avatar updated.', type: 'success' });
    } catch (err) {
      setToast({ msg: err.message, type: 'error' });
    }
  };

  const tabs = [
    { id: 'orders',  label: 'My Orders',  Icon: Package },
    { id: 'profile', label: 'Profile',    Icon: User },
  ];

  return (
    <div className="pt-20 min-h-screen bg-brand-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="section-subtitle mb-1">Welcome back</p>
            <h1 className="font-serif text-3xl font-medium">{profile?.full_name || user?.email?.split('@')[0]}</h1>
          </div>
          <button onClick={handleSignOut} className="flex items-center gap-2 text-xs text-brand-gray-400 hover:text-brand-black transition-colors tracking-wider uppercase font-semibold">
            <LogOut size={15} /> Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="md:col-span-1">
            {/* Avatar */}
            <div className="bg-white p-6 shadow-card mb-4 text-center">
              <div className="relative inline-block mb-3">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-brand-gray-100 mx-auto">
                  {profile?.avatar_url
                    ? <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center"><User size={32} className="text-brand-gray-300" /></div>
                  }
                </div>
                <label className="absolute bottom-0 right-0 w-7 h-7 bg-brand-black rounded-full flex items-center justify-center cursor-pointer hover:bg-brand-gray-700 transition-colors">
                  <Camera size={13} className="text-white" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                </label>
              </div>
              <p className="font-medium text-sm">{profile?.full_name || '—'}</p>
              <p className="text-brand-gray-400 text-xs mt-0.5 truncate">{user?.email}</p>
            </div>

            {/* Nav */}
            <nav className="bg-white shadow-card overflow-hidden">
              {tabs.map(({ id, label, Icon }) => (
                <button key={id} onClick={() => setTab(id)}
                  className={`w-full flex items-center gap-3 px-5 py-4 text-sm font-medium transition-colors border-l-2 ${tab === id ? 'border-brand-black bg-brand-gray-50 text-brand-black' : 'border-transparent text-brand-gray-500 hover:text-brand-black hover:bg-brand-gray-50'}`}>
                  <Icon size={16} /> {label}
                  <ChevronRight size={14} className="ml-auto text-brand-gray-300" />
                </button>
              ))}
            </nav>
          </div>

          {/* Main content */}
          <div className="md:col-span-3">
            <AnimatePresence>{toast && <Toast msg={toast.msg} type={toast.type} />}</AnimatePresence>

            {/* ── Orders tab ── */}
            {tab === 'orders' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="font-serif text-2xl font-medium mb-6">Order History</h2>
                {ordersLoading ? (
                  <div className="space-y-4">
                    {[1,2,3].map(i => <div key={i} className="h-28 bg-brand-gray-100 animate-pulse" />)}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="bg-white shadow-card p-12 text-center">
                    <Package size={48} className="text-brand-gray-200 mx-auto mb-4" />
                    <p className="text-brand-gray-400 mb-6">You haven't placed any orders yet.</p>
                    <Link to="/women" className="btn-primary">Start Shopping</Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map(order => (
                      <div key={order.id} className="bg-white shadow-card overflow-hidden">
                        {/* Order header */}
                        <button
                          onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                          className="w-full flex items-center justify-between p-5 hover:bg-brand-gray-50 transition-colors text-left"
                        >
                          <div className="flex items-center gap-6">
                            <div>
                              <p className="text-[10px] text-brand-gray-400 tracking-widest uppercase mb-0.5">Order</p>
                              <p className="font-semibold text-sm">#{order.id}</p>
                            </div>
                            <div className="hidden sm:block">
                              <p className="text-[10px] text-brand-gray-400 tracking-widest uppercase mb-0.5">Date</p>
                              <p className="text-sm">{new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-brand-gray-400 tracking-widest uppercase mb-0.5">Total</p>
                              <p className="font-semibold text-sm">${Number(order.total).toFixed(2)}</p>
                            </div>
                            <span className={`text-[10px] px-2.5 py-1 font-semibold tracking-wider uppercase ${STATUS_COLORS[order.status]}`}>
                              {STATUS_LABELS[order.status]}
                            </span>
                          </div>
                          <ChevronRight size={16} className={`text-brand-gray-400 transition-transform ${expandedOrder === order.id ? 'rotate-90' : ''}`} />
                        </button>

                        {/* Expanded detail */}
                        <AnimatePresence>
                          {expandedOrder === order.id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="overflow-hidden border-t border-brand-gray-100"
                            >
                              <div className="p-5 space-y-5">
                                {/* Status tracker */}
                                <StatusTracker status={order.status} />

                                {/* Items */}
                                <div className="space-y-3 mt-4">
                                  {(order.order_items || []).map(item => (
                                    <div key={item.id} className="flex items-center gap-4">
                                      <div className="w-14 h-14 bg-brand-gray-100 overflow-hidden flex-shrink-0">
                                        {item.product_image && <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">{item.product_name}</p>
                                        <p className="text-xs text-brand-gray-400">Size: {item.selected_size} · Qty: {item.quantity}</p>
                                      </div>
                                      <p className="text-sm font-semibold flex-shrink-0">${Number(item.total_price).toFixed(2)}</p>
                                    </div>
                                  ))}
                                </div>

                                {/* Totals */}
                                <div className="border-t border-brand-gray-100 pt-4 space-y-1 text-sm">
                                  <div className="flex justify-between text-brand-gray-500"><span>Subtotal</span><span>${Number(order.subtotal).toFixed(2)}</span></div>
                                  <div className="flex justify-between text-brand-gray-500"><span>Shipping</span><span>{Number(order.shipping_cost) === 0 ? 'Free' : `$${Number(order.shipping_cost).toFixed(2)}`}</span></div>
                                  <div className="flex justify-between text-brand-gray-500"><span>Tax</span><span>${Number(order.tax).toFixed(2)}</span></div>
                                  <div className="flex justify-between font-semibold pt-1 border-t border-brand-gray-100"><span>Total</span><span>${Number(order.total).toFixed(2)}</span></div>
                                </div>

                                {/* Shipping address */}
                                {order.shipping_name && (
                                  <div className="bg-brand-gray-50 p-4 text-sm text-brand-gray-500">
                                    <p className="font-semibold text-brand-black mb-1">Shipping to</p>
                                    <p>{order.shipping_name}</p>
                                    <p>{order.shipping_city}, {order.shipping_country}</p>
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Profile tab ── */}
            {tab === 'profile' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="font-serif text-2xl font-medium mb-6">My Profile</h2>
                <form onSubmit={handleProfileSave} className="bg-white shadow-card p-8 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-brand-gray-500 mb-2">Full Name</label>
                      <input type="text" value={profileForm.fullName} onChange={e => setProfileForm(f => ({ ...f, fullName: e.target.value }))} className="input-field" placeholder="Jane Doe" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-brand-gray-500 mb-2">Email Address</label>
                      <input type="email" value={user?.email || ''} disabled className="input-field opacity-50 cursor-not-allowed" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-brand-gray-500 mb-2">Phone Number</label>
                      <input type="tel" value={profileForm.phone} onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} className="input-field" placeholder="+1 (555) 000-0000" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 pt-2">
                    <button type="submit" disabled={saving} className={`btn-primary ${saving ? 'opacity-60 cursor-not-allowed' : ''}`}>
                      {saving ? 'Saving…' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Page entry point ──────────────────────────────────────────────────────
export default function AccountPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-black border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return user ? <Dashboard /> : <AuthForms />;
}
