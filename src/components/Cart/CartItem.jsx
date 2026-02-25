import { useDispatch } from 'react-redux';
import { removeFromCart, updateQuantity } from '../../store/slices/cartSlice';

export default function CartItem({ item }) {
  const dispatch = useDispatch();

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity > 0) {
      dispatch(updateQuantity({ id: item.id, quantity: newQuantity }));
    }
  };

  const handleRemove = () => {
    dispatch(removeFromCart(item.id));
  };

  return (
    <div className="card flex items-center gap-4 p-6 hover:shadow-lg transition-all">
      {/* Product Image */}
      <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
        📦
      </div>

      {/* Product Info */}
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-lg mb-1 truncate">{item.name}</h3>
        <p className="text-gray-600 text-sm mb-2">₹{item.price}</p>
      </div>

      {/* Quantity Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => handleQuantityChange(item.quantity - 1)}
          className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-lg font-bold transition-colors"
          disabled={item.quantity <= 1}
        >
          -
        </button>
        <span className="w-12 text-center font-semibold text-lg">{item.quantity}</span>
        <button
          onClick={() => handleQuantityChange(item.quantity + 1)}
          className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-lg font-bold transition-colors"
        >
          +
        </button>
      </div>

      {/* Price & Remove */}
      <div className="text-right flex flex-col items-end gap-1">
        <span className="font-bold text-xl text-indigo-600">
          ₹{(item.price * item.quantity).toLocaleString()}
        </span>
        <button
          onClick={handleRemove}
          className="text-red-500 hover:text-red-700 text-sm font-medium hover:underline transition-colors"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
