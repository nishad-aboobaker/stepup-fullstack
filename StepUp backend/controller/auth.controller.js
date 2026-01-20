import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

// jwt creation

function generateToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_KEY, {
    expiresIn: "20m",
  });
}

function sendToken(res, token) {
  res.cookie("accessToken", token, {
    httpOnly: true,
    secure: false,        // true in production (HTTPS)
    sameSite: "lax",
    maxAge: 20 * 60 * 1000, // 20 minutes
  });
}

//registering user

export async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email Alreay in Use" });
    }
    const user = await User.create({ name, email, password });
    res.status(201).json({ message: "Registration successful" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

//login User#

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select(
      "+password isBlocked role"
    );
    if (!user) {
      return res.status(401).json({ message: "Email Not Found" });
    }

    if (user.isBlocked) {
      return res.status(403).json({ message: "User is blocked" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid Password" });
    }

    const token = generateToken(user);
    sendToken(res, token);

    res.status(200).json({ message: "Login Successfull", token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
