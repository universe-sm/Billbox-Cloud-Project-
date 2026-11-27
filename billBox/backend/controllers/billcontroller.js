
const Bill = require("../models/bills");

// Add Bill
const addBill = async (req, res) => {
    try {
        const {
            vendor, invoiceNo, total, date,
            category, payMode, notes, fileKey, fileName
        } = req.body;

        const bill = await Bill.create({
            user: req.user.id,
            vendor,
            invoiceNo,
            total,
            date,
            category,
            payMode,
            notes,
            fileKey,
            fileName
        });

        res.status(201).json({
            message: "Bill added successfully",
            bill
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Bills of Logged-in User
const getBills = async (req, res) => {
    try {
        const bills = await Bill.find({ user: req.user.id });

        res.status(200).json(bills);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Bill
const updateBill = async (req, res) => {
    try {
        const bill = await Bill.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!bill) {
            return res.status(404).json({ message: "Bill not found" });
        }

        res.status(200).json({
            message: "Bill updated successfully",
            bill
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete Bill
const deleteBill = async (req, res) => {
    try {
        const bill = await Bill.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!bill) {
            return res.status(404).json({ message: "Bill not found" });
        }

        res.status(200).json({
            message: "Bill deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    addBill,
    getBills,
    updateBill,
    deleteBill
};
