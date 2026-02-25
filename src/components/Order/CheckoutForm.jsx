import { useState } from 'react';
import { useSelector } from 'react-redux';

export default function CheckoutForm({ onSubmit }) {
  const { items, totalPrice } = useSelector(state => state.cart);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    paymentMethod: 'online',
  });
  const [errors, setErrors] = useState({});

  const shipping = 50;
  const tax = Math.round(totalPrice * 0.18);
  const total = totalPrice + shipping + tax;

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit({ ...formData, total });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  return (
    <div className="card p-8 max-w-2xl">
      <h2 className="text-2xl font-bold mb-8">Shipping Information</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Full Name *</label>
            <input
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className={`input-field ${errors.fullName ? 'border-red-500' : ''}`}
            />
            {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Email *</label>
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className={`input-field ${errors.email ? 'border-red-500' : ''}`}
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Phone *</label>
            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={`input-field ${errors.phone ? 'border-red-500' : ''}`}
            />
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Zip Code</label>
            <input name="zipCode" value={formData.zipCode} onChange={handleChange} className="input-field" />
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="block text-sm font-semibold mb-2">Address *</label>
          <textarea
            name="address"
            rows="3"
            value={formData.address}
            onChange={handleChange}
            className={`input-field resize-none ${errors.address ? 'border-red-500' : ''}`}
            placeholder="Street address, apartment, etc."
          />
          {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2">City</label>
            <input name="city" value={formData.city} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">State</label>
            <input name="state" value={formData.state} onChange={handleChange} className="input-field" />
          </div>
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-semibold mb-4">Payment Method</label>
          <div className="flex gap-4">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="paymentMethod"
                value="online"
                checked={formData.paymentMethod === 'online'}
                onChange={handleChange}
                className="w-4 h-4 text-indigo-600"
              />
              <span>Pay Online (Razorpay)</span>
            </label>
          </div>
        </div>

        <button type="submit" className="btn btn-primary w-full py-4 text-lg font-semibold">
          Proceed to Payment
        </button>
      </form>
    </div>
  );
}
