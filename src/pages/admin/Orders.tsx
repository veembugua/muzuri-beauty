import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllOrders, updateOrderStatus } from "../../services/orderService";
import type { Order } from "../../types";
import toast from "react-hot-toast";

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "paid">("all");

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

  const handleMarkAsPaid = async (order: Order) => {
    if (
      !window.confirm(
        `Mark Order #${order.id.slice(-6).toUpperCase()} as PAID?`,
      )
    )
      return;
    try {
      await updateOrderStatus(order.id, "paid");
      toast.success("Order marked as paid!");
      const data = await getAllOrders();
      setOrders(data);
    } catch {
      toast.error("Failed to update order");
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
    }).format(price);
  const formatDate = (date: Date) =>
    new Date(date).toLocaleDateString("en-KE", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const filteredOrders = orders.filter((order) => {
    if (filter === "pending") return order.status === "pending";
    if (filter === "paid")
      return (
        order.status === "paid" ||
        order.status === "packed" ||
        order.status === "dispatched"
      );
    return true;
  });

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );

  return (
    <div className="min-h-screen bg-cream-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gray-900">
              Order Management
            </h1>
            <p className="text-gray-600 mt-1">
              Track payments and manage deliveries.
            </p>
          </div>
          <Link
            to="/admin/dashboard"
            className="text-rose-600 hover:text-rose-700 font-medium"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <div className="flex gap-2 mb-6 bg-white p-1 rounded-lg shadow-sm w-fit">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${filter === "all" ? "bg-rose-600 text-white shadow" : "text-gray-600 hover:bg-gray-50"}`}
          >
            All Orders ({orders.length})
          </button>
          <button
            onClick={() => setFilter("pending")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${filter === "pending" ? "bg-yellow-500 text-white shadow" : "text-gray-600 hover:bg-gray-50"}`}
          >
            Pending Payment (
            {orders.filter((o) => o.status === "pending").length})
          </button>
          <button
            onClick={() => setFilter("paid")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${filter === "paid" ? "bg-green-600 text-white shadow" : "text-gray-600 hover:bg-gray-50"}`}
          >
            Paid & Processing (
            {
              orders.filter(
                (o) =>
                  o.status === "paid" ||
                  o.status === "packed" ||
                  o.status === "dispatched",
              ).length
            }
            )
          </button>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center text-gray-500">
            No orders found in this category.
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => {
              const isPaid =
                order.status === "paid" ||
                order.status === "packed" ||
                order.status === "dispatched";
              return (
                <div
                  key={order.id}
                  className={`bg-white rounded-xl shadow-md overflow-hidden border-l-4 ${isPaid ? "border-green-500" : "border-yellow-500"}`}
                >
                  <div className="p-6">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-6 gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          Order #{order.id.slice(-6).toUpperCase()}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-bold ${isPaid ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}
                        >
                          {isPaid
                            ? `✅ ${order.status.toUpperCase()}`
                            : "⏳ PENDING PAYMENT"}
                        </span>
                        <p className="text-xl font-bold text-rose-600">
                          {formatPrice(order.totalAmount)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                        <h4 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">
                          Customer Details
                        </h4>
                        <div className="text-sm space-y-1">
                          <p>
                            <span className="text-gray-500">Name:</span>{" "}
                            <span className="font-medium text-gray-900">
                              {order.customerName || "N/A"}
                            </span>
                          </p>
                          <p>
                            <span className="text-gray-500">Phone:</span>{" "}
                            <span className="font-medium text-gray-900">
                              {order.customerPhone || "N/A"}
                            </span>
                          </p>
                          <p>
                            <span className="text-gray-500">Address:</span>{" "}
                            <span className="font-medium text-gray-900">
                              {order.customerAddress || "N/A"}
                            </span>
                          </p>
                          <p>
                            <span className="text-gray-500">Payment:</span>{" "}
                            <span className="font-medium text-gray-900">
                              {order.paymentMethod || "N/A"}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 text-sm uppercase tracking-wide mb-3">
                          Items Ordered
                        </h4>
                        <ul className="space-y-2">
                          {order.items.map((item, idx) => (
                            <li
                              key={idx}
                              className="text-sm text-gray-700 flex justify-between border-b border-gray-100 pb-2 last:border-0"
                            >
                              <span>
                                <span className="font-bold text-gray-900">
                                  {item.quantity}x
                                </span>{" "}
                                {item.productName}{" "}
                                {item.size && (
                                  <span className="text-gray-500 text-xs ml-1">
                                    ({item.size})
                                  </span>
                                )}
                              </span>
                              <span className="font-medium">
                                {formatPrice(item.price * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {!isPaid && (
                    <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end">
                      <button
                        onClick={() => handleMarkAsPaid(order)}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition shadow-sm flex items-center gap-2"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Confirm Payment Received
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
