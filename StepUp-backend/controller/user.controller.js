import User from "../models/user.model.js";

export async function profile(req, res) {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json(user);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
}

// Admin: Get all users
export async function getAllUsers(req, res) {
  try {
    const users = await User.find({})
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: error.message });
  }
}

// Admin: Block user
export async function blockUser(req, res) {
  try {
    const { id } = req.params;

    // Prevent blocking admin users
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role === "admin") {
      return res.status(400).json({ message: "Cannot block admin users" });
    }

    user.isBlocked = true;
    await user.save();

    res.status(200).json({
      message: "User blocked successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    console.error("Error blocking user:", error);
    res.status(500).json({ message: error.message });
  }
}

// Admin: Unblock user
export async function unblockUser(req, res) {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.isBlocked = false;
    await user.save();

    res.status(200).json({
      message: "User unblocked successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    console.error("Error unblocking user:", error);
    res.status(500).json({ message: error.message });
  }
}

// Admin: Get user by email
export async function getUserByEmail(req, res) {
  try {
    const { email } = req.params;

    const user = await User.findOne({ email }).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching user by email:", error);
    res.status(500).json({ message: error.message });
  }
}
