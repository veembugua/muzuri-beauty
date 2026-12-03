import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { fetchProductById } from "../services/productService";
import { useCart } from "../contexts/CartContext";
import type { Product } from "../types";
import toast from "react-hot-toast";

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  // ✅ Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState<"cart" | "order">("cart");
  const [modalSize, setModalSize] = useState("");
  const [modalColor, setModalColor] = useState("");
  const [modalQty, setModalQty] = useState(1);

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) return;
      try {
        const data = await fetchProductById(id);
        if (data) {
          setProduct(data);
          setModalSize(data.sizes?.[0] || "");
          setModalColor(data.colors?.[0] || "");
        } else {
          toast.error("Product not found");
          navigate("/shop");
        }
      } catch {
        toast.error("Failed to load product");
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id, navigate]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
    }).format(price);
  };

  // ✅ Opens the modal and sets which button was clicked
  const openModal = (action: "cart" | "order") => {
    setModalAction(action);
    setModalQty(1);
    setModalSize(product?.sizes?.[0] || "");
    setModalColor(product?.colors?.[0] || "");
    setIsModalOpen(true);
  };

  // ✅ Handles the "OK" button click inside the modal
  const handleModalConfirm = () => {
    if (!product) return;
    if (product.sizes?.length && !modalSize) {
      toast.error("Please select a size");
      return;
    }
    if (product.colors?.length && !modalColor) {
      toast.error("Please select a color");
      return;
    }

    // Add to cart
    addToCart(product, modalQty, modalSize, modalColor);
    setIsModalOpen(false);

    if (modalAction === "cart") {
      toast.success(`Added ${modalQty} x ${product.name} to cart!`);
    } else {
      toast.success("Redirecting to checkout...");
      navigate("/checkout"); // Redirect to checkout page
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-cream-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <Link
          to="/shop"
          className="text-rose-600 hover:text-rose-700 font-medium mb-6 inline-block"
        >
          ← Back to Shop
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div>
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white shadow-md mb-4">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition ${
                      selectedImage === idx
                        ? "border-rose-600"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="bg-white rounded-xl shadow-md p-6 lg:p-8 flex flex-col">
            <span className="text-sm text-rose-600 font-medium uppercase tracking-wide">
              {product.category}
            </span>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 mt-2 mb-4">
              {product.name}
            </h1>
            <p className="text-3xl font-bold text-rose-600 mb-6">
              {formatPrice(product.price)}
            </p>
            <p className="text-gray-700 leading-relaxed mb-6">
              {product.description}
            </p>

            <div className="mb-6">
              {product.inStock ? (
                <p className="text-green-600 font-medium">
                  ✓ In Stock ({product.stockCount} available)
                </p>
              ) : (
                <p className="text-red-600 font-medium">✗ Out of Stock</p>
              )}
            </div>

            {/* ✅ The Two Main Buttons */}
            <div className="space-y-3 mt-auto">
              <button
                onClick={() => openModal("cart")}
                disabled={!product.inStock}
                className="w-full py-4 border-2 border-rose-600 text-rose-600 rounded-lg font-bold hover:bg-rose-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                🛒 Add to Cart
              </button>
              <button
                onClick={() => openModal("order")}
                disabled={!product.inStock}
                className="w-full py-4 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-700 transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ⚡ Order Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ THE POPUP MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="bg-rose-50 px-6 py-4 border-b border-rose-100 flex justify-between items-center">
              <h3 className="text-lg font-serif font-bold text-gray-900">
                {modalAction === "cart" ? "Add to Cart" : "Order Now"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {/* Product Mini Summary */}
              <div className="flex gap-3 items-center">
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div>
                  <p className="font-semibold text-gray-900 text-sm">
                    {product.name}
                  </p>
                  <p className="text-rose-600 font-bold text-sm">
                    {formatPrice(product.price)}
                  </p>
                </div>
              </div>

              {/* Size Selector */}
              {product.sizes && product.sizes.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Size
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setModalSize(size)}
                        className={`px-4 py-2 border-2 rounded-lg font-medium transition ${
                          modalSize === size
                            ? "border-rose-600 bg-rose-50 text-rose-700"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Selector */}
              {product.colors && product.colors.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Color
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setModalColor(color)}
                        className={`px-4 py-2 border-2 rounded-lg font-medium transition ${
                          modalColor === color
                            ? "border-rose-600 bg-rose-50 text-rose-700"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Selector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setModalQty(Math.max(1, modalQty - 1))}
                    className="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-50 flex items-center justify-center text-lg"
                  >
                    −
                  </button>
                  <span className="font-bold w-12 text-center text-lg">
                    {modalQty}
                  </span>
                  <button
                    onClick={() =>
                      setModalQty(Math.min(product.stockCount, modalQty + 1))
                    }
                    className="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-50 flex items-center justify-center text-lg"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer (The OK Button) */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
              <button
                onClick={handleModalConfirm}
                className="w-full py-3 bg-rose-600 text-white rounded-lg font-bold text-lg hover:bg-rose-700 transition shadow-md"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
