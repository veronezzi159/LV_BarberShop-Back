const express = require('express');
const router = express.Router();
const { login, register } = require('../controllers/authController');

router.post('/login', (req, res, next) => {
  console.log('--- ROTA /api/auth/login ACESSADA ---'); // Log para ver se a rota é chamada
  console.log('Corpo da requisição:', req.body);
  next(); // Continua para o controller
}, login); // Chama a função login do controller

router.post('/register', (req, res, next) => {
   console.log('--- ROTA /api/auth/register ACESSADA ---');
   console.log('Corpo da requisição:', req.body);
   next();
}, register);

module.exports = router;