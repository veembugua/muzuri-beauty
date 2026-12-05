import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { getAllOrders } from "../services/orderService";
import type { Order } from "../types";
import toast from "react-hot-toast";

const BusinessOwnerDashboard = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchOrders = async () => {
      try {
        const data = await getAllOrders();
        if (isMounted) setOrders(data);
      } catch {
        if (isMounted) toast.error("Failed to load orders");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchOrders();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/business-owner/login");
    toast.success("Logged out");
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
    }).format(price);

  // Calculate Stats
  const totalRevenue = orders
    .filter(
      (o) =>
        o.status === "paid" ||
        o.status === "packed" ||
        o.status === "dispatched",
    )
    .reduce((sum, order) => sum + order.totalAmount, 0);

  const pendingPaymentCount = orders.filter(
    (o) => o.status === "pending",
  ).length;
  const toPackCount = orders.filter((o) => o.status === "paid").length;

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );

  return (
    <div className="min-h-screen bg-cream-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gray-900">
              Business Overview
            </h1>
            <p className="text-gray-600 mt-1">
              Welcome back. Here is how your business is doing today.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition"
          >
            Logout
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-500">
            <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">
              Total Revenue (Paid)
            </p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {formatPrice(totalRevenue)}
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-yellow-500">
            <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">
              Pending Payment
            </p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {pendingPaymentCount} Orders
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
            <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">
              Ready to Pack
            </p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {toPackCount} Orders
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-4 mb-8">
          <Link
            to="/admin/fulfillment"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition shadow-sm"
          >
            📦 Go to Packing & Dispatch
          </Link>
          <Link
            to="/admin/orders"
            className="px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition shadow-sm"
          >
            📋 View All Order Details
          </Link>
        </div>

        {/* Recent Orders Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Orders
            </h2>
          </div>

          {orders.length === 0 ? (
            <div className="p-12 text-center text-gray-500">No orders yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-sm uppercase">
                  <tr>
                    <th className="px-6 py-3">Order ID</th>
                    <th className="px-6 py-3">Customer</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.slice(0, 10).map(
                    (
                      order, // Show only the 10 most recent
                    ) => (
                      <tr
                        key={order.id}
                        className="hover:bg-gray-50 transition"
                      >
                        <td className="px-6 py-4 font-mono text-sm text-gray-900">
                          #{order.id.slice(-6).toUpperCase()}
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-medium text-gray-900">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.customerPhone}
                          </p>
                        </td>
                        <td className="px-6 py-4 font-bold text-gray-900">
                          {formatPrice(order.totalAmount)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2 py-1 text-xs font-bold rounded-full ${
                              order.status === "pending"
                                ? "bg-yellow-100 text-yellow-800"
                                : order.status === "paid"
                                  ? "bg-green-100 text-green-800"
                                  : order.status === "packed"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-gray-800 text-white"
                            }`}
                          >
                            {order.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BusinessOwnerDashboard;
