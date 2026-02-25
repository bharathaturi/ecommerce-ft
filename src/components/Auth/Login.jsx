import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginStart, loginSuccess, loginFailure } from '../../store/slices/authSlice';
import authService from '../../services/api/authService';

const showcaseProducts = [
  { name: 'Wireless Headphones', price: 'Rs. 2,999' },
  { name: 'Smart Watch', price: 'Rs. 4,499' },
  { name: 'Travel Backpack', price: 'Rs. 1,799' },
  { name: 'Running Shoes', price: 'Rs. 3,299' },
  { name: 'Bluetooth Speaker', price: 'Rs. 2,199' },
];

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(loginStart());

    try {
      const response = await authService.login(formData);
      const { token, user } = response.data;

      dispatch(
        loginSuccess({
          token,
          user,
        })
      );

      navigate('/');
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || 'Login failed. Please try again.';
      dispatch(loginFailure(errorMessage));
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1481437156560-3205f6a55735?auto=format&fit=crop&w=1600&q=80')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/85 via-slate-900/65 to-amber-900/60" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="hidden md:flex rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm p-8 text-white flex-col justify-between">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-amber-200">EcommercePro</p>
            <h2 className="mt-4 text-4xl font-bold leading-tight">Shop smarter with secure checkout and fast delivery.</h2>
          </div>
          <div className="auth-product-marquee">
            <div className="auth-product-track">
              {[...showcaseProducts, ...showcaseProducts].map((item, index) => (
                <div
                  key={`${item.name}-${index}`}
                  className="auth-product-card"
                  style={{ animationDelay: `${(index % showcaseProducts.length) * 0.15}s` }}
                >
                  <p className="auth-product-name">{item.name}</p>
                  <p className="auth-product-price">{item.price}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-2 text-sm text-slate-100/90">
            <p>Curated products across electronics, fashion, and home essentials.</p>
            <p>Track orders, manage cart, and check out in minutes.</p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/40 bg-white/95 backdrop-blur-md shadow-2xl p-8 w-full">
          <h1 className="text-3xl font-bold text-center mb-8 text-slate-800">Welcome Back</h1>

          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com"
                required
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="********"
                  required
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-sm text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white py-3 rounded-lg font-semibold hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="text-center mt-6 text-slate-600">
            Don't have an account?{' '}
            <Link to="/register" className="text-amber-700 font-semibold hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
