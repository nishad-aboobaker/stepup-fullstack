import User from "../models/user.model.js";

export async function createDefaultAdmin() {
    try {
        console.log("Checking for existing admin...");

        const adminExist = await User.findOne({ role: "admin" });

        if (adminExist) {
            console.log("✓ Admin Already Exists");
            console.log(`  Email: ${adminExist.email}`);
            return;
        }

        console.log("Creating default admin...");
        console.log(`  Name: ${process.env.ADMIN_NAME}`);
        console.log(`  Email: ${process.env.ADMIN_EMAIL}`);

        await User.create({
            name: process.env.ADMIN_NAME,
            email: process.env.ADMIN_EMAIL,
            password: process.env.ADMIN_PASSWORD,
            role: "admin"
        });

        console.log("✓ Default Admin Created Successfully!");
        console.log(`  Login with: ${process.env.ADMIN_EMAIL} / ${process.env.ADMIN_PASSWORD}`);

    } catch (error) {
        console.error("✗ Error creating default admin:");
        console.error(error.message);
        if (error.code === 11000) {
            console.error("  Duplicate email detected. Admin might already exist.");
        }
    }
}