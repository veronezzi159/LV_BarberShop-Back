// const bcrypt = require('bcryptjs'); // Descomente se for usar o hook

module.exports = (sequelize, DataTypes) => { // Garanta que está exportando uma FUNÇÃO
  const User = sequelize.define("User", {
    // ... seus atributos ...
    UsuarioID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: 'UsuarioID'
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'Nome'
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      field: 'Email'
    },
    Senha: { 
      type: DataTypes.STRING,
      allowNull: false, 
      field: 'Senha'
    },
    PerfilID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'PerfilID',
    },
    DataCadastro: {
      type: DataTypes.DATE,      
      field: 'DataCadastro'
    },
    Ativo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'Ativo'
    }
  }, {
    tableName: 'Usuarios',
    timestamps: false
  });

  return User; // Retorna o modelo definido
};