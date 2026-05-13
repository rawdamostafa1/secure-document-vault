const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Document } = require('../models/index');

// Encryption Helper
const encrypt = (buffer) => {
  const iv = crypto.randomBytes(16);
  const key = Buffer.from(process.env.ENCRYPTION_KEY, 'utf8').slice(0, 32);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  return { iv: iv.toString('hex'), encryptedData: encrypted };
};

// Decryption Helper
const decrypt = (encryptedData, ivHex) => {
  const iv = Buffer.from(ivHex, 'hex');
  const key = Buffer.from(process.env.ENCRYPTION_KEY, 'utf8').slice(0, 32);
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  return Buffer.concat([decipher.update(encryptedData), decipher.final()]);
};

// Hash Helper
const generateHash = (buffer) => {
  return crypto.createHash('sha256').update(buffer).digest('hex');
};

// Sign Helper
const signDocument = (hash) => {
  const secret = process.env.JWT_SECRET;
  return crypto.createHmac('sha256', secret).update(hash).digest('hex');
};

// Upload Document
const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileBuffer = fs.readFileSync(req.file.path);
    const hash = generateHash(fileBuffer);
    const signature = signDocument(hash);
    const { iv, encryptedData } = encrypt(fileBuffer);

    const encryptedName = `${crypto.randomUUID()}.enc`;
    const encryptedPath = path.join(__dirname, '../uploads', encryptedName);
    fs.writeFileSync(encryptedPath, encryptedData);
    fs.unlinkSync(req.file.path);

    const document = await Document.create({
      originalName: req.file.originalname,
      encryptedName,
      mimeType: req.file.mimetype,
      size: req.file.size,
      hash,
      signature,
      encryptionIv: iv,
      userId: req.user.id
    });

    res.status(201).json({
      message: 'Document uploaded successfully',
      document: {
        id: document.id,
        originalName: document.originalName,
        mimeType: document.mimeType,
        size: document.size,
        hash: document.hash,
        status: document.status,
        createdAt: document.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get All Documents
const getDocuments = async (req, res) => {
  try {
    const where = req.user.role === 'user' ? { userId: req.user.id } : {};
    const documents = await Document.findAll({
      where,
      attributes: ['id', 'originalName', 'mimeType', 'size', 'hash', 'status', 'userId', 'createdAt']
    });
    res.status(200).json({ documents });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Download Document
const downloadDocument = async (req, res) => {
  try {
    const document = await Document.findByPk(req.params.id);
    if (!document) return res.status(404).json({ message: 'Document not found' });

    if (req.user.role === 'user' && document.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const encryptedPath = path.join(__dirname, '../uploads', document.encryptedName);
    const encryptedData = fs.readFileSync(encryptedPath);
    const decryptedData = decrypt(encryptedData, document.encryptionIv);

    res.setHeader('Content-Disposition', `attachment; filename="${document.originalName}"`);
    res.setHeader('Content-Type', document.mimeType);
    res.send(decryptedData);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete Document
const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findByPk(req.params.id);
    if (!document) return res.status(404).json({ message: 'Document not found' });

    if (req.user.role === 'user' && document.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const encryptedPath = path.join(__dirname, '../uploads', document.encryptedName);
    if (fs.existsSync(encryptedPath)) fs.unlinkSync(encryptedPath);

    await document.destroy();
    res.status(200).json({ message: 'Document deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Verify Document Integrity
const verifyDocument = async (req, res) => {
  try {
    const document = await Document.findByPk(req.params.id);
    if (!document) return res.status(404).json({ message: 'Document not found' });

    const encryptedPath = path.join(__dirname, '../uploads', document.encryptedName);
    const encryptedData = fs.readFileSync(encryptedPath);
    const decryptedData = decrypt(encryptedData, document.encryptionIv);
    const currentHash = generateHash(decryptedData);
    const currentSignature = signDocument(currentHash);

    const isIntact = currentHash === document.hash && currentSignature === document.signature;
    await document.update({ status: isIntact ? 'verified' : 'tampered' });

    res.status(200).json({
      message: isIntact ? '✅ Document is intact' : '❌ Document has been tampered',
      isIntact,
      originalHash: document.hash,
      currentHash
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  downloadDocument,
  deleteDocument,
  verifyDocument
};