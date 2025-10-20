const ProductModel = require("../models/ProductModel");
const customError = require("../customError");
const OrderModel = require("../models/OrderModel"); // هننشئه بعدين
const ContactModel = require("../models/ContactModel");

// 🧱 عرض كل المنتجات
const AllProduct = async (req, res, next) => {
  try {
    const products = await ProductModel.find({});
    res.json(products);
  } catch (err) {
    console.error("Error retrieving products:", err);
    return next(customError({
      statusCode: 500,
      message: "Failed to retrieve products"
    }));
  }
};

// 🧾 استقبال الطلب من المستخدم (بدون login)

const makeOrder = async (req, res) => {
  try {
    const { userData, items, total } = req.body;

    // 🧾 إنشاء طلب جديد
    const newOrder = new OrderModel({ userData, items, total });
    await newOrder.save();

    // 🔄 تحديث soldCount لكل منتج تم طلبه
    for (const item of items) {
      if (item._id) {
        await ProductModel.findByIdAndUpdate(
          item._id,
          { $inc: { soldCount: item.quantity || 1 } }, // لو في quantity نزود بيها
          { new: true }
        );
      }
    }

    res.status(201).json({
      message: "Order saved successfully and soldCount updated!",
      order: newOrder,
    });
  } catch (error) {
    console.error("❌ Error saving order:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await ProductModel.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (err) {
    console.error("Error fetching product:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

const getProductsByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;
    const products = await ProductModel.find({ category });

    if (products.length === 0)
      return res.status(404).json({ message: "No products found in this category" });

    res.status(200).json(products);
  } catch (err) {
    console.error("Error fetching products by category:", err);
    return next(customError({
      statusCode: 500,
      message: "Failed to fetch products by category"
    }));
  }
};

// 📩 إضافة رسالة جديدة من صفحة Contact
const addMessage = async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    if (!name || !email || !phone || !message) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const newMessage = new ContactModel({ name, email, phone, message });
    await newMessage.save();

    res.status(201).json({ message: "Message received successfully!" });
  } catch (error) {
    console.error("❌ Error saving message:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// 📬 عرض كل الرسائل (في الداشبورد)
const getAllMessages = async (req, res) => {
  try {
    const messages = await ContactModel.find().sort({ date: -1 });
    res.status(200).json(messages);
  } catch (error) {
    console.error("❌ Error fetching messages:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
const deleteMessage = async (req, res) => {
  try {
    await ContactModel.findByIdAndDelete(req.params.id);
    res.json({ message: "Message deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete message" });
  }
};


module.exports = {
  AllProduct,
  makeOrder,
  getProductById,
  getProductsByCategory,
  addMessage, 
  getAllMessages,
  deleteMessage
};
