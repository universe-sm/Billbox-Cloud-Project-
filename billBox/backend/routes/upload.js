const express = require("express");
const {
  S3Client,
  PutObjectCommand,
  GetObjectCommand
} = require("@aws-sdk/client-s3");

const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const Bill = require("../models/bills");
const auth = require("../middleware/authmiddleware");

const router = express.Router();

const s3 = new S3Client({
  region: process.env.AWS_REGION
});

const ALLOWED = ["application/pdf", "image/jpeg", "image/png"];

// Generate upload URL
router.post("/url", auth, async (req, res) => {
  try {
    const { fileName, fileType } = req.body;

    if (!fileName || !ALLOWED.includes(fileType)) {
      return res.status(400).json({
        message: "Only PDF, JPG or PNG allowed"
      });
    }

    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `bills/${req.user.id}/${Date.now()}-${safeName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      ContentType: fileType
    });

    const uploadUrl = await getSignedUrl(s3, command, {
      expiresIn: 300
    });

    res.json({ uploadUrl, key });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Could not create upload link"
    });
  }
});

// Generate download URL
router.get("/download/:billId", auth, async (req, res) => {
  try {
    const bill = await Bill.findOne({
      _id: req.params.billId,
      user: req.user.id
    });

    if (!bill || !bill.fileKey) {
      return res.status(404).json({
        message: "File not found"
      });
    }

    const command = new GetObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: bill.fileKey
    });

    const url = await getSignedUrl(s3, command, {
      expiresIn: 300
    });

    res.json({ url });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Could not create download link"
    });
  }
});

module.exports = router;