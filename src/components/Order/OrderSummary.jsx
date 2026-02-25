import { useSelector } from 'react-redux';

export default function OrderSummary() {
  const { items, totalPrice } = useSelector(state => state.cart);

  const subtotal = totalPrice;
  const shipping = 50;
  const tax = Math.round(totalPrice * 0.18);
  const total = subtotal + shipping + tax;

  return (
    <div className="card p-8 lg:w-96 h-fit sticky top-24">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Order Summary</h2>
      
      <div className="space-y-3 mb-8">
        {items.slice(0, 3).map(item => (
          <div key={item.id} className="flex justify-between text-sm">
            <span>{item.name} × {item.quantity}</span>
            <span>₹{(item.price * item.quantity).toLocaleString()}</span>
          </div>
        ))}
        {items.length > 3 && (
          <div className="text-sm text-gray-500">+ {items.length - 3} more items</div>
        )}
      </div>

      <div className="space-y-3 mb-8 border-t pt-6">
        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span>₹{subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span>Shipping:</span>
          <span>₹50</span>
        </div>
        <div className="flex justify-between font-semibold">
          <span>Tax (18%):</span>
          <span>₹{tax.toLocaleString()}</span>
        </div>
      </div>

      <div className="bg-indigo-50 p-4 rounded-lg mb-6">
        <div className="flex justify-between text-xl font-bold text-indigo-900">
          <span>Total:</span>
          <span>₹{total.toLocaleString()}</span>
        </div>
      </div>

      <div className="space-y-2 text-xs text-gray-600">
        <p>Safe & Secure Payment</p>
        <p>Free returns within 30 days</p>
        <p>EMI options available</p>
      </div>
    </div>
  );
}
