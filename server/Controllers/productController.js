import Product from "../Models/productModel.js";
import cloudinary from "../Config/cloudinary.js";

// Get all products
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching products", error: error.message });
  }
};

// Get a product by ID
export const getProductById = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ message: "Product ID is required" });
  }

  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    return res.status(500).json({
      message: "Error fetching product",
      error: error.message,
    });
  }
};

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      subCategory,
      sizes,
      bestseller,
      stock,
    } = req.body;

    const parsedSizes = JSON.parse(sizes);
    const parsedStock = JSON.parse(stock);

    if (
      !parsedStock ||
      typeof parsedStock !== "object" ||
      Array.isArray(parsedStock)
    ) {
      return res.status(400).json({
        message: "Invalid stock data",
      });
    }

    for (const size of parsedSizes) {
      const quantity = parsedStock[size];

      if (
        quantity === undefined ||
        !Number.isInteger(Number(quantity)) ||
        Number(quantity) < 0
      ) {
        return res.status(400).json({
          message: `Invalid stock quantity for size ${size}`,
        });
      }
    }

    let image = null;

    if (req.file) {
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "products" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        );

        stream.end(req.file.buffer);
      });

      image = uploadResult.secure_url;
    }

    const newProduct = new Product({
      name,
      description,
      price,
      category,
      subCategory,
      image,
      sizes: parsedSizes,
      bestseller,
      stock: parsedStock,
    });

    await newProduct.save();

    res.status(201).json({
      message: "Product created successfully",
      product: newProduct,
    });
  } catch (error) {
    console.error("Create product error:", error);

    res.status(500).json({
      message: "Error creating product",
      error: error.message,
    });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      subCategory,
      sizes,
      bestseller,
      stock,
    } = req.body;

    const parsedSizes = JSON.parse(sizes);
    const parsedStock = JSON.parse(stock);

    // Validate stock
    if (
      !parsedStock ||
      typeof parsedStock !== "object" ||
      Array.isArray(parsedStock)
    ) {
      return res.status(400).json({
        message: "Invalid stock data",
      });
    }

    for (const size of parsedSizes) {
      const quantity = parsedStock[size];

      if (
        quantity === undefined ||
        !Number.isInteger(Number(quantity)) ||
        Number(quantity) < 0
      ) {
        return res.status(400).json({
          message: `Invalid stock quantity for size ${size}`,
        });
      }
    }

    const updatedProductData = {
      name,
      description,
      price,
      category,
      subCategory,
      sizes: parsedSizes,
      bestseller,
      stock: parsedStock,
    };

    // Upload new image if provided
    if (req.file) {
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "products" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        );

        stream.end(req.file.buffer);
      });

      updatedProductData.image = uploadResult.secure_url;
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updatedProductData,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error);

    res.status(500).json({
      message: "Error updating product",
      error: error.message,
    });
  }
};

// Delete a product
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting product", error: error.message });
  }
};

// Get total number of products
export const getTotalProducts = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    res.json({ totalProducts });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching total products", error: error.message });
  }
};
