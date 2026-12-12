import { useState } from "react";
import "react-toastify/dist/ReactToastify.css";
import API from "../api/axios.js";

const AddProductForm = () => {
  const [productData, setProductData] = useState({
    name: "",
    description: "",
    price: "",
    image: null,
    category: "",
    subCategory: "",
    sizes: ["S", "M", "L", "XL"],
    selectedSizes: [],
    stock: {},
    bestseller: false,
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    setProductData((prevData) => {
      if (type === "checkbox") {
        if (name === "sizes") {
          const updatedSizes = checked
            ? [...prevData.selectedSizes, value]
            : prevData.selectedSizes.filter((size) => size !== value);

          return {
            ...prevData,
            selectedSizes: updatedSizes,
          };
        }

        return { ...prevData, [name]: checked };
      }

      if (type === "file") {
        return { ...prevData, [name]: files[0] };
      }

      return { ...prevData, [name]: value };
    });
  };

  // Handle size-wise stock quantity
  const handleStockChange = (size, value) => {
    setProductData((prevData) => ({
      ...prevData,
      stock: {
        ...prevData.stock,
        [size]: value,
      },
    }));
  };

  // Calculate total stock
  const totalStock = productData.selectedSizes.reduce(
    (total, size) => total + Number(productData.stock[size] || 0),
    0,
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (
      !productData.name ||
      !productData.description ||
      !productData.price ||
      !productData.category ||
      !productData.selectedSizes.length
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    // Validate stock
    for (const size of productData.selectedSizes) {
      if (
        productData.stock[size] === undefined ||
        productData.stock[size] === "" ||
        !Number.isInteger(Number(productData.stock[size])) ||
        Number(productData.stock[size]) < 0
      ) {
        alert(`Please enter valid stock for size ${size}`);
        return;
      }
    }

    setLoading(true);

    const formData = new FormData();

    formData.append("name", productData.name);
    formData.append("description", productData.description);
    formData.append("price", productData.price);
    formData.append("category", productData.category);
    formData.append("subCategory", productData.subCategory);
    formData.append("bestseller", productData.bestseller);

    formData.append("sizes", JSON.stringify(productData.selectedSizes));

    // Send size-wise stock
    formData.append(
      "stock",
      JSON.stringify(
        Object.fromEntries(
          productData.selectedSizes.map((size) => [
            size,
            Number(productData.stock[size]),
          ]),
        ),
      ),
    );

    if (productData.image) {
      formData.append("image", productData.image);
    }

    try {
      await API.post("/products", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Product Added Successfully!");

      setProductData({
        name: "",
        description: "",
        price: "",
        image: null,
        category: "",
        subCategory: "",
        sizes: ["S", "M", "L", "XL"],
        selectedSizes: [],
        stock: {},
        bestseller: false,
      });
    } catch (error) {
      console.error("Error adding product:", error);
      alert(error.response?.data?.message || "Error adding product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 bg-white rounded shadow-lg">
      <h2 className="text-2xl font-bold mb-6">Add New Product</h2>

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        {/* Product Name & Description */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Product Name
            </label>

            <input
              type="text"
              name="name"
              value={productData.name}
              onChange={handleChange}
              required
              className="w-full p-2 border rounded"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Description
            </label>

            <textarea
              name="description"
              value={productData.description}
              onChange={handleChange}
              required
              rows="4"
              className="w-full p-2 border rounded"
            />
          </div>
        </div>

        {/* Price & Image */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Price
            </label>

            <input
              type="number"
              name="price"
              value={productData.price}
              onChange={handleChange}
              min="0"
              required
              className="w-full p-2 border rounded"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Product Image
            </label>

            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleChange}
              className="w-full p-2 border rounded"
            />
          </div>
        </div>

        {/* Category & Subcategory */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Category
            </label>

            <select
              name="category"
              value={productData.category}
              onChange={handleChange}
              required
              className="w-full p-2 border rounded"
            >
              <option value="">Select a Category</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Kids">Kids</option>
            </select>
          </div>

          {productData.category && (
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Subcategory
              </label>

              <select
                name="subCategory"
                value={productData.subCategory}
                onChange={handleChange}
                required
                className="w-full p-2 border rounded"
              >
                <option value="">Select a Subcategory</option>
                <option value="Topwear">Topwear</option>
                <option value="Bottomwear">Bottomwear</option>
                <option value="Winterwear">Winterwear</option>
              </select>
            </div>
          )}
        </div>

        {/* Sizes */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">
            Select Sizes
          </h3>

          <div className="grid grid-cols-4 gap-2">
            {productData.sizes.map((size) => (
              <label
                key={size}
                className={`flex items-center justify-center p-3 border rounded cursor-pointer
                  ${
                    productData.selectedSizes.includes(size)
                      ? "border-gray-800 bg-gray-100"
                      : "border-gray-200"
                  }`}
              >
                <input
                  type="checkbox"
                  name="sizes"
                  value={size}
                  checked={productData.selectedSizes.includes(size)}
                  onChange={handleChange}
                  className="hidden"
                />

                {size}
              </label>
            ))}
          </div>
        </div>

        {/* Size-wise Stock Management */}
        {productData.selectedSizes.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-3">
              Manage Stock Quantity
            </h3>

            <div className="space-y-3">
              {productData.selectedSizes.map((size) => (
                <div
                  key={size}
                  className="flex items-center justify-between gap-4 border p-3 rounded"
                >
                  <label className="font-medium text-gray-700">
                    Size {size}
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Enter quantity"
                    value={productData.stock[size] ?? ""}
                    onChange={(e) => handleStockChange(size, e.target.value)}
                    required
                    className="w-40 p-2 border rounded"
                  />
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 bg-gray-100 rounded">
              <p className="font-semibold">
                Total Available Stock: {totalStock}
              </p>
            </div>
          </div>
        )}

        {/* Bestseller */}
        <div className="mb-4">
          <label className="flex items-center text-gray-700 font-medium">
            <input
              type="checkbox"
              name="bestseller"
              checked={productData.bestseller}
              onChange={handleChange}
              className="mr-2"
            />
            Bestseller
          </label>
        </div>

        {/* Submit */}
        <div className="mt-6">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-gray-800 text-white font-bold rounded disabled:opacity-50"
          >
            {loading ? "Adding..." : "Add Product"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProductForm;
