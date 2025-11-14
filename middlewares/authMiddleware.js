// backend/middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');
const { User, Perfil } = require('../models'); // Importe seus modelos
require('dotenv').config();

exports.protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Atribui o usuário à requisição, incluindo seu perfil
      req.user = await User.findByPk(decoded.id, {
        include: [{ model: Perfil, as: 'Perfil', attributes: ['NomePerfil'] }]
      });

      if (!req.user) {
        return res.status(401).json({ message: 'Usuário não encontrado para este token.' });
      }
      next();
    } catch (error) {
      console.error('Erro na autenticação do token:', error);
      return res.status(401).json({ message: 'Não autorizado, token falhou.' });
    }
  }
  if (!token) {
    return res.status(401).json({ message: 'Não autorizado, sem token.' });
  }
};

  exports.authorizeManager = (req, res, next) => {
    if (req.user && req.user.Perfil && req.user.Perfil.NomePerfil === 'gerente') {
      next();
    } else {
      return res.status(403).json({ message: 'Acesso negado. Somente gerentes podem realizar esta ação.' });
    }
  };

  exports.authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
      if (!req.user || !req.user.Perfil || !allowedRoles.includes(req.user.Perfil.NomePerfil)) {
        return res.status(403).json({
          message: `Acesso negado. Seu perfil '${req.user?.Perfil?.NomePerfil || 'desconhecido'}' não tem permissão para este recurso.`
        });
      }
      next();
    };
  };
