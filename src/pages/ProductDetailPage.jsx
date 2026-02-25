import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { addToCart } from '../store/slices/cartSlice';
import productService from '../services/api/productService';
import wishlistService from '../services/api/wishlistService';

const ProductDetailPage = () => {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isInWishlist, setIsInWishlist] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await productService.getProductById(productId);
        const data = response?.data?.content || response?.data;
        setProduct(data || null);
      } catch (err) {
        console.error('Failed to fetch product details:', err);
        setError('Unable to load this product right now.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  useEffect(() => {
    if (user && product) {
      checkWishlistStatus();
    }
  }, [user, product]);

  const checkWishlistStatus = async () => {
    try {
      const response = await wishlistService.getWishlist();
      const wishlistIds = response.data.map(item => item.id);
      setIsInWishlist(wishlistIds.includes(product.id));
    } catch (error) {
      console.error('Failed to check wishlist status:', error);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;

    dispatch(
      addToCart({
        product,
        quantity: 1,
      })
    );
    alert('Product added to cart.');
  };

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to use wishlist');
      navigate('/login');
      return;
    }

    try {
      if (isInWishlist) {
        await wishlistService.removeFromWishlist(product.id);
        setIsInWishlist(false);
        alert('Product removed from wishlist');
      } else {
        await wishlistService.addToWishlist(product.id);
        setIsInWishlist(true);
        alert('Product added to wishlist!');
      }
    } catch (error) {
      console.error('Failed to toggle wishlist:', error);
      alert('Failed to update wishlist');
    }
  };

  if (loading) {
    return <div className="min-h-screen p-8 text-center">Loading product details...</div>;
  }

  if (error || !product) {
    return (
      <div className="min-h-screen p-8">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-6">
          <p className="text-red-600 mb-4">{error || 'Product not found.'}</p>
          <button
            onClick={() => navigate('/products')}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  const displayPrice = product.discountPrice || product.price || 0;

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4">
        <button
          onClick={() => navigate('/products')}
          className="mb-6 text-indigo-600 hover:text-indigo-800 font-medium"
        >
          Back to Products
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white rounded-xl shadow p-6">
          <div className="h-96 bg-white rounded-lg flex items-center justify-center overflow-hidden relative">
            <img
              src={product.imageUrl || 'https://placehold.co/600x400?text=No+Image'}
              alt={product.name}
              className="w-full h-full object-contain"
            />
            <button
              className={`absolute top-4 right-4 p-3 rounded-full bg-white/90 shadow-md hover:bg-white transition-colors ${isInWishlist ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                }`}
              title={isInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
              onClick={handleToggleWishlist}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill={isInWishlist ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
            </button>
          </div>

          <div>
            <h1 className="text-3xl font-bold mb-3">{product.name || 'Unnamed Product'}</h1>
            <p className="text-gray-600 mb-6">{product.description || 'No description available.'}</p>

            <div className="mb-4">
              <span className="text-3xl font-bold text-indigo-600">Rs. {displayPrice}</span>
              {product.discountPrice && product.price ? (
                <span className="text-gray-500 line-through ml-3">Rs. {product.price}</span>
              ) : null}
            </div>

            <p className="text-sm text-gray-500 mb-6">
              Rating: {product.rating || 0} | Category: {product.category || 'General'}
            </p>

            <div className="flex space-x-4">
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-gray-100 text-gray-800 px-8 py-3 rounded-lg hover:bg-gray-200 font-semibold transition-colors"
              >
                Add to Cart
              </button>
              <button
                onClick={() => {
                  dispatch(addToCart({ product, quantity: 1 }));
                  navigate('/checkout');
                }}
                className="flex-1 bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 font-semibold shadow-lg transition-transform active:scale-95"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
