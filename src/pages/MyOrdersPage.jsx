import React, { useEffect, useState } from 'react';
import orderService from '../services/api/orderService';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await orderService.getMyOrders(1, 20);
      const payload = response?.data;
      const list =
        payload?.content ||
        payload?.orders ||
        (Array.isArray(payload) ? payload : []);
      setOrders(list);
    } catch (err) {
      console.error('Failed to load orders:', err);
      setError('Unable to load your orders right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancel = async (orderId) => {
    try {
      await orderService.cancelOrder(orderId);
      fetchOrders();
    } catch (err) {
      console.error('Failed to cancel order:', err);
      setError('Could not cancel this order.');
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 p-8 text-center">Loading orders...</div>;
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-6">My Orders</h1>
        {error ? <p className="text-red-600 mb-4">{error}</p> : null}

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-6">No orders found.</div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const id = order.orderId || order.id;
                  const status = order.status || 'PLACED';
                  return (
                    <tr key={id} className="border-t">
                      <td className="px-4 py-3">{id}</td>
                      <td className="px-4 py-3">
                        {order.orderDate ? new Date(order.orderDate).toLocaleDateString() : '-'}
                      </td>
                      <td className="px-4 py-3">{status}</td>
                      <td className="px-4 py-3">Rs. {order.totalAmount ?? order.total ?? 0}</td>
                      <td className="px-4 py-3">
                        {(status === 'PLACED' || status === 'PENDING') && id ? (
                          <button
                            onClick={() => handleCancel(id)}
                            className="text-red-600 hover:underline"
                          >
                            Cancel
                          </button>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrdersPage;
