import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShopContext } from "../Context/ShopContext";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AOS from "aos";
import "aos/dist/aos.css";
import API from "../api/axios";

const ProductDetail = () => {
  const { productId } = useParams();
  const { addToCart } = useContext(ShopContext);

  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    AOS.init({ duration: 800, once: true });
  }, []);

  // Fetch Product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        setSelectedSize("");
        setQuantity(1);

        const response = await API.get(`/products/${productId}`);
        const data = response.data;

        if (!data) {
          setError("Product not found");
          return;
        }

        setProduct(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load product");
        toast.error("Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  // Get stock for selected size
  const getStock = (size) => {
    if (!product?.stock) return 0;

    return Number(product.stock[size] ?? 0);
  };

  // Get available stock
  const availableStock = selectedSize ? getStock(selectedSize) : 0;

  // Handle Size Selection
  const handleSizeChange = (event) => {
    const size = event.target.value;

    setSelectedSize(size);
    setQuantity(1);
  };

  // Handle Quantity Change
  const handleQuantityChange = (newQuantity) => {
    const qty = Number(newQuantity);

    if (!Number.isFinite(qty)) return;

    const validQuantity = Math.max(
      1,
      Math.min(availableStock, 99, Math.floor(qty)),
    );

    setQuantity(validQuantity);
  };

  // Handle Add to Cart
  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Please select a size");
      return;
    }

    if (availableStock <= 0) {
      toast.error("This size is out of stock");
      return;
    }

    if (quantity > availableStock) {
      toast.error(`Only ${availableStock} items available`);
      return;
    }

    addToCart(product, selectedSize, quantity);

    toast.success("Added to Cart Successfully!", {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: false,
    });
  };

  // Loading
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  // Error
  if (error || !product) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-gray-700">
          {error || "Product not found"}
        </h2>

        <button
          onClick={() => navigate("/products")}
          className="mt-4 bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
        >
          Return to Products
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start relative">
        {/* Image Section */}

        <div className="relative z-10" data-aos="fade-right">
          <div className="w-full max-w-md mx-auto aspect-w-1 aspect-h-1 rounded-lg overflow-hidden shadow-lg">
            <img
              className="w-full h-full object-contain"
              src={product.image}
              alt={product.name}
            />
          </div>
        </div>

        {/* Product Details Section */}

        <div
          className="flex flex-col relative z-20 mt-4 md:mt-0"
          data-aos="fade-left"
        >
          <nav className="text-sm mb-4">
            <button
              onClick={() => navigate("/collection")}
              className="text-blue-500 hover:underline"
            >
              ← Back to Products
            </button>
          </nav>

          {/* Product Name */}

          <h2 className="text-3xl font-extrabold text-gray-800 mb-4">
            {product.name}
          </h2>

          {/* Description */}

          <p className="text-lg text-gray-600 mb-6">{product.description}</p>

          {/* Price */}

          <p className="text-2xl font-semibold text-gray-900 mb-6">
            {product.price.toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
            })}
          </p>

          {/* Size Selection */}

          {product.sizes && product.sizes.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                Select Size:
              </h3>

              <div className="grid grid-cols-4 gap-3">
                {product.sizes.map((size) => {
                  const stock = getStock(size);

                  const isOutOfStock = stock <= 0;

                  const isSelected = selectedSize === size;

                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => {
                        handleSizeChange({
                          target: { value: size },
                        });
                      }}
                      className={`flex flex-col items-center justify-center p-3 border rounded transition-all

                        ${
                          isSelected
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-gray-200"
                        }

                        ${
                          isOutOfStock
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed line-through"
                            : "hover:border-blue-400 cursor-pointer"
                        }
                      `}
                    >
                      <span className="font-semibold">{size}</span>

                      <span className="text-xs mt-1">
                        {isOutOfStock
                          ? "Out of Stock"
                          : stock <= 5
                            ? `Only ${stock} left`
                            : "In Stock"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected Size Stock Information */}

          {selectedSize && (
            <div className="mb-5">
              {availableStock > 0 ? (
                <p className="text-green-500 font-medium">
                  {availableStock} items available in size {selectedSize}
                </p>
              ) : (
                <p className="text-red-600 font-medium">
                  This size is currently out of stock.
                </p>
              )}
            </div>
          )}

          {/* Quantity Section */}

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              Quantity:
            </h3>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleQuantityChange(quantity - 1)}
                disabled={!selectedSize || quantity <= 1}
                className="w-10 h-10 flex items-center justify-center border rounded hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                -
              </button>

              <input
                type="number"
                value={quantity}
                onChange={(e) => handleQuantityChange(e.target.value)}
                min="1"
                max={Math.min(availableStock, 99)}
                disabled={!selectedSize || availableStock <= 0}
                className="w-20 text-center border p-2 rounded disabled:bg-gray-100"
              />

              <button
                onClick={() => handleQuantityChange(quantity + 1)}
                disabled={
                  !selectedSize || quantity >= Math.min(availableStock, 99)
                }
                className="w-10 h-10 flex items-center justify-center border rounded hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>

            {selectedSize && availableStock > 0 && (
              <p className="text-sm text-gray-500 mt-2">
                Maximum quantity: {Math.min(availableStock, 99)}
              </p>
            )}
          </div>

          {/* Add to Cart Button */}

          <button
            className={`w-full py-4 px-6 rounded-lg text-white font-semibold transition duration-300

              ${
                !selectedSize || availableStock <= 0
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-black hover:bg-gray-800"
              }
            `}
            onClick={handleAddToCart}
            disabled={!selectedSize || availableStock <= 0}
          >
            {!selectedSize
              ? "Please Select a Size"
              : availableStock <= 0
                ? "Out of Stock"
                : "Add to Cart"}
          </button>

          {/* Product Details */}

          <div className="mt-12 border-t pt-8">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">
              Product Details
            </h3>

            <dl className="grid grid-cols-1 gap-4">
              <div>
                <dt className="font-medium text-gray-700">Category</dt>

                <dd className="mt-1 text-gray-600">
                  {product.category || "Not specified"}
                </dd>
              </div>

              <div>
                <dt className="font-medium text-gray-700">Sub Category</dt>

                <dd className="mt-1 text-gray-600">
                  {product.subCategory || "Not specified"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};

export default ProductDetail;
