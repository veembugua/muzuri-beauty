import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchAllProducts,
  toggleNewArrival,
} from "../../services/productService";
import type { Product } from "../../types";
import toast from "react-hot-toast";

const ManageNewArrivals = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadProducts = async () => {
      try {
        const data = await fetchAllProducts();
        if (isMounted) setProducts(data);
      } catch {
        if (isMounted) toast.error("Failed to load products");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggle = async (product: Product) => {
    const newStatus = !product.isNewArrival;
    try {
      await toggleNewArrival(product.id, newStatus);
      // Update local state immediately for smooth UI
      setProducts(
        products.map((p) =>
          p.id === product.id ? { ...p, isNewArrival: newStatus } : p,
        ),
      );
      toast.success(
        newStatus ? "Added to New Arrivals!" : "Removed from New Arrivals",
      );
    } catch {
      toast.error("Failed to update status");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gray-900">
              Manage New Arrivals
            </h1>
            <p className="text-gray-600 mt-1">
              Select which products appear in the "New Arrivals" section on the
              homepage.
            </p>
          </div>
          <Link
            to="/admin/dashboard"
            className="text-rose-600 hover:text-rose-700 font-medium"
          >
            ← Back to Dashboard
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center text-gray-500">
            No products found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className={`bg-white rounded-xl shadow-md p-4 flex gap-4 border-2 transition ${product.isNewArrival ? "border-rose-500" : "border-transparent"}`}
              >
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-20 h-24 object-cover rounded-lg"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif font-semibold text-gray-900 truncate">
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-500 capitalize">
                      {product.category}
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggle(product)}
                    className={`w-full py-2 rounded-lg text-sm font-medium transition ${
                      product.isNewArrival
                        ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        : "bg-rose-600 text-white hover:bg-rose-700"
                    }`}
                  >
                    {product.isNewArrival
                      ? "✓ Remove from New Arrivals"
                      : "+ Add to New Arrivals"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageNewArrivals;
