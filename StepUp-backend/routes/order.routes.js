import express from "express";
import { placeOrder, getMyOrders, getorderById, getAllOrders, updateOrderStatus, getUserOrders, cancelOrder } from "../controller/order.controller.js";
import { auth } from "../middleware/auth.middleware.js";
import { adminAuth } from "../middleware/admin.middleware.js";

const router = express.Router();

// Admin routes (must come before parameterized routes)
router.get("/admin/all", auth, adminAuth, getAllOrders);
router.get("/admin/user/:userId", auth, adminAuth, getUserOrders);
router.put("/admin/:id/status", auth, adminAuth, updateOrderStatus);
router.patch("/admin/:id/cancel", auth, adminAuth, cancelOrder);

// User routes
router.post("/", auth, placeOrder);
router.get("/my", auth, getMyOrders);
router.get("/:id", auth, getorderById);

export default router;
