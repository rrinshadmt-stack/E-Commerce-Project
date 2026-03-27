import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import toast from "react-hot-toast";

export default function Orders() {
  const { user, setUser } = useAuth();

  if (!user || !user.orders?.length) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center">
        <h1 className="text-xl ">You have no orders yet </h1>
        <br />
        <Link to="/products" className="bg-blue-700 px-8 py-3 rounded-lg font-semibold hover:bg-blue-800 transition">Continue Shopping</Link>
      </div>
    );
  }

  const getExpectedDelivery = (orderDate) => {
    const date = new Date(orderDate);
    date.setDate(date.getDate() + 3);
    return date.toDateString();
  };

 const cancelOrder = async (orderId) => {
  try {
    // 1️⃣ Find the order to cancel
    const orderToCancel = user.orders.find(
      (order) => order.id === orderId
    );

    if (!orderToCancel) {
      toast.error("Order not found");
      return;
    }

    // 2️⃣ Restore stock using order items (NOT products state)
    for (const item of orderToCancel.items) {
      const { data: product } = await api.get(`/products/${item.id}`);

      await api.patch(`/products/${item.id}`, {
        stock: product.stock + item.quantity,
      });
    }

    // 3️⃣ Remove order after stock restored
    const updatedOrders = user.orders.filter(
      (order) => order.id !== orderId
    );

    await api.patch(`/users/${user.id}`, {
      orders: updatedOrders,
    });

    // 4️⃣ Update context + localStorage
    const updatedUser = { ...user, orders: updatedOrders };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));

    toast.success("Order cancelled ❌");

  } catch (err) {
    console.error(err);
    toast.error("Failed to cancel order");
  }
};

  return (
    <div className="min-h-screen bg-black text-white p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Your Orders 🚚</h1>

      {user.orders.map((order) => (
        <div
          key={order.id}
          className="mb-8 bg-zinc-900 p-5 rounded-lg shadow"
        >
          <div className="mb-4">
            <h2 className="text-xl font-semibold">
              Order ID: {order.id}
            </h2>

            <p className="text-zinc-400">
              Ordered on: {new Date(order.date).toDateString()}
            </p>

            <p className="text-green-400">
              Expected delivery: {getExpectedDelivery(order.date)}
            </p>
            <p className={`font-semibold ${
             order.status === "Cancelled"
                    ? "text-red-500"
                    : order.status === "Pending"
                    ? "text-yellow-400"
                    : "text-green-500"
              }`}
              >
                     Status : {order.status}
</p>
          </div>

          <div className="space-y-3">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 items-center bg-zinc-800 p-4 rounded"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-24 object-contain"
                />
                <div>
                  <h3 className="font-bold">{item.name}</h3>
                  <p className="text-zinc-400">
                    ₹{item.price} × {item.quantity}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5">
            <button
              onClick={() => cancelOrder(order.id)}
              className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded font-semibold"
            >
              Cancel Order
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
