import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';
import wishlistService from '../services/api/wishlistService';

const WishlistPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetchWishlist();
  }, [user]);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const response = await wishlistService.getWishlist();
      setWishlistItems(response.data);
    } catch (err) {
      console.error('Failed to fetch wishlist:', err);
      setError('Failed to load wishlist.');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (id) => {
    try {
      await wishlistService.removeFromWishlist(id);
      setWishlistItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error('Failed to remove item:', err);
      alert('Failed to remove item from wishlist');
    }
  };

  const handleMoveToCart = (item) => {
    dispatch(addToCart({
      product: item,
      quantity: 1,
    }));
    // Optional: Remove from wishlist after moving to cart
    removeFromWishlist(item.id);
    navigate('/cart');
  };

  if (!user) {
    return (
      <div className="min-h-screen py-10 px-4 text-center">
        <h2 className="text-xl font-bold mb-4">Please login to view your wishlist</h2>
        <button
          onClick={() => navigate('/login')}
          className="bg-indigo-600 text-white px-5 py-2 rounded-lg"
        >
          Login
        </button>
      </div>
    );
  }

  if (loading) {
    return <div className="min-h-screen py-10 px-4 text-center">Loading wishlist...</div>;
  }

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Wishlist</h1>
            <p className="text-slate-600 mt-1">
              Save products here and move them to cart when ready.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="bg-slate-900 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-slate-800 transition-colors"
          >
            Browse Products
          </button>
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        {wishlistItems.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <p className="text-lg font-semibold text-slate-800">Your wishlist is empty.</p>
            <p className="text-slate-600 mt-2">Explore products and add your favorites.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {wishlistItems.map((item) => (
              <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="h-40 rounded-lg bg-slate-50 mb-4 flex items-center justify-center overflow-hidden">
                  <img
                    src={item.imageUrl || 'https://placehold.co/600x400?text=No+Image'}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="text-xs uppercase tracking-wide text-slate-500">{item.category}</p>
                <h2 className="mt-1 text-lg font-semibold text-slate-900 line-clamp-1">{item.name}</h2>
                <div className="mt-2">
                  {item.discountPrice ? (
                    <>
                      <span className="text-indigo-700 font-bold mr-2">Rs. {item.discountPrice}</span>
                      <span className="text-slate-400 line-through text-sm">Rs. {item.price}</span>
                    </>
                  ) : (
                    <span className="text-indigo-700 font-bold">Rs. {item.price}</span>
                  )}
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleMoveToCart(item)}
                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                  >
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(item.id)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
