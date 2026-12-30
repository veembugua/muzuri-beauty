import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { createOrder } from "../services/orderService";
import { getFunctions, httpsCallable } from "firebase/functions";
import toast from "react-hot-toast";

// ✅ Delivery Locations & Fees (Based on your screenshots)
// You can adjust the 'fee' numbers here if the client wants to charge the upper range.
const deliveryLocations = [
  { name: "Mombasa", fee: 250 },
  { name: "Mtwapa", fee: 200 },
  { name: "Malindi", fee: 200 },
  { name: "Watamu", fee: 200 },
  { name: "Vipingo", fee: 200 },
  { name: "Mariakani", fee: 250 },
  { name: "Voi", fee: 350 },
  { name: "Taita Taveta", fee: 350 },
  { name: "Nairobi", fee: 400 },
  { name: "Thika", fee: 400 },
  { name: "Machakos", fee: 350 },
  { name: "Nakuru", fee: 500 },
  { name: "Naivasha", fee: 450 },
  { name: "Nyeri", fee: 500 },
  { name: "Embu", fee: 500 },
  { name: "Kitui", fee: 350 },
  { name: "Nanyuki", fee: 450 },
  { name: "Meru", fee: 500 },
  { name: "Kisumu", fee: 500 },
  { name: "Eldoret", fee: 500 },
  { name: "Kakamega", fee: 500 },
  { name: "Kitale", fee: 500 },
];

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, totalPrice: cartTotal, clearCart } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [streetAddress, setStreetAddress] = useState(""); // For specific building/street
  const [paymentMethod, setPaymentMethod] = useState("M-Pesa");
  const [isProcessing, setIsProcessing] = useState(false);

  // Calculate final total (Cart Total + Delivery Fee)
  const finalTotal = cartTotal + deliveryFee;

  // Handle Location Selection
  const handleLocationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const locationName = e.target.value;
    setSelectedLocation(locationName);

    // Find the fee for the selected location
    const locationData = deliveryLocations.find(
      (loc) => loc.name === locationName,
    );
    if (locationData) {
      setDeliveryFee(locationData.fee);
    } else {
      setDeliveryFee(0);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !phone || !selectedLocation) {
      toast.error(
        "Please fill in your name, phone, and select a delivery location.",
      );
      return;
    }

    // Format phone number to 2547... (M-Pesa requirement)
    let formattedPhone = phone;
    if (phone.startsWith("0")) {
      formattedPhone = "254" + phone.substring(1);
    } else if (phone.startsWith("7") || phone.startsWith("1")) {
      formattedPhone = "254" + phone;
    }

    setIsProcessing(true);
    try {
      const orderItems = cart.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
        size: item.selectedSize,
        color: item.selectedColor,
      }));

      // 1. Create the order in Firestore
      // We pass the deliveryLocation and deliveryFee to be saved in the database
      const orderId = await createOrder(
        orderItems,
        finalTotal,
        name,
        formattedPhone,
        `${streetAddress}, ${selectedLocation}`, // Combine street and town
        paymentMethod,
        selectedLocation, // Save specific town for filtering later
        deliveryFee, // Save the fee charged
      );

      // 2. Trigger M-Pesa STK Push (if selected)
      if (paymentMethod === "M-Pesa") {
        const functions = getFunctions();

        // ✅ Pass the types directly into httpsCallable to avoid 'any'
        const stkPush = httpsCallable<
          { phone: string; amount: number; orderId: string },
          { ResponseCode: string; CustomerMessage?: string }
        >(functions, "stkPush");

        toast.loading("Check your phone and enter your M-Pesa PIN...");

        // ✅ No need to type 'response' anymore, it automatically knows the types!
        const response = await stkPush({
          phone: formattedPhone,
          amount: finalTotal, // Charge the total including delivery!
          orderId: orderId,
        });

        if (response.data.ResponseCode === "0") {
          toast.success("Prompt sent! Waiting for payment confirmation...");
        } else {
          toast.error(
            response.data.CustomerMessage || "Failed to send M-Pesa prompt.",
          );
        }
      } else {
        toast.success("Order placed successfully! (Cash on Delivery)");
      }

      clearCart();
      navigate("/order-success");
    } catch (err) {
      console.error(err);
      toast.error("Failed to process order. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <div className="text-center">
          <h2 className="text-2xl font-serif font-bold text-gray-900 mb-4">
            Your cart is empty
          </h2>
          <button onClick={() => navigate("/shop")} className="btn-primary">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-center mb-8 text-gray-900">
          Checkout
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Order Form */}
          <form
            onSubmit={handlePlaceOrder}
            className="bg-white p-6 rounded-xl shadow-md space-y-4"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Delivery Details
            </h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                placeholder="Jane Doe"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                placeholder="0712 345 678"
                required
              />
            </div>

            {/* ✅ NEW: Location Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Location
              </label>
              <select
                value={selectedLocation}
                onChange={handleLocationChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent bg-white"
                required
              >
                <option value="">-- Select your town --</option>
                {deliveryLocations.map((loc) => (
                  <option key={loc.name} value={loc.name}>
                    {loc.name} (KES {loc.fee})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Street Address / Building (Optional)
              </label>
              <input
                type="text"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                placeholder="e.g. Westlands, near Sarit Centre"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="M-Pesa"
                    checked={paymentMethod === "M-Pesa"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="text-rose-600 focus:ring-rose-500"
                  />
                  <span className="font-medium text-gray-700">M-Pesa</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="Cash on Pickup"
                    checked={paymentMethod === "Cash on Pickup"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="text-rose-600 focus:ring-rose-500"
                  />
                  <span className="font-medium text-gray-700">
                    Cash on Delivery
                  </span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full btn-primary py-3 text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed mt-6"
            >
              {isProcessing
                ? "Processing..."
                : `Place Order (KES ${finalTotal})`}
            </button>
          </form>

          {/* Order Summary */}
          <div className="bg-white p-6 rounded-xl shadow-md h-fit">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Order Summary
            </h2>
            <div className="space-y-3 mb-6">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex justify-between items-center text-sm"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-12 h-12 object-cover rounded-lg"
                    />
                    <div>
                      <p className="font-medium text-gray-900">
                        {item.product.name}
                      </p>
                      <p className="text-gray-500 text-xs">
                        Qty: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <p className="font-medium text-gray-900">
                    KES {item.product.price * item.quantity}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>KES {cartTotal}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Delivery Fee ({selectedLocation || "..."})</span>
                <span>KES {deliveryFee}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-100">
                <span>Total</span>
                <span className="text-rose-600">KES {finalTotal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
