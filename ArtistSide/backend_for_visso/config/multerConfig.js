const multer = require('multer');
const path = require('path');

// Configure memory storage (files stored in memory as Buffer)
const memoryStorage = multer.memoryStorage();

// File filter for images only
const imageFileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml'
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, WEBP, and SVG images are allowed.'), false);
  }
};

// File filter for documents
const documentFileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'application/pdf',
    'application/zip',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv'
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, Word, Excel, and text files are allowed.'), false);
  }
};

// General file filter (all types except executables)
const generalFileFilter = (req, file, cb) => {
  const disallowedExtensions = ['.exe', '.bat', '.cmd', '.sh', '.app', '.dmg'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (disallowedExtensions.includes(ext)) {
    cb(new Error('Executable files are not allowed.'), false);
  } else {
    cb(null, true);
  }
};

// Upload configuration for images
const imageUpload = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: imageFileFilter
});

// Upload configuration for documents
const documentUpload = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: documentFileFilter
});

// Upload configuration for general files
const generalUpload = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: generalFileFilter
});

// Upload configuration for large files (videos, etc.)
const largeFileUpload = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
  },
  fileFilter: generalFileFilter
});

// Error handler middleware for multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        msg: 'File size exceeds the limit'
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        msg: 'Too many files uploaded'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        msg: 'Unexpected field name in file upload'
      });
    }
  }
  
  if (err) {
    return res.status(400).json({
      success: false,
      msg: err.message
    });
  }
  
  next();
};

module.exports = {
  imageUpload,
  documentUpload,
  generalUpload,
  largeFileUpload,
  handleMulterError,
  imageFileFilter,
  documentFileFilter,
  generalFileFilter
};