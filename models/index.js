'use strict';

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const basename = path.basename(__filename);
const sequelize = require('../config/db'); 

const db = {};

fs
  .readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.slice(-3) === '.js' &&
      file.indexOf('.test.js') === -1
    );
  })
  .forEach(file => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

if (db.User && db.Perfil) {
  db.User.belongsTo(db.Perfil, {
    foreignKey: 'PerfilID',
    as: 'Perfil'
  });
  db.Perfil.hasMany(db.User, {
    foreignKey: 'PerfilID'
  });
}

db.sequelize = sequelize;
db.Sequelize = Sequelize;

if (db.Product && db.MovimentacaoEstoque) {
  db.Product.hasMany(db.MovimentacaoEstoque, {
    foreignKey: 'ProdutoID',
    as: 'movimentacoes'
  });
  db.MovimentacaoEstoque.belongsTo(db.Product, {
    foreignKey: 'ProdutoID',
    as: 'Produto'
  });
}

if (db.User && db.MovimentacaoEstoque) {
  db.User.hasMany(db.MovimentacaoEstoque, {
    foreignKey: 'UsuarioID',
    as: 'movimentacoesRealizadas'
  });
  db.MovimentacaoEstoque.belongsTo(db.User, {
    foreignKey: 'UsuarioID',
    as: 'UsuarioResponsavel'
  });
}

if (db.Appointment && db.User) {
  db.Appointment.belongsTo(db.User, { as: 'cliente', foreignKey: 'ClienteID' });
  db.Appointment.belongsTo(db.User, { as: 'barbeiro', foreignKey: 'BarbeiroID' });
}
if (db.Appointment && db.Servico) {
  db.Appointment.belongsTo(db.Servico, { as: 'servicoRealizado', foreignKey: 'ServicoID' });
  db.Servico.hasMany(db.Appointment, { foreignKey: 'ServicoID' });
}

module.exports = db;