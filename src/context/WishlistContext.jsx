import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user, setUser } = useAuth();
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    if (!user?.wishlist?.length) return setWishlist([]);

    Promise.all(user.wishlist.map(id => api.get(`/products/${Number(id)}`)))
      .then(res => setWishlist(res.map(r => r.data)))
      .catch(() => setWishlist([]));
  }, [user]);

  const updateWishlistIds = async (updatedIds) => {
    await api.patch(`/users/${user.id}`, { wishlist: updatedIds });
    setUser({ ...user, wishlist: updatedIds });
  };

  const addToWishlist = async (product) => {
    if (!user) return;
    const id = String(product.id);
    if (user.wishlist?.includes(id)) return;// check the product is already in the wishlist 

    const updatedIds = [...(user.wishlist || []), id];
    updateWishlistIds(updatedIds);
    setWishlist(prev => [...prev, product]);
  };

  const removeFromWishlist = async (productId) => {
    if (!user?.wishlist) return;

    const id = String(productId);
    const updatedIds = user.wishlist.filter(w => w !== id);

    updateWishlistIds(updatedIds);
    setWishlist(prev => prev.filter(p => p.id !== productId));
  };

  // Check if product is in wishlist
  const isInWishlist = (productId) =>
    wishlist.some(p => p.id === productId);

  return (
    <WishlistContext.Provider value={{
      wishlist,
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
