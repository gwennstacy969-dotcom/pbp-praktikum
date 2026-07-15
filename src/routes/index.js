const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const categoryController = require('../controllers/categoryController');
const productController = require('../controllers/productController');
const checkoutController = require('../controllers/checkoutController');

const { authenticateToken, authorizeRole } = require('../middleware/auth');

// Auth Routes
router.post('/register', authController.register); // (Opsional: Batasi register hanya untuk admin, namun kita biarkan terbuka sesuai konteks latihan)
router.post('/login', authController.login);

// Semua route di bawah ini membutuhkan authentication (harus login)
router.use(authenticateToken);

// --- Categories Routes ---
// GET bisa diakses oleh admin maupun user
router.get('/categories', authorizeRole('admin', 'user'), categoryController.getAllCategories);

// POST, PUT, DELETE hanya bisa diakses oleh admin
router.post('/categories', authorizeRole('admin'), categoryController.createCategory);
router.put('/categories/:id', authorizeRole('admin'), categoryController.updateCategory);
router.delete('/categories/:id', authorizeRole('admin'), categoryController.deleteCategory);


// --- Products Routes ---
// GET bisa diakses oleh admin maupun user
router.get('/products', authorizeRole('admin', 'user'), productController.getAllProducts);

// POST, PUT, DELETE hanya bisa diakses oleh admin
router.post('/products', authorizeRole('admin'), productController.createProduct);
router.put('/products/:id', authorizeRole('admin'), productController.updateProduct);
router.delete('/products/:id', authorizeRole('admin'), productController.deleteProduct);


// --- Checkout & Transactions Routes ---
// Checkout hanya boleh dilakukan oleh user (kasir)
router.post('/checkout', authorizeRole('user'), checkoutController.checkout);

// Invoice bisa diakses oleh user (yang membuat) atau admin (untuk laporan)
router.get('/transactions/:id', authorizeRole('admin', 'user'), checkoutController.getInvoice);

module.exports = router;
