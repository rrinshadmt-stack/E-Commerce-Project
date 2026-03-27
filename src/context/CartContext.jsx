import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, login } = useAuth();
  const [cart, setCart] = useState([]);

 useEffect(() => {
  if (!user) return setCart([]);

  api.get(`/users/${user.id}`)
    .then(res => {
      const userData = res.data;

      const validCart = (userData.cart || []).filter(
        item => typeof item === "object" && item.productId
      );

      setCart(validCart);
    })
    .catch(() => setCart([]));
}, [user]);
  const updateCart = async (updatedCart) => {
    await api.patch(`/users/${user.id}`, { cart: updatedCart });
    setCart(updatedCart);
    login({ ...user, cart: updatedCart });
  };

  const addToCart = async (product) => {
    if (!user) return;

    const existingItem = cart.find(i => i.productId === product.id);

    if (existingItem) {
      toast.error("Already in cart");
      return;
    }

    const updatedCart = [...cart, { productId: product.id, qty: 1 }];

    await updateCart(updatedCart);
  };

  const removeFromCart = async (productId) => {
    if (!user) return;

    const updatedCart = cart.filter(i => i.productId !== productId);
    await updateCart(updatedCart);
  };

  const increaseQty = async (productId) => {
    if (!user) return;

    const updatedCart = cart.map(i =>
      i.productId === productId
        ? { ...i, qty: i.qty + 1 }
        : i
    );

    await updateCart(updatedCart);
  };

  const decreaseQty = async (productId) => {
    if (!user) return;

    const item = cart.find(i => i.productId === productId);
    if (!item || item.qty <= 1) return;

    const updatedCart = cart.map(i =>
      i.productId === productId
        ? { ...i, qty: i.qty - 1 }
        : i
    );

    await updateCart(updatedCart);
  };

  // Check if in cart
  const isInCart = (productId) =>
    cart.some(i => i.productId === productId);

  const clearCart = async () => {
    if (!user) return;
    await updateCart([]);
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      increaseQty,
      decreaseQty,
      clearCart,
      isInCart,
      cartCount,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);