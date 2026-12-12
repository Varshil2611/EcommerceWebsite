import { createContext, useState, useEffect } from "react";
import { toast } from "react-toastify";
import API from "../api/axios.js";

export const ShopContext = createContext({
  products: [],
  cart: [],
  currency: "$",
  deliveryfee: 10,
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
});

const ShopContextProvider = ({ children }) => {
  const [products, setProducts] = useState([]);

  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem("cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Error loading cart:", error);
      return [];
    }
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await API.get("/products");

        const data = response.data;

        setProducts(data);
      } catch (err) {
        setError("Failed to fetch products");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (cart.length > 0) {
      localStorage.setItem("cart", JSON.stringify(cart));
    } else {
      localStorage.removeItem("cart");
    }
  }, [cart]);

  const getAvailableStock = (product, size) => {
    if (!product || !product.stock) return 0;

    const stock =
      product.stock instanceof Map
        ? product.stock.get(size)
        : product.stock[size];

    return Number(stock) || 0;
  };

  const addToCart = (product, selectedSize, quantity) => {
    const availableStock = getAvailableStock(product, selectedSize);

    const requestedQuantity = Number(quantity);

    if (!selectedSize) {
      toast.error("Please select a size");
      return;
    }

    if (!Number.isInteger(requestedQuantity) || requestedQuantity < 1) {
      toast.error("Invalid quantity");
      return;
    }

    if (availableStock <= 0) {
      toast.error("This size is out of stock");
      return;
    }

    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex(
        (item) => item._id === product._id && item.size === selectedSize,
      );

      const existingQuantity =
        existingItemIndex !== -1 ? prevCart[existingItemIndex].quantity : 0;

      const totalQuantity = existingQuantity + requestedQuantity;

      if (totalQuantity > availableStock) {
        toast.error(
          `Only ${availableStock} items available in size ${selectedSize}`,
        );

        return prevCart;
      }

      if (existingItemIndex !== -1) {
        const updatedCart = [...prevCart];

        updatedCart[existingItemIndex] = {
          ...updatedCart[existingItemIndex],
          ...product,
          size: selectedSize,
          quantity: totalQuantity,
        };

        return updatedCart;
      }

      return [
        ...prevCart,
        {
          ...product,
          size: selectedSize,
          quantity: requestedQuantity,
        },
      ];
    });
  };

  const removeFromCart = (productId, size) => {
    setCart((prevCart) =>
      prevCart.filter(
        (item) => !(item._id === productId && item.size === size),
      ),
    );

    toast.success("Product removed from cart");
  };

  const updateQuantity = (productId, size, newQuantity) => {
    const quantity = Number(newQuantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      toast.error("Invalid quantity");
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item._id === productId && item.size === size) {
          const availableStock = getAvailableStock(item, size);

          if (quantity > availableStock) {
            toast.error(`Only ${availableStock} items available`);

            return item;
          }

          return {
            ...item,
            quantity,
          };
        }

        return item;
      }),
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  const value = {
    products,
    cart,
    currency: "$",
    deliveryfee: 10,

    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,

    loading,
    error,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

export default ShopContextProvider;
