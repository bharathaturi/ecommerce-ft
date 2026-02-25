// components/Cart/Cart.jsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import cartService from '../../services/api/cartService';

const Cart = () => {
  const dispatch = useDispatch();
  const { items, total } = useSelector(state => state.cart);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await cartService.getCart();
      dispatch(setCart(response.data));
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  const handleRemove = async (cartItemId) => {
    try {
      await cartService.removeFromCart(cartItemId);
      fetchCart();
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  return (
    <div className="cart-container">
      {items.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <>
          {items.map(item => (
            <div key={item.cartItemId} className="cart-item">
              <h3>{item.product.name}</h3>
              <p>₹{item.product.price}</p>
              <input 
                type="number" 
                value={item.quantity} 
                onChange={(e) => handleUpdateQuantity(item.cartItemId, e.target.value)}
              />
              <button onClick={() => handleRemove(item.cartItemId)}>Remove</button>
            </div>
          ))}
          <div className="cart-total">
            <h3>Total: ₹{total}</h3>
            <button>Proceed to Checkout</button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;
