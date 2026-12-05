const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

// this is Middleware
app.use(cors());
app.use(express.json());

// this is Home route
app.get("/", (req, res) => {
    res.send("Travel Booking API is running");
});

// this for Health check route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "API is working properly"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});