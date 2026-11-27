
const express = require("express");
const router = express.Router();

const {
    addBill,
    getBills,
    updateBill,
    deleteBill
} = require("../controllers/billcontroller");

const authMiddleware = require("../middleware/authmiddleware");
router.post("/", authMiddleware, addBill);
router.get("/", authMiddleware, getBills);
router.put("/:id", authMiddleware, updateBill);
router.delete("/:id", authMiddleware, deleteBill);

module.exports = router;
