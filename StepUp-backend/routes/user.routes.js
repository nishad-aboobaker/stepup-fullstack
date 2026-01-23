import express from "express"
import { auth } from "../middleware/auth.middleware.js"
import { adminAuth } from "../middleware/admin.middleware.js"
import { profile, getAllUsers, blockUser, unblockUser, getUserByEmail } from "../controller/user.controller.js"

const router = express.Router()

// Admin routes
router.get("/admin/all", auth, adminAuth, getAllUsers)
router.get("/admin/email/:email", auth, adminAuth, getUserByEmail)
router.put("/admin/:id/block", auth, adminAuth, blockUser)
router.put("/admin/:id/unblock", auth, adminAuth, unblockUser)

// User routes
router.get("/profile", auth, profile)

export default router;