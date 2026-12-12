import { useContext } from "react";
import { ShopContext } from "../Context/ShopContext";
import { Link } from "react-router-dom";

const BestSellerSection = () => {
  const { products, loading } = useContext(ShopContext);

  if (loading) {
    return <div className="text-center py-10">Loading...</div>;
  }

  if (!products || products.length === 0) {
    return <div className="text-center py-10">No products available.</div>;
  }

  // Filter bestseller products
  const bestsellerProducts = products.filter((product) => product.bestseller);

  if (bestsellerProducts.length === 0) {
    return (
      <div className="text-center py-10">
        No bestsellers available at the moment.
      </div>
    );
  }

  // Calculate total stock across all sizes
  const getTotalStock = (stock) => {
    if (!stock) return 0;

    return Object.values(stock).reduce(
      (total, quantity) => total + Number(quantity || 0),
      0,
    );
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <h1
        className="text-3xl font-extrabold text-center mb-6 underline"
        data-aos="fade-right"
        data-aos-duration="500"
      >
        Bestsellers
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {bestsellerProducts.map((product, index) => {
          const totalStock = getTotalStock(product.stock);
          const isOutOfStock = totalStock <= 0;

          return (
            <div
              key={product._id}
              className="border rounded-lg shadow-lg p-4 flex flex-col items-center"
              data-aos="fade-up"
              data-aos-delay={`${index * 100}`}
              data-aos-duration="800"
            >
              <Link to={`/product/${product._id}`} className="w-full">
                <img
                  className="w-full h-64 object-cover rounded-lg mb-4"
                  src={product.image}
                  alt={product.name}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/300";
                  }}
                />
              </Link>

              <h2 className="text-xl font-bold mb-2">{product.name}</h2>

              <p className="text-gray-600 text-sm mb-2 text-center">
                {product.description}
              </p>

              <p className="text-lg font-semibold">Price: ${product.price}</p>

              <p
                className={`text-sm font-semibold mt-2 ${
                  isOutOfStock ? "text-red-600" : "text-green-600"
                }`}
              >
                {isOutOfStock ? "Out of Stock" : `In Stock`}
              </p>

              <Link
                to={`/product/${product._id}`}
                className="mt-3 bg-black text-white px-5 py-2 rounded hover:bg-gray-800"
              >
                View Product
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BestSellerSection;
