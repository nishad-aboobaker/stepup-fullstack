import express from "express"
import { login, register, changePassword } from "../controller/auth.controller.js"

const router = express.Router()

router.post("/register", register)
router.post("/login", login)
router.post("/change-password", changePassword) // No auth required

export default router