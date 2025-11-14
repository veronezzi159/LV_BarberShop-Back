// backend/routes/appointmentRoutes.js
const express = require("express");
const router = express.Router();
const appointmentController = require("../controllers/appointmentController");
const { protect, authorizeRoles, authorizeManager } = require("../middlewares/authMiddleware");

// Rota para o BARBEIRO buscar SEUS PRÓPRIOS agendamentos
router.get(
  "/my",
  protect,
  authorizeRoles('barbeiro'),
  appointmentController.getMyAppointmentsAsBarber
);

// BARBEIRO: Criar um agendamento manual para um cliente
router.post(
  "/barber-booking", // Nova rota
  protect,
  authorizeRoles('barbeiro'),
  appointmentController.createAppointmentByBarber
);

// Rota para criar um novo agendamento (somente clientes logados)
router.post(
  "/",
  protect,
  authorizeRoles('cliente'),
  appointmentController.createAppointment
);

router.patch(
  "/:id/status",
  protect,
  authorizeRoles('barbeiro', 'cliente'),
  appointmentController.updateAppointmentStatus
);

// Rota para buscar todos os agendamentos (somente gerentes logados)
router.get(
  "/", // Ou "/all-appointments" para ser mais explícito
  protect,
  authorizeManager,
  appointmentController.getAllAppointments // Renomeado para clareza
);

// ROTA PARA O CLIENTE BUSCAR SEUS PRÓPRIOS AGENDAMENTOS
router.get(
  "/my-as-client", // Novo endpoint, ex: /api/appointments/my-as-client
  protect,
  authorizeRoles('cliente'), // Garante que é um cliente
  appointmentController.getClientAppointments // Nova função no controller
);

module.exports = router;