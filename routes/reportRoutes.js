// backend/routes/reportRoutes.js
const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { protect, authorizeManager } = require('../middlewares/authMiddleware');

// Todas as rotas de relatório são protegidas e requerem que o usuário seja gerente
router.use(protect);
router.use(authorizeManager);

router.get('/stock-movements', reportController.getStockMovementsReport);
router.get('/appointments', reportController.getAppointmentsReport); // Rota para relatório de agendamentos

module.exports = router;