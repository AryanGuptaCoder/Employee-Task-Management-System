require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Admin environment variables are missing");
        }
        const existingUser = await User.findOne({
            email: ADMIN_EMAIL
        });
        if (existingUser) {
            console.log("This email is already registered.");
            return;
        }
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
        await User.create({
            name: ADMIN_NAME,
            email: ADMIN_EMAIL,
            password: hashedPassword,
            role: "admin"
        });
        console.log("Admin account created successfully!");
    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};
createAdmin();