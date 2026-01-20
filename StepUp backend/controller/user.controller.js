import User from "../models/user.model.js";

export async function profile(req, res) {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json(user);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
}
