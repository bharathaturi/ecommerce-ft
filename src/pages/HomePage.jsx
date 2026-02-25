import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import productService from '../services/api/productService';
import wishlistService from '../services/api/wishlistService';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [wishlist, setWishlist] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchFeaturedProducts();
    if (user) {
      fetchWishlist();
    }
  }, [user]);

  const fetchWishlist = async () => {
    try {
      const response = await wishlistService.getWishlist();
      const wishlistIds = new Set(response.data.map(item => item.id));
      setWishlist(wishlistIds);
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
    }
  };

  const fetchFeaturedProducts = async () => {
    try {
      const response = await productService.getAllProducts(
        { isFeatured: true },
        1,
        6
      );
      // Backend returns a simple List<ProductDTO>, not a paginated response
      const data = response.data;
      setProducts(Array.isArray(data) ? data : data.content || []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product) => {
    dispatch(addToCart({
      product,
      quantity: 1,
    }));
    alert('Product added to cart!');
  };

  const handleToggleWishlist = async (e, product) => {
    e.stopPropagation();
    if (!user) {
      alert('Please login to use wishlist');
      navigate('/login');
      return;
    }

    try {
      if (wishlist.has(product.id)) {
        await wishlistService.removeFromWishlist(product.id);
        setWishlist(prev => {
          const newWishlist = new Set(prev);
          newWishlist.delete(product.id);
          return newWishlist;
        });
        alert('Product removed from wishlist');
      } else {
        await wishlistService.addToWishlist(product.id);
        setWishlist(prev => new Set(prev).add(product.id));
        alert('Product added to wishlist!');
      }
    } catch (error) {
      console.error('Failed to toggle wishlist:', error);
      alert('Failed to update wishlist');
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">Welcome to EcommercePro</h1>
          <p className="text-xl mb-8">Discover amazing products at unbeatable prices</p>
          <button
            onClick={() => navigate('/products')}
            className="bg-white text-indigo-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Shop Now
          </button>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-8">Featured Products</h2>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow overflow-hidden">
                <div className="h-48 bg-white flex items-center justify-center overflow-hidden relative">
                  <img
                    src={product.imageUrl || 'https://placehold.co/600x400?text=No+Image'}
                    alt={product.name}
                    className="w-full h-full object-contain"
                  />
                  <button
                    className={`absolute top-2 right-2 p-2 rounded-full bg-white/90 shadow hover:bg-white transition-colors ${wishlist.has(product.id) ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                      }`}
                    title={wishlist.has(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                    onClick={(e) => handleToggleWishlist(e, product)}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill={wishlist.has(product.id) ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                    </svg>
                  </button>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2 line-clamp-2">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>

                  <div className="flex items-center justify-between mb-4">
                    <div>
                      {product.discountPrice ? (
                        <>
                          <span className="text-2xl font-bold text-indigo-600">₹{product.discountPrice}</span>
                          <span className="text-sm text-gray-500 line-through ml-2">₹{product.price}</span>
                        </>
                      ) : (
                        <span className="text-2xl font-bold text-indigo-600">₹{product.price}</span>
                      )}
                    </div>
                    <div className="text-yellow-500">⭐ {product.rating || 0}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm"
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={() => {
                        dispatch(addToCart({ product, quantity: 1 }));
                        navigate('/checkout');
                      }}
                      className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium text-sm"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
