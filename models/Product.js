module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define("Product", { // Modelo será 'Product' no JS
    ProdutoID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: 'ProdutoID'
    },
    NomeProduto: { // No seu JS: product.NomeProduto (para corresponder à coluna)
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true, // Garante que o nome do produto seja único
      field: 'NomeProduto'
    },
    DescricaoProduto: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'DescricaoProduto'
    },
    QuantidadeEstoque: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'QuantidadeEstoque'
    },
    PrecoVenda: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      field: 'PrecoVenda'
    },
    UnidadeMedida: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'UnidadeMedida'
    },
    DataCadastro: {
      type: DataTypes.DATE,
      // defaultValue: DataTypes.NOW, // Removido ou comentado
      field: 'DataCadastro'
    },
    DataUltimaAtualizacao: {
      type: DataTypes.DATE,
      // defaultValue: DataTypes.NOW, // Removido ou comentado
      field: 'DataUltimaAtualizacao'
    },
    Ativo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'Ativo'
    }
  }, {
    tableName: 'Produtos',
    timestamps: false // Já temos DataCadastro e DataUltimaAtualizacao
  });

  // Hook para atualizar DataUltimaAtualizacao antes de salvar um produto atualizado
  Product.beforeUpdate(async (product) => {
    //product.DataUltimaAtualizacao = new Date();
    console.log("Hook beforeUpdate chamado, mas não alterando DataUltimaAtualizacao para teste.");
  });

  // Associação com MovimentacoesEstoque (se definida aqui)
  // Product.associate = function(models) {
  //   Product.hasMany(models.MovimentacaoEstoque, {
  //     foreignKey: 'ProdutoID',
  //     as: 'movimentacoes'
  //   });
  // };

  return Product;
};