import { Link } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../contexts/CartContext";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems } = useCart();

  const categories = [
    { id: "all", label: "All Products", path: "/shop" },
    { id: "dresses", label: "Dresses", path: "/shop?category=dresses" },
    { id: "bags", label: "Bags", path: "/shop?category=bags" },
    {
      id: "2-piece sets",
      label: "2-Piece Sets",
      path: "/shop?category=2-piece%20sets",
    },
    {
      id: "bikini sets",
      label: "Bikini Sets",
      path: "/shop?category=bikini%20sets",
    },
    { id: "tops", label: "Tops", path: "/shop?category=tops" },
    { id: "rompers", label: "Rompers", path: "/shop?category=rompers" },
    { id: "trousers", label: "Trousers", path: "/shop?category=trousers" },
    { id: "jumpsuits", label: "Jumpsuits", path: "/shop?category=jumpsuits" },
    { id: "shorts", label: "Shorts", path: "/shop?category=shorts" },
  ];

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-serif font-bold text-rose-600">
              Muzuri
            </span>
            <span className="text-2xl font-serif font-light text-gold-600 ml-1">
              Beauty
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className="text-gray-700 hover:text-rose-600 font-medium transition"
            >
              Home
            </Link>

            {/* Shop Dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-1 text-gray-700 group-hover:text-rose-600 font-medium transition py-4">
                Shop
                <svg
                  className="w-4 h-4 transition-transform group-hover:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* Dropdown Menu */}
              <div className="absolute left-0 mt-0 w-48 bg-white rounded-lg shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-left z-50">
                <div className="py-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={cat.path}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-rose-50 hover:text-rose-600 transition"
                      onClick={() => setMobileOpen(false)}
                    >
                      {cat.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <Link
              to="/contact"
              className="text-gray-700 hover:text-rose-600 font-medium transition"
            >
              Visit Us
            </Link>

            {/* Cart Icon */}
            <Link to="/cart" className="relative ml-2">
              <svg
                className="w-6 h-6 text-gray-700 hover:text-rose-600 transition"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-rose-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile Menu Button & Cart */}
          <div className="md:hidden flex items-center gap-4">
            <Link to="/cart" className="relative">
              <svg
                className="w-6 h-6 text-gray-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-rose-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="text-gray-700"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {mobileOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 max-h-[80vh] overflow-y-auto">
            <div className="flex flex-col gap-1 px-4">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="text-gray-700 hover:text-rose-600 font-medium py-3 border-b border-gray-50"
              >
                Home
              </Link>

              <div className="py-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Shop Categories
                </p>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={cat.path}
                    onClick={() => setMobileOpen(false)}
                    className="block text-gray-600 hover:text-rose-600 hover:bg-rose-50 py-2 px-2 rounded-md transition text-sm"
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>

              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="text-rose-600 hover:text-rose-700 font-bold py-3 border-t border-gray-100 mt-2"
              >
                📍 Visit Us
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
