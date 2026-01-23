import express from "express";
import {
  addtoCart,
  getCart,
  updateCartItem,
  removeFromCart,
  clearCart
} from "../controller/cart.controller.js";

import { auth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", auth, addtoCart);
router.get("/", auth, getCart);
router.put("/:productId", auth, updateCartItem);
router.delete("/:productId", auth, removeFromCart);
router.delete("/", auth, clearCart);

export default router;


