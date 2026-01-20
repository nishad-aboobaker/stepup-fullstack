import express from "express";
import { placeOrder,getMyOrders,getorderById } from "../controller/order.controller.js";
import { auth } from "../middleware/auth.middleware.js";


const router = express.Router();


router.post("/", auth, placeOrder);
router.get("/my", auth, getMyOrders);
router.get("/:id", auth, getorderById);

export default router;
