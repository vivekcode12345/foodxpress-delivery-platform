const path = require('path');
const fs = require('fs');

const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    return res.status(201).json({
      message: 'Image uploaded successfully',
      imageUrl,
      filename: req.file.filename,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to upload image', error: error.message });
  }
};

const deleteImage = async (req, res) => {
  try {
    const { filename } = req.params;

    if (!filename) {
      return res.status(400).json({ message: 'Filename is required' });
    }

    const imagePath = path.join(__dirname, '../uploads', filename);

    // Security: ensure filename only contains safe characters
    if (!filename.match(/^[a-z0-9\-_.]+$/i)) {
      return res.status(400).json({ message: 'Invalid filename' });
    }

    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    return res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete image', error: error.message });
  }
};

module.exports = {
  uploadImage,
  deleteImage,
};
