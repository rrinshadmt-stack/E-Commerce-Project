import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductSlider from "../components/ProductSlider";
import api from "../services/api";

export default function Home() {
  const [products, setProducts] = useState([]);

useEffect(() => {
  api
    .get("/products")
    .then((res) => {
      console.log("HOME PRODUCTS:", res.data); // keep this temporarily
      setProducts(res.data); // ❌ NO FILTER
    })
    .catch((err) => console.error(err));
}, []);


  const brands = [...new Set(products.map((p) => p.brand).filter(Boolean))];

  const randomProducts = [...products]
    .sort(() => 0.5 - Math.random())
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-black px-4">
      <div className="w-full max-w-6xl mx-auto pt-8">
        <div className="bg-black rounded-2xl shadow-2xl p-8">

          {/* HERO SECTION */}
          <div className="bg-zinc-900 rounded-2xl shadow-2xl p-8 grid md:grid-cols-2 gap-10 items-center">

            <div>
              <h1 className="text-5xl font-extrabold text-white mb-4">
                Find your perfect laptop
              </h1>

              <p className="text-zinc-300 mb-8 text-lg max-w-xl">
                Explore laptops for gaming, work, study, and creativity.
                Compare brands, prices, and performance — all in one place.
              </p>

              <Link
                to="/products"
                className="inline-block bg-gray-700 hover:bg-gray-600 text-white font-semibold px-8 py-3 rounded-lg shadow-lg transition transform hover:scale-105"
              >
                Shop Now
              </Link>
            </div>

            <div>
              <ProductSlider />
            </div>
          </div>

          {/* FEATURED PRODUCTS */}
          <div className="mt-12 bg-zinc-900 rounded-2xl shadow-xl p-8 border border-zinc-800">
            <h2 className="text-3xl font-bold text-white mb-6 text-center">
              Top Selling Products
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {randomProducts.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}

                  className="bg-black p-5 rounded-xl border border-zinc-800 hover:border-blue-500 transition hover:scale-105"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-36 object-contain mb-4"
                  />

                  <h3 className="text-white font-semibold mb-2 truncate">
                    {product.name}
                  </h3>

                  <p className="text-blue-400 font-bold">
                    ₹{product.price}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* BRANDS */}
          <div className="mt-12 bg-zinc-900 rounded-2xl shadow-xl p-8 border border-zinc-800">
            <h2 className="text-3xl font-bold text-white mb-6 text-center">
              Brands
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {brands.map((brand) => (
                <Link
                  key={brand}
                  to={`/products?brand=${brand}`}
                  className="bg-black p-6 rounded-xl border border-zinc-800 font-semibold transition hover:scale-105 text-white hover:border-blue-500"
                >
                  {brand}
                </Link>
              ))}
            </div>
          </div>

          {/* HOW IT WORKS */}
          <div className="mt-14 bg-zinc-900 border border-zinc-800 rounded-2xl p-9 shadow-xl">
            <h2 className="text-3xl font-bold text-white mb-6">
              How It Works
            </h2>

            <div className="grid md:grid-cols-4 gap-6 text-left">

              <div className="bg-black p-5 rounded-xl border border-zinc-800 hover:border-blue-500 transition">
                <h3 className="text-blue-400 font-semibold mb-2">
                  1. Find Your Product
                </h3>
                <p className="text-zinc-400 text-sm">
                  Browse through a wide range of laptops.
                </p>
              </div>

              <div className="bg-black p-5 rounded-xl border border-zinc-800 hover:border-pink-500 transition">
                <h3 className="text-pink-400 font-semibold mb-2">
                  2. Add to Cart
                </h3>
                <p className="text-zinc-400 text-sm">
                  Add your favorite laptops to the cart.
                </p>
              </div>

              <div className="bg-black p-5 rounded-xl border border-zinc-800 hover:border-green-500 transition">
                <h3 className="text-green-400 font-semibold mb-2">
                  3. Secure Payment
                </h3>
                <p className="text-zinc-400 text-sm">
                  Complete your purchase securely.
                </p>
              </div>

              <div className="bg-black p-5 rounded-xl border border-zinc-800 hover:border-yellow-400 transition">
                <h3 className="text-yellow-400 font-semibold mb-2">
                  4. Fast Delivery
                </h3>
                <p className="text-zinc-400 text-sm">
                  Get your laptop delivered quickly.
                </p>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
