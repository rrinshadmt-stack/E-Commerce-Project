import React, { useEffect, useState } from "react";
import api from "../../services/api";

function AdminOrders() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get("/users")
      .then((res) => {
        const usersWithOrders = res.data.filter(
          (user) => user.orders && user.orders.length > 0
        );
        setUsers(usersWithOrders);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleCancel = (userId, orderId) => {
    const user = users.find((u) => u.id === userId);

    const updatedOrders = user.orders.map((order) =>
      order.id === orderId
        ? { ...order, status: "Cancelled" }
        : order
    );

    api.patch(`/users/${userId}`, { orders: updatedOrders })
      .then(() => {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === userId ? { ...u, orders: updatedOrders } : u
          )
        );
      })
      .catch((err) => console.error(err));
  };

  return (
  <div className="min-h-screen bg-gray-700 text-white rounded-3xl p-6 max-w-6xl mx-auto">
    <h1 className="text-3xl  font-bold mb-8 text-center">
       Orders Details
    </h1>

    {users.map((user) => (
      <div key={user.id} className="mb-10">

        <h2 className="text-3xl  font-bold mb-4 ">
          {user.name} 
        </h2>

        {user.orders.map((order) => (
          <div
            key={order.id}
            className="mb-6 bg-[#0f172a] p-6 rounded-xl shadow-lg border border-zinc-800"
          >
            <div className="flex justify-between mb-4">
              <div>
                <p>Email : {user.email}</p>
                <p className="text-zinc-400">Order ID: {order.id}</p>
                <p className="text-sm text-zinc-400">
                  Order Date :{new Date(order.date).toDateString()}
                </p>
                <p className="text-green-500">Paid :{order.total}/-</p>
              </div>
              

              <span className="text-yellow-400">
               {order.status?.toUpperCase()}
              </span>
            </div>

            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 items-center bg-zinc-800 p-4 rounded mb-3"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 object-contain bg-white rounded"
                />

                <div>
                  <h3>{item.name}</h3>
                  <p>₹{item.price} × {item.quantity}</p>
                </div>
              </div>
            ))}

            <div className="mt-4 flex justify-between items-center">
              <div>
                <h1 className="text-xl">Order Address</h1>
                <br />
                <p className="text-sm">
                  {order.address}, {order.city}, {order.state}
                </p>
                <p className="text-sm">Phone: {order.phone}</p>
                <p className="text-sm">PinCode: {order.pincode}</p>
              </div>

              {order.status !== "Cancelled" && (
                <button
                  onClick={() => handleCancel(user.id, order.id)}
                  className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded"
                >
                  Cancel Order
                </button>
              )}
            </div>

          </div>
        ))}
      </div>
    ))}
  </div>
);
}

export default AdminOrders;