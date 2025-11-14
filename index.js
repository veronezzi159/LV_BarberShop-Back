require("dotenv").config(); // Idealmente no topo
const express = require("express");
const cors = require("cors");
const app = express();
const PORT = process.env.PORT || 3001;

// Importação de Rotas
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const reportRoutes = require("./routes/reportRoutes");
const serviceRoutes = require("./routes/serviceRoutes");

// Importa o objeto db (que inclui sequelize e os modelos) de models/index.js
const db = require('./models');

// Middlewares Principais
app.use(cors());
app.use(express.json());

// Definição das Rotas
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/products", productRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/services", serviceRoutes);

// Middleware Global de Tratamento de Erros
app.use((err, req, res, next) => {
  console.error('--- ERRO GLOBAL NÃO TRATADO CAPTURADO ---');
  console.error('Timestamp:', new Date().toISOString());
  console.error('Mensagem do Erro:', err.message);
  console.error('Stack do Erro:', err.stack);
  if (!res.headersSent) {
    res.status(err.status || 500).send({
      error: 'Ocorreu um erro inesperado no servidor!',
      details: err.message
    });
  } else {
    next(err);
  }
});

// Inicialização do Servidor e Teste de Conexão com o Banco
db.sequelize.authenticate()
  .then(() => {
    console.log('Conexão com o banco de dados estabelecida com sucesso.');
    // Se você quiser sincronizar o banco (criar tabelas se não existirem - CUIDADO em produção)
    // return db.sequelize.sync({ force: false }); // force: true recria as tabelas
    return Promise.resolve(); // Apenas para manter a cadeia de promises
  })
  // .then(() => {
  //   console.log('Banco de dados sincronizado (se sync foi chamado).');
  // })
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Não foi possível conectar ao banco de dados ou iniciar o servidor:', err);
  });