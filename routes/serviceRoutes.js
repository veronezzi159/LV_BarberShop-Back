// backend/routes/serviceRoutes.js
const express = require("express");
const router = express.Router();
const serviceController = require("../controllers/serviceController"); // Crie este controller
const { protect, authorizeRoles, authorizeManager } = require("../middlewares/authMiddleware");

// Rota para listar todos os serviços ativos (acessível por usuários logados)
router.get(
    "/",
    protect, // Todos os usuários logados podem ver os serviços
    serviceController.getAllActiveServices
);

// Rotas para gerente criar/atualizar/deletar serviços (exemplo)
// router.post("/", protect, authorizeManager, serviceController.createService);
// router.put("/:id", protect, authorizeManager, serviceController.updateService);

module.exports = router;