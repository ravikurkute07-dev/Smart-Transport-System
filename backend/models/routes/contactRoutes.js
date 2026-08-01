const express = require("express");
const Contact = require("../models/Contact");
const upload = require("../middleware/upload");

const router = express.Router();

// ✅ GET all contacts
router.get("/", async (req, res) => {
  const data = await Contact.find().sort({ _id: -1 });
  res.json(data);
});

// ✅ ADD contact (photo optional)
router.post("/", upload.single("photo"), async (req, res) => {
  const { name, phone, email } = req.body;

  const newContact = new Contact({
    name,
    phone,
    email,
    photo: req.file ? req.file.path : "",
  });

  await newContact.save();
  res.json(newContact);
});

// ✅ DELETE contact
router.delete("/:id", async (req, res) => {
  await Contact.findByIdAndDelete(req.params.id);
  res.json({ msg: "Deleted" });
});

module.exports = router;
