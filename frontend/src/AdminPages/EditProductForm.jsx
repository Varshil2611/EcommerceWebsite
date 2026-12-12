import { useState, useEffect } from "react";
import API from "../api/axios.js";
import { useParams, useNavigate } from "react-router-dom";

const EditProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    subCategory: "",
    sizes: [],
    stock: {},
    bestseller: false,
    image: null,
  });

  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch existing product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await API.get(`/products/${id}`);
        const data = response.data;

        setProduct({
          name: data.name || "",
          description: data.description || "",
          price: data.price ?? "",
          category: data.category || "",
          subCategory: data.subCategory || "",
          sizes: data.sizes || [],

          // Load existing size-wise stock
          stock: data.stock
            ? Object.fromEntries(
                Object.entries(data.stock).map(([size, quantity]) => [
                  size,
                  quantity,
                ]),
              )
            : {},

          bestseller: data.bestseller || false,
          image: null,
        });

        if (data.image) {
          setPreviewImage(data.image);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      }
    };

    fetchProduct();
  }, [id]);

  // Handle normal inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle image
  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setProduct((prev) => ({
      ...prev,
      image: file,
    }));

    setPreviewImage(URL.createObjectURL(file));
  };

  // Handle bestseller
  const handleCheckboxChange = (e) => {
    setProduct((prev) => ({
      ...prev,
      bestseller: e.target.checked,
    }));
  };

  // Handle sizes
  const handleSizesChange = (e) => {
    const updatedSizes = [
      ...new Set(
        e.target.value
          .split(",")
          .map((size) => size.trim())
          .filter(Boolean),
      ),
    ];

    setProduct((prev) => ({
      ...prev,
      sizes: updatedSizes,
    }));
  };

  // Handle stock quantity
  const handleStockChange = (size, value) => {
    setProduct((prev) => ({
      ...prev,
      stock: {
        ...prev.stock,
        [size]: value,
      },
    }));
  };

  // Calculate total stock
  const totalStock = product.sizes.reduce(
    (total, size) => total + Number(product.stock[size] || 0),
    0,
  );

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (product.sizes.length === 0) {
      alert("Please enter at least one size.");
      return;
    }

    // Validate stock
    for (const size of product.sizes) {
      const quantity = product.stock[size];

      if (
        quantity === undefined ||
        quantity === "" ||
        !Number.isInteger(Number(quantity)) ||
        Number(quantity) < 0
      ) {
        alert(`Please enter valid stock for size ${size}`);
        return;
      }
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("name", product.name);
      formData.append("description", product.description);
      formData.append("price", product.price);
      formData.append("category", product.category);
      formData.append("subCategory", product.subCategory);

      formData.append("sizes", JSON.stringify(product.sizes));

      // Send size-wise stock
      const updatedStock = Object.fromEntries(
        product.sizes.map((size) => [size, Number(product.stock[size])]),
      );

      formData.append("stock", JSON.stringify(updatedStock));

      formData.append("bestseller", product.bestseller);

      if (product.image instanceof File) {
        formData.append("image", product.image);
      }

      await API.put(`/products/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Product updated successfully!");

      navigate("/admin/products");
    } catch (error) {
      console.error("Error updating product:", error);

      alert(error.response?.data?.message || "Failed to update product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 bg-white rounded shadow-lg mt-8">
      <h2 className="text-2xl font-bold mb-6">Edit Product</h2>

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        {/* Name & Description */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Product Name
            </label>

            <input
              type="text"
              name="name"
              value={product.name}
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
              rows="4"
              value={product.description}
              onChange={handleChange}
              required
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
              value={product.price}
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

            {previewImage && (
              <img
                src={previewImage}
                alt="Preview"
                className="w-24 h-24 object-cover mb-2 rounded"
              />
            )}

            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleFileChange}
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
              value={product.category}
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

          {product.category && (
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Subcategory
              </label>

              <select
                name="subCategory"
                value={product.subCategory}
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
          <label className="block text-gray-700 font-medium mb-2">
            Sizes (comma separated)
          </label>

          <input
            type="text"
            name="sizes"
            value={product.sizes.join(", ")}
            onChange={handleSizesChange}
            className="w-full p-2 border rounded"
            placeholder="S, M, L, XL"
          />
        </div>

        {/* Stock Management */}
        {product.sizes.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-3">
              Manage Stock Quantity
            </h3>

            <div className="space-y-3">
              {product.sizes.map((size) => (
                <div
                  key={size}
                  className="flex items-center justify-between gap-4 border p-3 rounded"
                >
                  <label className="font-medium">Size {size}</label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={product.stock[size] ?? ""}
                    placeholder="Enter stock"
                    onChange={(e) => handleStockChange(size, e.target.value)}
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
              checked={product.bestseller}
              onChange={handleCheckboxChange}
              className="mr-2"
            />
            Bestseller
          </label>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-gray-800 text-white font-bold rounded disabled:opacity-50"
        >
          {loading ? "Updating..." : "Update Product"}
        </button>
      </form>
    </div>
  );
};

export default EditProductForm;
