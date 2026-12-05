import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllOrders, updateOrderStatus } from "../../services/orderService";
import type { Order } from "../../types";
import toast from "react-hot-toast";

const Fulfillment = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"paid" | "packed" | "dispatched">(
    "paid",
  );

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

  const handleStatusUpdate = async (
    orderId: string,
    newStatus: "paid" | "packed" | "dispatched",
  ) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast.success(`Order marked as ${newStatus.toUpperCase()}!`);
      const data = await getAllOrders();
      setOrders(data);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
    }).format(price);

  // Filter orders based on the selected tab
  const filteredOrders = orders.filter((order) => order.status === filter);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );

  return (
    <div className="min-h-screen bg-cream-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gray-900">
              Order Fulfillment
            </h1>
            <p className="text-gray-600 mt-1">
              Pack and dispatch customer orders.
            </p>
          </div>
          <Link
            to="/admin/dashboard"
            className="text-rose-600 hover:text-rose-700 font-medium"
          >
            ← Back to Dashboard
          </Link>
        </div>

        {/* Workflow Tabs */}
        <div className="flex gap-2 mb-6 bg-white p-1 rounded-lg shadow-sm w-fit overflow-x-auto">
          <button
            onClick={() => setFilter("paid")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition whitespace-nowrap ${filter === "paid" ? "bg-green-600 text-white shadow" : "text-gray-600 hover:bg-gray-50"}`}
          >
            Ready to Pack ({orders.filter((o) => o.status === "paid").length})
          </button>
          <button
            onClick={() => setFilter("packed")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition whitespace-nowrap ${filter === "packed" ? "bg-blue-600 text-white shadow" : "text-gray-600 hover:bg-gray-50"}`}
          >
            Packed ({orders.filter((o) => o.status === "packed").length})
          </button>
          <button
            onClick={() => setFilter("dispatched")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition whitespace-nowrap ${filter === "dispatched" ? "bg-gray-800 text-white shadow" : "text-gray-600 hover:bg-gray-50"}`}
          >
            Dispatched ({orders.filter((o) => o.status === "dispatched").length}
            )
          </button>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center text-gray-500">
            No orders in this stage.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-gray-900">
                      Order #{order.id.slice(-6).toUpperCase()}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-lg font-bold text-rose-600">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>

                <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm space-y-1">
                  <p>
                    <span className="text-gray-500">Customer:</span>{" "}
                    <span className="font-medium">{order.customerName}</span>
                  </p>
                  <p>
                    <span className="text-gray-500">Phone:</span>{" "}
                    <span className="font-medium">{order.customerPhone}</span>
                  </p>
                  <p>
                    <span className="text-gray-500">Address:</span>{" "}
                    <span className="font-medium">{order.customerAddress}</span>
                  </p>
                </div>

                <ul className="space-y-2 mb-4">
                  {order.items.map((item, idx) => (
                    <li
                      key={idx}
                      className="text-sm text-gray-700 flex justify-between border-b border-gray-100 pb-1 last:border-0"
                    >
                      <span>
                        {item.quantity}x {item.productName}{" "}
                        {item.size && `(${item.size})`}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Action Buttons based on current status */}
                <div className="flex gap-2">
                  {filter === "paid" && (
                    <button
                      onClick={() => handleStatusUpdate(order.id, "packed")}
                      className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                    >
                      ✓ Mark as Packed
                    </button>
                  )}
                  {filter === "packed" && (
                    <button
                      onClick={() => handleStatusUpdate(order.id, "dispatched")}
                      className="flex-1 py-2 bg-gray-800 text-white rounded-lg text-sm font-medium hover:bg-gray-900 transition"
                    >
                      🚚 Mark as Dispatched
                    </button>
                  )}
                  {filter === "dispatched" && (
                    <span className="flex-1 py-2 bg-green-100 text-green-800 rounded-lg text-sm font-medium text-center">
                      ✅ Order Completed
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Fulfillment;
