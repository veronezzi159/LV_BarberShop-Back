// backend/config/db.js
const { Sequelize } = require('sequelize');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') }); // Se .env está na pasta backend

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mssql',
    dialectOptions: {
      options: {
        encrypt: false,
        trustServerCertificate: true,
        useUTC: false 
      }
    },
    logging: console.log, // MANTENHA ISSO ATIVO PARA VER A QUERY GERADA
    timezone: '-03:00'
  }
);

module.exports = sequelize;