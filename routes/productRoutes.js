// backend/routes/productRoutes.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, authorizeManager } = require('../middlewares/authMiddleware');

// Todas as rotas de produto são protegidas e requerem que o usuário seja gerente
router.use(protect);
router.use(authorizeManager);

router.get('/', productController.getAllProducts);
router.post('/', productController.createProduct); // Criar novo produto e dar entrada inicial
router.post('/:productId/stock-entry', productController.stockEntry); // Registrar entrada em produto existente
router.patch('/:productId/update-stock', productController.updateStockQuantity); // Ajustar quantidade (+ ou -)
router.delete('/:productId', productController.deleteProduct); // Marca como inativo

module.exports = router;