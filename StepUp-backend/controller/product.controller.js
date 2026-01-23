import Product from "../models/product.model.js";

//create product
export async function createProduct(req, res) {
  try {
    if (req.file) {
      req.body.thumbnail = req.file.path.replace(/\\/g, "/"); // Normalize path
    }
    const product = await Product.create(req.body);
    res.status(201).json({ message: "Product Created Successfully", product });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

//get all product
export async function getProduct(req, res) {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

//get Single Product
export async function getSingleProduct(req, res) {


  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "product Not Found" });
    }
    res.status(200).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

//get pruducts by category
export async function getProductByCategory(req, res) {
  try {
    const product = await Product.find({ category: req.params.category });
    if (product.length === 0) {
      return res.status(404).json({ message: "Products Not Found" });
    }
    res.status(200).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

//update product
export async function updateProduct(req, res) {
  try {
    if (req.file) {
      req.body.thumbnail = req.file.path.replace(/\\/g, "/");
    }
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: "product not found" });
    }
    res.status(200).json({ message: "Product Updated", product });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

//delete prooduct
export async function deleteProduct(req, res) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product Not Found" });
    }
    res.status(200).json({ message: "Product Deleted Successfully" });
  } catch (error) {
    res.status(400).json({ message: "Invalid Product Id" }); // Should probably log error instead of static message
  }
}
