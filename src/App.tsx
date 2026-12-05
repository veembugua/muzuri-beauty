import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "./contexts/CartContext";
import { AuthProvider } from "./contexts/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import AdminLogin from "./pages/admin/AdminLogin";
import SeedData from "./pages/admin/SeedData";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AddProduct from "./pages/admin/AddProduct";
import Contact from "./pages/Contact";
import Footer from "./components/Footer";
import EditProduct from "./pages/admin/EditProduct";
import Orders from "./pages/admin/Orders";
import ManageNewArrivals from "./pages/admin/ManageNewArrivals";
import Fulfillment from "./pages/admin/Fulfillment";

// ✅ NEW: Business Owner Imports
import BusinessOwnerLogin from "./pages/BusinessOwnerLogin";
import BusinessOwnerDashboard from "./pages/BusinessOwnerDashboard";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Navbar />

          {/* ✅ EVERY SINGLE <Route> MUST BE INSIDE THIS <Routes> TAG */}
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/contact" element={<Contact />} />

            {/* ✅ Business Owner Routes */}
            <Route
              path="/business-owner/login"
              element={<BusinessOwnerLogin />}
            />
            <Route
              path="/business-owner/dashboard"
              element={
                <ProtectedRoute>
                  <BusinessOwnerDashboard />
                </ProtectedRoute>
              }
            />

            {/* Protected Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/add-product"
              element={
                <ProtectedRoute>
                  <AddProduct />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/seed"
              element={
                <ProtectedRoute>
                  <SeedData />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/edit-product/:id"
              element={
                <ProtectedRoute>
                  <EditProduct />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/manage-new-arrivals"
              element={
                <ProtectedRoute>
                  <ManageNewArrivals />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/fulfillment"
              element={
                <ProtectedRoute>
                  <Fulfillment />
                </ProtectedRoute>
              }
            />
          </Routes>
          {/* ✅ NO <Route> TAGS ALLOWED BELOW THIS LINE */}

          <Toaster position="top-right" />
          <Footer />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
