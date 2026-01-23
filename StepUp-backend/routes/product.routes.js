import express from "express";

import {
  createProduct,
  getProduct,
  getSingleProduct,
  getProductByCategory,
  updateProduct,
  deleteProduct,
} from "../controller/product.controller.js";

import { auth } from "../middleware/auth.middleware.js";
import { adminAuth } from "../middleware/admin.middleware.js"

const router = express.Router();

//public routes
router.get("/", getProduct);
router.get("/category/:category", getProductByCategory);
router.get("/:id", getSingleProduct);

import upload from "../middleware/upload.middleware.js";

//admin routes

router.post("/", auth, adminAuth, upload.single("thumbnail"), createProduct);
router.put("/:id", auth, adminAuth, upload.single("thumbnail"), updateProduct);
router.delete("/:id", auth, adminAuth, deleteProduct);

export default router;
