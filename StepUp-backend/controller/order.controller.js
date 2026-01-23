import Cart from "../models/cart.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";

export async function placeOrder(req, res) {
  try {
    const userId = req.user.id;
    const { paymentMethod, shippingAddress } = req.body;

    if (!paymentMethod) {
      return res.status(400).json({ message: "Payment Method Required" });
    }

    if (!shippingAddress) {
      return res.status(400).json({ message: "Shipping Address Required" });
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
        thumbnail: product.thumbnail, // Add thumbnail for order history display
      });
    }

    // Create order
    const order = await Order.create({
      user: userId,
      items: orderItems,
      subtotal,
      paymentMethod,
      shippingAddress,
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

// Admin: Get all orders from all users
export async function getAllOrders(req, res) {
  try {
    const orders = await Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    console.error("Error fetching all orders:", error);
    res.status(500).json({ message: error.message });
  }
}

// Admin: Update order status
export async function updateOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ["Pending", "Shipped", "Delivered"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid status. Must be one of: Pending, Shipped, Delivered"
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({
      message: "Order status updated successfully",
      updated: true,
      order
    });
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ message: error.message });
  }
}

// Admin: Get orders for a specific user
export async function getUserOrders(req, res) {
  try {
    const { userId } = req.params;

    const orders = await Order.find({ user: userId })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    console.error("Error fetching user orders:", error);
    res.status(500).json({ message: error.message });
  }
}

// Admin: Cancel order
export async function cancelOrder(req, res) {
  try {
    const { id } = req.params;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Prevent cancelling delivered orders
    if (order.status === "Delivered") {
      return res.status(400).json({
        message: "Cannot cancel delivered orders"
      });
    }

    // Prevent cancelling already cancelled orders
    if (order.status === "Cancelled") {
      return res.status(400).json({
        message: "Order is already cancelled"
      });
    }

    // Update order status to Cancelled
    order.status = "Cancelled";
    await order.save();

    res.status(200).json({
      message: "Order cancelled successfully",
      order
    });
  } catch (error) {
    console.error("Error cancelling order:", error);
    res.status(500).json({ message: error.message });
  }
}
