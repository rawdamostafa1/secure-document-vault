const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { authenticate, authorize } = require('../middleware/auth');
const {
  uploadDocument,
  getDocuments,
  downloadDocument,
  deleteDocument,
  verifyDocument
} = require('../controllers/documentController');

// Multer Config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, `temp_${Date.now()}_${file.originalname}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Routes
router.post('/upload', authenticate, upload.single('document'), uploadDocument);
router.get('/', authenticate, getDocuments);
router.get('/download/:id', authenticate, downloadDocument);
router.delete('/:id', authenticate, deleteDocument);
router.get('/verify/:id', authenticate, verifyDocument);

module.exports = router;