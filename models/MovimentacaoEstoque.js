// backend/models/MovimentacaoEstoque.js
module.exports = (sequelize, DataTypes) => {
  const MovimentacaoEstoque = sequelize.define("MovimentacaoEstoque", { // Modelo será 'MovimentacaoEstoque'
    MovimentacaoID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: 'MovimentacaoID'
    },
    ProdutoID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'ProdutoID'
    },
    TipoMovimentacao: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'TipoMovimentacao'
      // Validação pode ser adicionada aqui também, mas o CHECK no DB já ajuda
    },
    Quantidade: { // Positivo para entradas, Negativo para saídas
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'Quantidade'
    },
    UsuarioID: { // ID do gerente/usuário que fez a ação
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'UsuarioID'
    },
    DataMovimentacao: {
      type: DataTypes.DATE,
      //defaultValue: DataTypes.NOW,
      field: 'DataMovimentacao'
    },
    Observacao: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'Observacao'
    }
  }, {
    tableName: 'MovimentacoesEstoque',
    timestamps: false // Já temos DataMovimentacao
  });

  // MovimentacaoEstoque.associate = function(models) {
  //   MovimentacaoEstoque.belongsTo(models.Product, { // Product com P maiúsculo se esse for o nome do modelo
  //     foreignKey: 'ProdutoID',
  //     as: 'Produto'
  //   });
  //   MovimentacaoEstoque.belongsTo(models.User, { // User com U maiúsculo
  //     foreignKey: 'UsuarioID',
  //     as: 'UsuarioResponsavel'
  //   });
  // };

  return MovimentacaoEstoque;
};