import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaHeart, FaShoppingCart, FaTruck, FaUser } from "react-icons/fa";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { useState } from "react";

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { wishlist } = useWishlist();
  const { cartCount } = useCart();

  const [showAccount, setShowAccount] = useState(false);

  const handleLogout = () => {
    logout();
    setShowAccount(false);
    navigate("/login");
  };

  const requireLogin = (path) => {
    if (!user) {
      navigate("/login");
    } else {
      navigate(path);
    }
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-gray-900 text-white px-6 py-4 flex justify-between items-center shadow-md">
      <Link to="/" className="text-2xl font-bold tracking-wide">
        LAP<span className="text-blue-500">ZO</span>
      </Link>

      <div className="flex items-center gap-6 relative">
        <Link to="/" className="hover:text-blue-400 transition">
          Home
        </Link>

        <Link to="/products" className="hover:text-blue-400 transition">
          Products
        </Link>

        {/* ❤️ Wishlist */}
        <button
          onClick={() => requireLogin("/wishlist")}
          className="relative hover:text-pink-500 transition"
        >
          <FaHeart size={20} />
          {user && wishlist.length > 0 && (
            <span className="absolute -top-2 -right-3 bg-pink-500 text-white text-xs rounded-full px-1">
              {wishlist.length}
            </span>
          )}
        </button>

        {/* 🛒 Cart */}
        <button
          onClick={() => requireLogin("/cart")}
          className="relative hover:text-blue-500 transition"
        >
          <FaShoppingCart size={20} />
          {user && cartCount > 0 && (
            <span className="absolute -top-2 -right-3 bg-green-500 text-white text-xs rounded-full px-1">
              {cartCount}
            </span>
          )}
        </button>

        {/* 🚚 Orders */}
        <button
          onClick={() => requireLogin("/orders")}
          className="relative hover:text-green-400 transition"
        >
          <FaTruck size={22} />
          {user?.orders?.length > 0 && (
            <span className="absolute -top-2 -right-3 bg-yellow-400 text-black text-xs rounded-full px-1">
              {user.orders.length}
            </span>
          )}
        </button>

        {/* 👤 Account Dropdown */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setShowAccount(!showAccount)}
              className="bg-gray-700 hover:bg-blue-600 px-4 py-1 rounded text-sm flex items-center gap-2"
            >
              <FaUser />
              Account
            </button>

            {showAccount && (
              <div className="absolute right-0 mt-2 w-40 bg-white text-black rounded shadow-lg overflow-hidden">
                <button
                  onClick={() => {
                    navigate("/profile");
                    setShowAccount(false);
                  }}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-200"
                >
                  Profile
                </button>

                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 hover:bg-red-100 text-red-600"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => navigate("/login")}
            className="bg-blue-500 hover:bg-blue-600 px-4 py-1 rounded text-sm"
          >
            Login
          </button>
        )}
      </div>
    </nav>
  );
}
