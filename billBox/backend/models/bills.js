
const mongoose = require("mongoose");

const billSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    vendor: {
        type: String,
        required: true
    },
    invoiceNo: {
        type: String
    },
    total: {
        type: Number,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    category: {
        type: String
    },
    payMode: {
        type: String
    },
    notes: {
        type: String
    },
    fileKey: { type: String },
    fileName: { type: String },
    verified: { type: Boolean, default: false },
}, { timestamps: true });

const Bill = mongoose.model("Bill", billSchema);

module.exports = Bill;
