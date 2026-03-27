import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import api from "../services/api";
import toast from "react-hot-toast";

export default function Payment() {
  const { user, setUser } = useAuth();
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [city, setCity] = useState(user?.city || "");
  const [state, setState] = useState(user?.state || "");
  const [pincode, setPincode] = useState(user?.pincode || "");
  const [address, setAddress] = useState(user?.address || "");

  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!cart.length) return;

    Promise.all(cart.map((i) => api.get(`/products/${i.productId}`)))
      .then((res) => {
        const detailed = res.map((r, idx) => ({
          ...r.data,
          quantity: cart[idx].qty,
        }));
        setProducts(detailed);
      })
      .catch(console.error);
  }, [cart]);

  if (!cart.length) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <h2 className="text-xl">Your cart is empty 🛒</h2>
      </div>
    );
  }

  const subtotal = products.reduce(
    (sum, p) => sum + p.price * p.quantity,
    0
  );
  const deliveryCharge = 100;
  const tax = subtotal * 0.12;
  const total = subtotal + deliveryCharge + tax;

  const handlePayment = async (e) => {
    e.preventDefault();
    setError("");

    if (!user) {
      toast.error("User not found. Please login again.");
      return;
    }

    if (!name || !email || !phone || !city || !state || !pincode || !address) {
      setError("All fields are required.");
      return;
    }

    try {
      const order = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: products,
        subtotal,
        deliveryCharge,
        tax,
        total,
        address,
        city,
        state,
        pincode,
        phone,
        status: "Pending",
      };

      const updatedOrders = [...(user.orders || []), order];

      const updatedUser = {
        ...user,
        orders: updatedOrders,
        cart: [],
        phone,
        city,
        state,
        pincode,
        address,
      };
      for (const item of products) {
  // Get latest product from DB
  const { data: product } = await api.get(`/products/${item.id}`);

  const updatedStock = product.stock - item.quantity;

  if (updatedStock < 0) {
    toast.error(`Not enough stock for ${product.name}`);
    return;
  }

  await api.patch(`/products/${item.id}`, {
    stock: updatedStock,
  });
}

      // update DB
      await api.patch(`/users/${user.id}`, updatedUser);

      // update context immediately
      setUser(updatedUser);

      // update localStorage
      localStorage.setItem("user", JSON.stringify(updatedUser));

      // clear cart context
      clearCart();

      toast.success("Payment successful! Order placed.");

      // navigate immediately
      navigate("/orders");

    } catch (err) {
      console.error("FULL ERROR:", err.response || err);
      toast.error("Payment failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white px-6 py-12 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Payment</h1>

      <form
        onSubmit={handlePayment}
        className="space-y-6 bg-zinc-900 p-6 rounded-xl shadow-lg"
      >
        {error && (
          <div className="bg-red-600 text-white p-2 rounded">
            {error}
          </div>
        )}

        <h2 className="text-xl font-semibold">User Details</h2>

        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-2 rounded bg-zinc-800"
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-2 rounded bg-zinc-800"
        />

        <input
          type="text"
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full p-2 rounded bg-zinc-800"
        />

        <input
          type="text"
          placeholder="City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="w-full p-2 rounded bg-zinc-800"
        />

        <input
          type="text"
          placeholder="State"
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="w-full p-2 rounded bg-zinc-800"
        />

        <input
          type="text"
          placeholder="PIN-CODE"
          value={pincode}
          onChange={(e) => setPincode(e.target.value)}
          className="w-full p-2 rounded bg-zinc-800"
        />

        <textarea
          placeholder="Full Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full p-2 rounded bg-zinc-800"
        />

        <h2 className="text-xl font-semibold">Payment Details</h2>

        <input
          type="text"
          placeholder="Card Number"
          value={cardNumber}
          onChange={(e) => setCardNumber(e.target.value)}
          className="w-full p-2 rounded bg-zinc-800"
        />

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="MM/YY"
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
            className="flex-1 p-2 rounded bg-zinc-800"
          />
          <input
            type="text"
            placeholder="CVV"
            value={cvv}
            onChange={(e) => setCvv(e.target.value)}
            className="flex-1 p-2 rounded bg-zinc-800"
          />
        </div>

        <div className="mt-4 p-4 bg-zinc-800 rounded">
          <h2 className="font-semibold text-lg mb-2">Order Summary</h2>

          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>

          <div className="flex justify-between">
            <span>Delivery</span>
            <span>₹{deliveryCharge}</span>
          </div>

          <div className="flex justify-between">
            <span>Tax (12%)</span>
            <span>₹{tax.toFixed(2)}</span>
          </div>

          <hr className="my-2 border-zinc-700" />

          <div className="flex justify-between font-bold">
            <span>Total</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-green-600 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
        >
          Pay ₹{total.toFixed(2)}
        </button>
      </form>
    </div>
  );
}
