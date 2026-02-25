import React, { useEffect, useState } from 'react';
import productService from '../services/api/productService';
import orderService from '../services/api/orderService';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const [productRes, orderRes] = await Promise.all([
          productService.getAllProducts({}, 1, 1),
          orderService.getMyOrders(1, 50),
        ]);

        const productCount =
          productRes?.data?.totalElements ||
          productRes?.data?.content?.length ||
          0;
        const orders =
          orderRes?.data?.content ||
          orderRes?.data?.orders ||
          (Array.isArray(orderRes?.data) ? orderRes.data : []);
        const revenue = orders.reduce(
          (sum, order) => sum + Number(order.totalAmount ?? order.total ?? 0),
          0
        );

        setStats({
          products: productCount,
          orders: orders.length,
          revenue,
        });
      } catch (err) {
        console.error('Failed to fetch admin stats:', err);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

        {loading ? (
          <div className="bg-white rounded-lg shadow p-6">Loading dashboard...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-500 mb-2">Total Products</p>
              <p className="text-3xl font-bold">{stats.products}</p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-500 mb-2">Orders Tracked</p>
              <p className="text-3xl font-bold">{stats.orders}</p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-500 mb-2">Estimated Revenue</p>
              <p className="text-3xl font-bold">Rs. {stats.revenue.toFixed(2)}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
