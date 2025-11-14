// backend/models/Servico.js
module.exports = (sequelize, DataTypes) => {
  const Servico = sequelize.define("Servico", {
    ServicoID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: 'ServicoID'
    },
    NomeServico: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: 'NomeServico'
    },
    Descricao: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'Descricao'
    },
    DuracaoEstimada: { // Em minutos
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'DuracaoEstimada'
    },
    Preco: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'Preco'
    },
    Ativo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false,
      field: 'Ativo'
    }
  }, {
    tableName: 'Servicos',
    timestamps: false
  });

  return Servico;
};