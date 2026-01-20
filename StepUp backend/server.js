import express from "express"
import dotenv from "dotenv"
import cors from "cors";
import cookieParser from "cookie-parser";


import { connectDB } from "./config/db.js"
import { createDefaultAdmin } from "./config/adminSeeder.js"

import authRoutes from "./routes/auth.routes.js"
import userRoutes from "./routes/user.routes.js"
import productRoutes from "./routes/product.routes.js"
import cartRoutes from "./routes/cart.routes.js"
import orderRoutes from "./routes/order.routes.js"

dotenv.config();

const app = express()

app.use(express.json())
app.use(cookieParser());

app.use(cors({
    origin: "http://localhost:4200",
    credentials: true
}));

connectDB().then(async () => {
    await createDefaultAdmin()
})

app.use("/auth", authRoutes)
app.use("/users", userRoutes)
app.use("/products", productRoutes)
app.use("/cart", cartRoutes)
app.use("/orders", orderRoutes);
app.use("/uploads", express.static("uploads"));


app.get("/", (req, res) => {
    res.send("API is Running")
});

const port = process.env.PORT || 5000

app.listen(port, () => {
    console.log(`server starter running at http://localhost:${port}`);
})