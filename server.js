const dotenv = require("dotenv");
const express = require("express");
const cors = require("cors");
const firebaseAdmin = require("firebase-admin");
const mongoose = require("mongoose");
const axios = require("axios");
const fs = require("fs");

// Load environment variables
dotenv.config();

// Initialize Firebase Admin SDK
const serviceAccount = JSON.parse(fs.readFileSync("./serviceAccountKey.json", "utf8"));
firebaseAdmin.initializeApp({
  credential: firebaseAdmin.credential.cert(serviceAccount),
});

// Connect to MongoDB
if (!process.env.MONGO_URI) {
  console.error("❌ Error: MONGO_URI is not defined in .env file.");
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

const app = express();
app.use(cors());
app.use(express.json());

// Firebase Token Verification Route
app.post("/verifyToken", async (req, res) => {
  const idToken = req.body.idToken;
  try {
    const decodedToken = await firebaseAdmin.auth().verifyIdToken(idToken);
    res.status(200).send({ message: "✅ Token verified successfully", decodedToken });
  } catch (error) {
    res.status(400).send({ message: "❌ Token verification failed", error: error.message });
  }
});

// Define MongoDB Product Model
const Product = mongoose.model(
  "Product",
  new mongoose.Schema({
    barcode: { type: String, required: true },
    name: String,
    brand: String,
    category: String,
    expiryDate: Date,
    image: String,
  })
);

// Function to generate a random barcode
function generateRandomBarcode() {
  return `RANDOM-${Math.floor(100000000000 + Math.random() * 900000000000)}`;
}

// Barcode Lookup Route (Check MongoDB, Then OpenFoodFacts API)
app.get("/barcode/lookup/:barcode", async (req, res) => {
  try {
    const barcode = req.params.barcode;
    let product = await Product.findOne({ barcode });

    if (product) {
      return res.json({ success: true, source: "database", product });
    }

    // Fetch product from OpenFoodFacts API
    const apiUrl = `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`;
    const response = await axios.get(apiUrl);

    if (response.data.status === 1) {
      const productData = response.data.product;

      const newProduct = new Product({
        barcode,
        name: productData.product_name || "Unknown",
        brand: productData.brands || "Unknown",
        category: "Unknown",
        image: productData.image_url || "",
        expiryDate: productData.expiry_date ? new Date(productData.expiry_date) : null,
      });

      await newProduct.save(); // Save to MongoDB
      res.json({ success: true, source: "api", product: newProduct });
    } else {
      res.json({ success: false, message: "❌ Product not found" });
    }
  } catch (error) {
    console.error("❌ Error fetching product:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
});

// Route to Save Product Manually
app.post("/manual-entry", async (req, res) => {
  try {
    let { barcode, name, brand, category, expiryDate } = req.body;

    if (!name || !brand || !category || !expiryDate) {
      return res.status(400).json({ success: false, message: "❌ All fields are required" });
    }

    // If barcode is missing, generate a random one
    barcode = barcode || generateRandomBarcode();

    const product = new Product({
      barcode,
      name,
      brand,
      category,
      expiryDate,
    });

    await product.save();
    res.json({ success: true, message: "✅ Product added successfully!", product });
  } catch (error) {
    console.error("❌ Error adding product:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
});

// Route to Save Product with Barcode
app.post("/product/save", async (req, res) => {
  try {
    let { barcode, name, brand, expiryDate } = req.body;

    // If barcode is missing, generate a random one
    barcode = barcode || generateRandomBarcode();

    let product = await Product.findOne({ barcode });

    if (product) {
      product.expiryDate = expiryDate || product.expiryDate;
    } else {
      product = new Product({ barcode, name, brand, expiryDate });
    }

    await product.save();
    res.json({ success: true, message: "✅ Product saved successfully!", product });
  } catch (error) {
    console.error("❌ Error saving product:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
});

// Home Route
app.get("/", (req, res) => {
  res.send("✅ ShelfTrack Backend is Running!");
}); 
//  manual data entry
app.post("/manual-entry", async (req, res) => {
  try {
    const { name, brand, category, expiryDate } = req.body;

    if (!name || !brand || !category || !expiryDate) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    
    const newProduct = new Product({
      name,
      brand,
      category,
      expiryDate: new Date(expiryDate),
    });

    await newProduct.save();
    res.status(201).json({ success: true, message: "Product added successfully!", product: newProduct });
  } catch (error) {
    console.error("❌ Error adding product:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
});

<<<<<<< HEAD

=======
// Start the Server
>>>>>>> 8a7187a (Updated files)
const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});
