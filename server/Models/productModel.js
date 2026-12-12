import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },

  description: {
    type: String,
    required: true,
  },

  price: {
    type: Number,
    required: true,
    min: [0, "Price must be a positive number"],
  },

  category: {
    type: String,
    required: true,
  },

  subCategory: {
    type: String,
    required: true,
  },

  image: {
    type: String,
    required: true,
  },

  sizes: {
    type: [String],
    default: [],
  },

  bestseller: {
    type: Boolean,
    default: false,
  },

  // Size-wise inventory management
  stock: {
    type: Map,
    of: {
      type: Number,
      min: [0, "Stock cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Stock must be a whole number",
      },
    },
    default: {},
  },
});

const Product = mongoose.model("Product", productSchema);

export default Product;
