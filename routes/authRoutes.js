const express = require("express");
const router = express.Router();
const { register,
    login,
    getEmployees 
} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
router.post("/register", register);
router.post("/login", login);
router.get("/employees", authMiddleware, (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Only administrators can view employees"
        });
    }
    next();
}, getEmployees);
router.get("/profile", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "Authentication successful",
        user: req.user
    });
});
module.exports = router;