import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../services/api";

const AdminUserDetails = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get(`/users/${id}`).then(res => setUser(res.data));
    api.get(`/products`).then(res => setProducts(res.data));
  }, [id ]);

  const getProduct = (productId) =>
    products.find(p => p.id === productId);

  if (!user)
    return (
      <div className="text-white text-center mt-20">
        Loading.....
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-700 rounded-3xl text-gray-200 p-8">
      
      {/* Header */}
      <h1 className="text-4xl font-bold mb-8 text-white">
        {user.name}
      </h1>

      {/* Basic Info */}
      <div className="bg-gray-900 p-6 rounded-2xl shadow-lg mb-8 space-y-3">
        <p><span className="text-gray-400">Email:</span> {user.email}</p>
        <p><span className="text-gray-400">Phone:</span> {user.phone || "-"}</p>
        <p><span className="text-gray-400">Address:</span> {user.address || "-"}</p>
        <p><span className="text-gray-400">City:</span> {user.city || "-"}</p>
        <p><span className="text-gray-400">State:</span> {user.state || "-"}</p>
        <p><span className="text-gray-400">Pincode:</span> {user.pincode || "-"}</p>

        <p className={`font-semibold ${
          user.isBlock ? "text-red-400" : "text-green-400"
        }`}>
          {user.isBlock ? "Blocked User" : "Active User"}
        </p>
      </div>

      {/* Orders */}
      <div className="bg-gray-900 p-6 rounded-2xl shadow-lg">
        <h2 className="text-2xl font-bold mb-4">Orders</h2>

        {user.orders?.length > 0 ? (
          user.orders.map((order) => (
            <div
              key={order.id}
              className=" p-5 rounded-xl mb-4"
            >
              <p className="font-semibold">
                Order #{order.id}
              </p>

              <p className={`mt-1 ${
                order.status === "Cancelled"
                  ? "text-red-400"
                  : order.status === "pending"
                  ? "text-yellow-400"
                  : "text-green-400"
              }`}>
                Status: {order.status}
              </p>

              <p className="text-gray-400">
                Total: ₹{order.total}
              </p>

              <div className="mt-3 space-y-3">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-gray-700 p-3 rounded-lg flex justify-between items-center"
                  >
                    <div>
                      {item.name} | Qty: {item.quantity}
                    </div>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-32 h-32 object-contain rounded-lg"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No orders</p>
        )}
      </div>

      <br />

      {/* Wishlist */}
      <div className="bg-gray-900 p-6 rounded-2xl shadow-lg mb-8">
        <h2 className="text-2xl font-bold mb-4">Wishlist</h2>
        {user.wishlist?.length > 0 ? (
          <ul className="space-y-3">
            {user.wishlist.map((id) => {
              const product = getProduct(id);
              return product ? (
                <li
                  key={id}
                  className=" p-3 rounded-lg flex justify-between items-center"
                >
                  <span>{product.name}</span>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-32 h-32 object-contain rounded-lg"
                  />
                </li>
              ) : null;
            })}
          </ul>
        ) : (
          <p className="text-gray-500">No wishlist items</p>
        )}
      </div>

      {/* Cart */}
      <div className="bg-gray-900 p-6 rounded-2xl shadow-lg mb-8">
        <h2 className="text-2xl font-bold mb-4">Cart</h2>
        {user.cart?.length > 0 ? (
          <ul className="space-y-3">
            {user.cart.map((item, index) => {
              const product = getProduct(item.productId);
              return product ? (
                <li
                  key={index}
                  className=" p-3 rounded-lg flex justify-between items-center"
                >
                  <div>
                    {product.name} | Qty: {item.qty}
                  </div>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-24 h-24 object-contain rounded-lg"
                  />
                </li>
              ) : null;
            })}
          </ul>
        ) : (
          <p className="text-gray-500">Cart is empty</p>
        )}
      </div>
    </div>
  );
};

export default AdminUserDetails;