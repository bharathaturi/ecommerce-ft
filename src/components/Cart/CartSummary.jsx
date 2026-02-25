import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

export default function CartSummary() {
  const { items, totalPrice, totalQuantity } = useSelector(state => state.cart);
  const navigate = useNavigate();

  const subtotal = totalPrice;
  const shipping = 50;
  const tax = Math.round(totalPrice * 0.18);
  const total = subtotal + shipping + tax;

  if (totalQuantity === 0) return null;

  return (
    <div className="card p-8 w-full max-w-md h-fit sticky top-24">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Order Summary</h2>

      <div className="space-y-3 mb-6">
        <div className="flex justify-between text-lg">
          <span>Subtotal ({totalQuantity} items):</span>
          <span>₹{subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Shipping:</span>
          <span className="text-sm">₹50</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Tax (18%):</span>
          <span className="text-sm">₹{tax.toLocaleString()}</span>
        </div>
      </div>

      <div className="border-t pt-6 mb-6">
        <div className="flex justify-between text-2xl font-bold mb-6">
          <span>Total:</span>
          <span>₹{total.toLocaleString()}</span>
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => navigate('/checkout')}
          className="btn btn-primary w-full py-3 text-lg font-semibold"
        >
          Proceed to Checkout →
        </button>
        <button className="btn btn-secondary w-full py-3">
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
