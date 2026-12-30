import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchFeaturedProducts,
  fetchNewArrivals,
} from "../services/productService";
import type { Product } from "../types";
import ProductCard from "../components/ProductCard";
import toast from "react-hot-toast";

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 10-second timeout to prevent infinite loading if Firestore hangs
    const timeoutId = setTimeout(() => {
      setLoading(false);
      toast.error("Connection timeout. Please check your internet or refresh.");
    }, 10000);

    const loadProducts = async () => {
      try {
        const [featured, newItems] = await Promise.all([
          fetchFeaturedProducts(),
          fetchNewArrivals(),
        ]);
        setFeaturedProducts(featured);
        setNewArrivals(newItems);
      } catch (err) {
        toast.error("Failed to load products");
        console.error(err);
      } finally {
        clearTimeout(timeoutId);
        setLoading(false);
      }
    };

    loadProducts();

    return () => clearTimeout(timeoutId);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-rose-100 via-cream-50 to-gold-100 py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-serif font-bold text-gray-900 mb-6">
            Muzuri Beauty Closet
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 mb-8 max-w-2xl mx-auto">
            Discover unique dresses, elegant bags, and stunning accessories that
            celebrate your beauty
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/shop" className="btn-primary">
              Shop Collection
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-16 px-4">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-center mb-12">
              Featured Collection
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Category Showcase with All 9 Categories */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-center mb-12">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {/* Dresses */}
            <Link
              to="/shop?category=dresses"
              className="group relative overflow-hidden rounded-xl aspect-square flex items-end p-6 hover:scale-[1.02] transition-transform duration-500 shadow-lg"
            >
              <img
                src="https://i.postimg.cc/26MpmBzF/Whats-App-Image-2026-12-05-at-17-26-04.jpg"
                alt="Dresses"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              <div className="relative z-10 text-white">
                <h3 className="text-2xl font-serif font-bold drop-shadow-md">
                  Dresses
                </h3>
              </div>
            </Link>

            {/* Bags */}
            <Link
              to="/shop?category=bags"
              className="group relative overflow-hidden rounded-xl aspect-square flex items-end p-6 hover:scale-[1.02] transition-transform duration-500 shadow-lg"
            >
              <img
                src="https://i.postimg.cc/8PB47kXh/Whats-App-Image-2026-11-21-at-11-29-37.jpg"
                alt="Bags"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              <div className="relative z-10 text-white">
                <h3 className="text-2xl font-serif font-bold drop-shadow-md">
                  Bags
                </h3>
              </div>
            </Link>

            {/* 2-Piece Sets */}
            <Link
              to="/shop?category=2-piece%20sets"
              className="group relative overflow-hidden rounded-xl aspect-square flex items-end p-6 hover:scale-[1.02] transition-transform duration-500 shadow-lg"
            >
              <img
                src="https://i.postimg.cc/vTYFSHNK/Whats-App-Image-2026-11-21-at-15-03-04.jpg"
                alt="2-Piece Sets"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              <div className="relative z-10 text-white">
                <h3 className="text-2xl font-serif font-bold drop-shadow-md">
                  2-Piece Sets
                </h3>
              </div>
            </Link>

            {/* Bikini Sets */}
            <Link
              to="/shop?category=bikini%20sets"
              className="group relative overflow-hidden rounded-xl aspect-square flex items-end p-6 hover:scale-[1.02] transition-transform duration-500 shadow-lg"
            >
              <img
                src="https://images.unsplash.com/photo-1570976447640-ac859083963f?auto=format&fit=crop&w=600&q=80"
                alt="Bikini Sets"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              <div className="relative z-10 text-white">
                <h3 className="text-2xl font-serif font-bold drop-shadow-md">
                  Bikini Sets
                </h3>
              </div>
            </Link>

            {/* Tops */}
            <Link
              to="/shop?category=tops"
              className="group relative overflow-hidden rounded-xl aspect-square flex items-end p-6 hover:scale-[1.02] transition-transform duration-500 shadow-lg"
            >
              <img
                src="https://images.unsplash.com/photo-1564257577-2d3ee8740ef6?auto=format&fit=crop&w=600&q=80"
                alt="Tops"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              <div className="relative z-10 text-white">
                <h3 className="text-2xl font-serif font-bold drop-shadow-md">
                  Tops
                </h3>
              </div>
            </Link>

            {/* Rompers */}
            <Link
              to="/shop?category=rompers"
              className="group relative overflow-hidden rounded-xl aspect-square flex items-end p-6 hover:scale-[1.02] transition-transform duration-500 shadow-lg"
            >
              <img
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80"
                alt="Rompers"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              <div className="relative z-10 text-white">
                <h3 className="text-2xl font-serif font-bold drop-shadow-md">
                  Rompers
                </h3>
              </div>
            </Link>

            {/* Trousers */}
            <Link
              to="/shop?category=trousers"
              className="group relative overflow-hidden rounded-xl aspect-square flex items-end p-6 hover:scale-[1.02] transition-transform duration-500 shadow-lg"
            >
              <img
                src="https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80"
                alt="Trousers"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              <div className="relative z-10 text-white">
                <h3 className="text-2xl font-serif font-bold drop-shadow-md">
                  Trousers
                </h3>
              </div>
            </Link>

            {/* Jumpsuits */}
            <Link
              to="/shop?category=jumpsuits"
              className="group relative overflow-hidden rounded-xl aspect-square flex items-end p-6 hover:scale-[1.02] transition-transform duration-500 shadow-lg"
            >
              <img
                src="https://i.postimg.cc/g260bL1t/Whats-App-Image-2026-11-16-at-08-54-16.jpg"
                alt="Jumpsuits"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              <div className="relative z-10 text-white">
                <h3 className="text-2xl font-serif font-bold drop-shadow-md">
                  Jumpsuits
                </h3>
              </div>
            </Link>

            {/* Shorts */}
            <Link
              to="/shop?category=shorts"
              className="group relative overflow-hidden rounded-xl aspect-square flex items-end p-6 hover:scale-[1.02] transition-transform duration-500 shadow-lg"
            >
              <img
                src="https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=600&q=80"
                alt="Shorts"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              <div className="relative z-10 text-white">
                <h3 className="text-2xl font-serif font-bold drop-shadow-md">
                  Shorts
                </h3>
              </div>
            </Link>

            {/* Jackets */}
            <Link
              to="/shop?category=jackets"
              className="group relative overflow-hidden rounded-xl aspect-square flex items-end p-6 hover:scale-[1.02] transition-transform duration-500 shadow-lg"
            >
              <img
                src="https://i.postimg.cc/yNv8DLjZ/Gemini-Generated-Image-6352f5a7e1317453-(2).jpg"
                alt="Jackets"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              <div className="relative z-10 text-white">
                <h3 className="text-2xl font-serif font-bold drop-shadow-md">
                  Jackets
                </h3>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* New Arrivals Section */}
      {newArrivals.length > 0 && (
        <section className="py-16 px-4 bg-cream-50">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-3xl md:text-4xl font-serif font-bold">
                ✨ New Arrivals
              </h2>
              <Link
                to="/shop"
                className="text-rose-600 hover:text-rose-700 font-medium"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
