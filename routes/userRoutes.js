// backend/routes/userRoutes.js
const express = require("express");
const router = express.Router();
const { User, Perfil } = require('../models'); // Importa User e Perfil do seu models/index.js
const userController = require('../controllers/userController'); // Importa o userController

const authMiddlewareFunctions = require("../middlewares/authMiddleware");
console.log('Conteúdo de authMiddlewareFunctions:', authMiddlewareFunctions);

// Desestrutura TODAS as funções de middleware que você vai usar neste arquivo
const { protect, authorizeManager, authorizeRoles } = require("../middlewares/authMiddleware");

// Rota para listar barbeiros (protegida para qualquer usuário logado)
router.get("/barbers", protect, async (req, res) => {
  try {
    const barbers = await User.findAll({
      include: [{
        model: Perfil,
        as: 'Perfil', // Certifique-se que 'Perfil' é o alias correto da sua associação User.belongsTo(Perfil)
        where: { NomePerfil: 'barbeiro' },
        attributes: [] // Não precisa trazer dados do perfil na lista de barbeiros, só filtrar
      }],
      // Ajuste os atributos para as PROPRIEDADES do seu modelo User
      // Se no modelo User você tem 'name' e 'email' (que mapeiam para 'Nome' e 'Email' no banco via 'field'):
      attributes: ['UsuarioID', 'name', 'email']
      // Se no modelo User as propriedades são 'Nome' e 'Email' diretamente:
      // attributes: ['UsuarioID', 'Nome', 'Email']
    });
    res.json(barbers);
  } catch (error) {
    console.error("Erro ao buscar barbeiros:", error);
    res.status(500).json({ message: "Erro ao buscar barbeiros." });
  }
});

// Rota para listar usuários por perfil (ex: clientes para barbeiros/gerentes)
router.get(
  "/role/:roleName",
  protect,                                // Garante que está logado
  authorizeRoles('barbeiro', 'gerente'),  // Agora authorizeRoles está definido e permite acesso para barbeiros ou gerentes
  userController.getUsersByRole           // Função do controller para buscar os usuários
);

// Exemplo: Rota para o gerente listar todos os usuários
router.get(
    "/", // Rota GET para /api/users/ (se montado assim no index.js)
    protect,
    authorizeManager, // Apenas gerentes
    userController.getAllUsers // Função do controller para buscar todos os usuários
);


module.exports = router;