module.exports = (sequelize, DataTypes) => { // Garanta que está exportando uma FUNÇÃO
  const Perfil = sequelize.define("Perfil", {
    // ... seus atributos ...
    PerfilID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: 'IDPerfil'
    },
    NomePerfil: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      field: 'NomePerfil'
    },
    Descricao: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'Descricao'
    }
  }, {
    tableName: 'Perfis',
    timestamps: false
  });

  // Perfil.associate = function(models) {
  //   Perfil.hasMany(models.User, {
  //     foreignKey: 'PerfilID'
  //   });
  // };

  return Perfil; // Retorna o modelo definido
};