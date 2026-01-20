import Cart from "../models/cart.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";

export async function placeOrder(req, res) {
  try {
    const userId = req.user.id;
    const { paymentMethod } = req.body;

    if (!paymentMethod) {
      return res.status(400).json({ message: "Payment Method Required" });
    }

    // Fetch user cart
    const cart = await Cart.findOne({ user: userId }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    let subtotal = 0;
    const orderItems = [];

    // Calculate total & validate stock
    for (const item of cart.items) {
      const product = item.product;

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}`,
        });
      }

      subtotal += product.price * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });
    }

    // Create order
    const order = await Order.create({
      user: userId,
      items: orderItems,
      subtotal,
      paymentMethod,
    });

    // Reduce stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: "Order placed successfully",
      orderId: order._id,
      subtotal: order.subtotal,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
}

export async function getMyOrders(req, res) {
  try {
    const order = await Order.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    // .populate("items.product", "name price thumbnail")

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function getorderById(req, res) {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id,
    });
    // .populate("items.product", "name price thumbnail")

    if (!order) {
      return res.status(404).json({ message: "Order Not Found" });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
