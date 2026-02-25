import React, { useMemo, useState } from 'react';
import paymentQr from '../assets/payment-qr.png';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearCart } from '../store/slices/cartSlice';
import orderService from '../services/api/orderService';

const CheckoutPage = () => {
  const { items, total } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const pricing = useMemo(() => {
    const subtotal = Number(total || 0);
    const tax = Number((subtotal * 0.18).toFixed(2));
    const shipping = items.length > 0 ? 50 : 0;
    const grandTotal = Number((subtotal + tax + shipping).toFixed(2));
    return { subtotal, tax, shipping, grandTotal };
  }, [items.length, total]);

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [emiTenure, setEmiTenure] = useState('');

  // Import the QR code image relative to this file or from public folder
  // Assuming it was copied to src/assets/payment-qr.png
  // If we can't import dynamically easily without setup, we can try require or import at top
  // For now, let's assume standard Vite/Webpack asset handling
  // If the image copy worked, it should be in src/assets/payment-qr.png

  const [locationLoading, setLocationLoading] = useState(false);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setLocationLoading(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();

          if (data && data.address) {
            const addr = data.address;
            // Construct a readable address
            const street = addr.road || addr.pedestrian || addr.suburb || '';
            const house = addr.house_number || '';
            const area = addr.neighbourhood || addr.residential || '';
            const fullAddress = [house, street, area].filter(Boolean).join(', ');

            setShippingAddress(fullAddress || data.display_name);
            setCity(addr.city || addr.town || addr.village || addr.county || '');
            setZipCode(addr.postcode || '');
          } else {
            setError('Could not retrieve address details.');
          }
        } catch (err) {
          console.error('Reverse geocoding failed:', err);
          setError('Failed to fetch address details.');
        } finally {
          setLocationLoading(false);
        }
      },
      (err) => {
        console.error('Geolocation error:', err);
        setError('Unable to retrieve your location. Please check permissions.');
        setLocationLoading(false);
      }
    );
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    if (!items.length) {
      setError('Your cart is empty.');
      return;
    }

    if (!shippingAddress.trim() || !city.trim() || !zipCode.trim()) {
      setError('Please complete all shipping fields.');
      return;
    }

    if (paymentMethod === 'EMI' && !emiTenure) {
      setError('Please select an EMI tenure.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const finalPaymentMethod = paymentMethod === 'EMI' ? `EMI (${emiTenure} Months)` : paymentMethod;

      const payload = {
        items: items.map((item) => ({
          productId: item.product?.id,
          quantity: item.quantity,
        })),
        shippingAddress: `${shippingAddress}, ${city}, ${zipCode}`,
        paymentMethod: finalPaymentMethod, // Send selected payment method with details
        totalAmount: pricing.grandTotal,
      };

      const response = await orderService.createOrder(payload);
      const order = response.data;
      dispatch(clearCart());
      navigate('/order-confirmation', {
        state: {
          orderId: order.id,
          totalAmount: order.totalAmount,
          customerName: order.user?.name || 'Customer',
        },
      });
    } catch (err) {
      console.error('Failed to place order:', err);
      setError('Could not place order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!items.length) {
    return (
      <div className="min-h-screen py-10">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-8 text-center">
          <h1 className="text-3xl font-bold mb-4">Checkout</h1>
          <p className="text-gray-600 mb-6">Your cart is empty.</p>
          <button
            onClick={() => navigate('/products')}
            className="bg-indigo-600 text-white px-6 py-3 rounded hover:bg-indigo-700"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={handlePlaceOrder} className="lg:col-span-2 bg-white rounded-lg shadow p-6">
          <h1 className="text-3xl font-bold mb-6">Checkout</h1>

          <div className="space-y-6">
            {/* Shipping Details */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-800">1. Shipping Details</h2>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={locationLoading}
                  className="text-sm bg-indigo-50 text-indigo-700 px-3 py-1 rounded hover:bg-indigo-100 transition-colors flex items-center gap-1"
                >
                  {locationLoading ? (
                    'Locating...'
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                      </svg>
                      Use Current Location
                    </>
                  )}
                </button>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Address</label>
                <input
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  placeholder="Street address"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">City</label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                    placeholder="City"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">ZIP Code</label>
                  <input
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                    placeholder="ZIP"
                  />
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="space-y-4 pt-6 border-t">
              <h2 className="text-xl font-semibold text-gray-800">2. Payment Method</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { id: 'UPI', label: 'UPI (PhonePe, GPay, Paytm)', icon: '📱' },
                  { id: 'QR', label: 'QR Scanner', icon: '📷' },
                  { id: 'CARD', label: 'Credit / Debit Card', icon: '💳' },
                  { id: 'NET_BANKING', label: 'Net Banking', icon: '🏦' },
                  { id: 'EMI', label: 'EMI (Easy Installments)', icon: '📉' },
                  { id: 'COD', label: 'Cash on Delivery', icon: '💵' },
                ].map((method) => (
                  <label
                    key={method.id}
                    className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${paymentMethod === method.id
                      ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500'
                      : 'border-gray-200 hover:border-indigo-300'
                      }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="hidden" // Custom styling via parent
                    />
                    <span className="text-2xl mr-3">{method.icon}</span>
                    <span className="font-medium text-gray-700">{method.label}</span>
                  </label>
                ))}
              </div>

              {/* UPI Options */}
              {paymentMethod === 'UPI' && (
                <div className="mt-4 p-6 bg-gray-50 border border-gray-200 rounded-lg">
                  <h3 className="font-semibold mb-3">Select UPI App</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {['Google Pay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
                      <label key={app} className="flex items-center space-x-2 p-3 bg-white border rounded cursor-pointer hover:border-indigo-500">
                        <input type="radio" name="upiApp" className="text-indigo-600 focus:ring-indigo-500" />
                        <span>{app}</span>
                      </label>
                    ))}
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium mb-1">Or enter UPI ID</label>
                    <input type="text" placeholder="example@upi" className="w-full border border-gray-300 rounded px-3 py-2" />
                  </div>
                </div>
              )}

              {/* Net Banking Options */}
              {paymentMethod === 'NET_BANKING' && (
                <div className="mt-4 p-6 bg-gray-50 border border-gray-200 rounded-lg">
                  <h3 className="font-semibold mb-3">Select Bank</h3>
                  <select className="w-full border border-gray-300 rounded px-3 py-2 bg-white">
                    <option value="">Select your bank</option>
                    <option value="SBI">State Bank of India</option>
                    <option value="HDFC">HDFC Bank</option>
                    <option value="ICICI">ICICI Bank</option>
                    <option value="AXIS">Axis Bank</option>
                    <option value="KOTAK">Kotak Mahindra Bank</option>
                  </select>
                </div>
              )}

              {/* EMI Options */}
              {paymentMethod === 'EMI' && (
                <div className="mt-4 p-6 bg-gray-50 border border-gray-200 rounded-lg">
                  <h3 className="font-semibold mb-3">Select EMI Tenure (8% Interest p.a.)</h3>
                  <div className="space-y-3">
                    {[3, 6, 9].map((months) => {
                      // BMI Calculation: Principal + (Principal * Rate * Time)
                      const principal = pricing.grandTotal;
                      const rate = 0.08;
                      const timeInYears = months / 12;
                      const interest = principal * rate * timeInYears;
                      const totalPayable = principal + interest;
                      const monthlyEmi = totalPayable / months;

                      return (
                        <label
                          key={months}
                          className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-all ${emiTenure === months
                            ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-500'
                            : 'border-gray-200 bg-white hover:border-indigo-300'
                            }`}
                        >
                          <div className="flex items-center">
                            <input
                              type="radio"
                              name="emiTenure"
                              value={months}
                              checked={emiTenure === months}
                              onChange={() => setEmiTenure(months)}
                              className="text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                            />
                            <div className="ml-3">
                              <span className="block font-medium text-gray-900">{months} Months</span>
                              <span className="block text-sm text-gray-500">8% Interest p.a.</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="block font-bold text-indigo-600">Rs. {monthlyEmi.toFixed(2)} /mo</span>
                            <span className="block text-xs text-gray-500">Total: Rs. {totalPayable.toFixed(2)}</span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* QR Code Section - Only show if QR is selected */}
              {paymentMethod === 'QR' && (
                <div className="mt-4 p-6 bg-gray-50 border border-gray-200 rounded-lg flex flex-col items-center">
                  <p className="text-gray-700 font-medium mb-4">Scan to Pay via Any UPI App</p>
                  <div className="bg-white p-2 rounded shadow-sm">
                    {/* We use a relative path here assuming the image is in src/assets */}
                    {/* If using Vite/Create-React-App, require/import works better, but straightforward <img src=...> works if in public or configured */}
                    <img
                      src={paymentQr}
                      alt="Payment QR Code"
                      className="w-64 h-auto object-contain"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://placehold.co/250x250?text=QR+Code+Error';
                      }}
                    />
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Paytm • PhonePe • GPay • BHIM</p>
                </div>
              )}

              {/* Card Section - Placeholder */}
              {/* Card Details Form */}
              {paymentMethod === 'CARD' && (
                <div className="mt-4 p-6 bg-gray-50 border border-gray-200 rounded-lg space-y-4">
                  <h3 className="font-semibold text-gray-800">Enter Card Details</h3>
                  <div>
                    <label className="block text-sm font-medium mb-1">Card Number</label>
                    <input type="text" placeholder="XXXX XXXX XXXX XXXX" className="w-full border border-gray-300 rounded px-3 py-2" maxLength="19" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Cardholder Name</label>
                    <input type="text" placeholder="Name on Card" className="w-full border border-gray-300 rounded px-3 py-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Expiry Date</label>
                      <input type="text" placeholder="MM/YY" className="w-full border border-gray-300 rounded px-3 py-2" maxLength="5" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">CVV</label>
                      <input type="password" placeholder="123" className="w-full border border-gray-300 rounded px-3 py-2" maxLength="3" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {error ? <p className="mt-4 text-red-600">{error}</p> : null}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full bg-indigo-600 text-white px-6 py-4 rounded-lg font-bold text-lg hover:bg-indigo-700 disabled:opacity-60 shadow-lg transition-transform active:scale-95"
          >
            {submitting ? 'Placing Order...' : `Pay Rs. ${pricing.grandTotal.toFixed(2)}`}
          </button>
        </form>


        <div className="bg-white rounded-lg shadow p-6 h-fit">
          <h2 className="text-2xl font-bold mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            {items.map((item) => (
              <div key={item.cartItemId} className="flex justify-between">
                <span>{item.product?.name || 'Item'} x {item.quantity}</span>
                <span>Rs. {(item.product?.price || 0) * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="border-t mt-4 pt-4 space-y-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>Rs. {pricing.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>Rs. {pricing.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>Rs. {pricing.shipping.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t">
              <span>Total</span>
              <span>Rs. {pricing.grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
