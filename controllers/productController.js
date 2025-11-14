// backend/controllers/productController.js
const { Product, MovimentacaoEstoque, sequelize } = require('../models'); // sequelize para transações

// Listar todos os produtos ativos
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.findAll({ where: { Ativo: true }, order: [['NomeProduto', 'ASC']] });
    res.status(200).json(products);
  } catch (error) {
    console.error("Erro ao buscar produtos:", error);
    res.status(500).json({ message: "Erro ao buscar produtos.", details: error.message });
  }
};

// Criar um novo produto E registrar sua entrada inicial em estoque
exports.createProduct = async (req, res) => {
  const { name, quantity, price, description, unidadeMedida } = req.body;
  const usuarioId = req.user.UsuarioID; // ID do gerente logado

  if (!name || quantity === undefined || price === undefined) {
    return res.status(400).json({ message: "Nome, quantidade e preço são obrigatórios." });
  }
  if (parseInt(quantity, 10) < 0) {
      return res.status(400).json({ message: "A quantidade inicial não pode ser negativa." });
  }

  const t = await sequelize.transaction(); // Inicia uma transação

  try {
    const newProduct = await Product.create({
  NomeProduto: name,
  QuantidadeEstoque: parseInt(quantity, 10),
  PrecoVenda: parseFloat(price),
  DescricaoProduto: description,
  Ativo: true
  // Não definimos DataCadastro e DataUltimaAtualizacao aqui,
  // para que o DEFAULT GETDATE() do SQL Server seja usado.
}, { transaction: t });


    // Registra a movimentação de entrada inicial
    if (parseInt(quantity, 10) > 0) {
    await MovimentacaoEstoque.create({
      ProdutoID: newProduct.ProdutoID,
      TipoMovimentacao: 'Entrada',
      Quantidade: parseInt(quantity, 10),
      UsuarioID: usuarioId,
      Observacao: 'Cadastro inicial do produto'
      // Não definimos DataMovimentacao aqui, para que o DEFAULT GETDATE() do SQL Server seja usado.
    }, { transaction: t });
}

    await t.commit();
    res.status(201).json(newProduct);
  } catch (error) {
    // Verifica se a transação foi iniciada e ainda não foi finalizada (nem commit nem rollback)
    if (t && t.connection && !t.finished) { // t.connection garante que a transação foi "pega" pelo dialeto
      try {
        console.log("Tentando reverter a transação...");
        await t.rollback();
        console.log("Transação revertida com sucesso.");
      } catch (rollbackError) {
        console.error("Erro crítico ao tentar reverter a transação:", rollbackError);
        // Neste ponto, a conexão pode estar realmente ruim.
        // O erro original (o 'error' do catch principal) é mais importante de reportar.
      }
    } else {
        console.log("Transação não iniciada, já finalizada, ou conexão perdida, não será feito rollback explícito.");
    }

    console.error("Erro original ao criar produto:", error); // Este é o erro que te levou ao catch
    console.error("Stack do erro original:", error.stack);

    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: "Já existe um produto com este nome." });
    }
    // Envia o erro original que causou o bloco catch
    if (!res.headersSent) { // Garante que não estamos tentando enviar resposta duas vezes
        res.status(500).json({ message: "Erro ao criar produto.", details: error.message });
    }
  }
};

// Registrar entrada em estoque de um produto existente
exports.stockEntry = async (req, res) => {
  const { productId } = req.params;
  const { quantity, observation } = req.body; // 'observation' vem do formulário de entrada
  const usuarioId = req.user.UsuarioID;

  if (!quantity || parseInt(quantity, 10) <= 0) {
    return res.status(400).json({ message: "A quantidade para entrada deve ser um número positivo." });
  }

  const t = await sequelize.transaction();
  try {
    const product = await Product.findByPk(productId, { transaction: t });
    if (!product) {
      throw { status: 404, message: "Produto não encontrado para dar entrada." };
    }
    if (!product.Ativo) {
        throw { status: 400, message: "Não é possível adicionar estoque a um produto inativo." };
    }

    product.QuantidadeEstoque += parseInt(quantity, 10);
    // product.DataUltimaAtualizacao = new Date(); // O hook beforeUpdate deve cuidar disso
    await product.save({ transaction: t });

    await MovimentacaoEstoque.create({
      ProdutoID: productId,
      TipoMovimentacao: 'Entrada', // Tipo específico para esta operação
      Quantidade: parseInt(quantity, 10), // Quantidade positiva
      UsuarioID: usuarioId,
      Observacao: observation || 'Entrada manual em estoque'
      // DataMovimentacao será preenchida pelo DEFAULT GETDATE() do banco
    }, { transaction: t });

    await t.commit();
    res.status(200).json(product);
  } catch (error) {
    if (t && t.connection && !t.finished) {
      try {
        console.log("stockEntry: Tentando reverter a transação...");
        await t.rollback();
        console.log("stockEntry: Transação revertida.");
      } catch (rollbackError) {
        console.error("stockEntry: Erro crítico ao tentar reverter a transação:", rollbackError);
      }
    }
    console.error(">>>> ERRO ORIGINAL em stockEntry:", error);
    console.error(">>>> STACK DO ERRO ORIGINAL em stockEntry:", error.stack);
    if (!res.headersSent) {
      const statusCode = error.status || 500;
      res.status(statusCode).json({ message: error.message || "Erro ao registrar entrada em estoque.", details: error.original?.message || error.message });
    }
  }
};

// Atualizar quantidade (saída ou ajuste) e registrar movimentação
exports.updateStockQuantity = async (req, res) => {
  const { productId } = req.params;
  const { delta, observation } = req.body; // delta pode ser positivo ou negativo
  const usuarioId = req.user.UsuarioID;

  if (delta === undefined || parseInt(delta, 10) === 0) {
    return res.status(400).json({ message: "A variação (delta) da quantidade deve ser informada e diferente de zero." });
  }

  const t = await sequelize.transaction();
  try {
    const product = await Product.findByPk(productId, { transaction: t });
    if (!product) {
      await t.rollback();
      return res.status(404).json({ message: "Produto não encontrado." });
    }
     if (!product.Ativo) {
        await t.rollback();
        return res.status(400).json({ message: "Não é possível ajustar estoque de um produto inativo." });
    }

    const newQuantity = product.QuantidadeEstoque + parseInt(delta, 10);
    if (newQuantity < 0) {
      await t.rollback();
      return res.status(400).json({ message: "A quantidade em estoque não pode ficar negativa." });
    }

    product.QuantidadeEstoque = newQuantity;
    await product.save({ transaction: t });

    let tipoMovimentacao;
    if (parseInt(delta, 10) > 0) {
      tipoMovimentacao = 'AjustePositivo';
    } else {
      tipoMovimentacao = observation && observation.toLowerCase().includes('venda') ? 'Venda' : 'SaidaPorUso'; // Ou 'AjusteNegativo'
      if (observation && observation.toLowerCase().includes('ajuste')) {
          tipoMovimentacao = 'AjusteNegativo';
      }
    }

    await MovimentacaoEstoque.create({
      ProdutoID: productId,
      TipoMovimentacao: tipoMovimentacao,
      Quantidade: parseInt(delta, 10), // Mantém o sinal do delta
      UsuarioID: usuarioId,
      Observacao: observation || (delta > 0 ? 'Ajuste de entrada' : 'Ajuste de saída/uso')
    }, { transaction: t });

    await t.commit();
    res.status(200).json(product);
  } catch (error) {
    await t.rollback();
    console.error("Erro ao atualizar quantidade do produto:", error);
    res.status(500).json({ message: "Erro ao atualizar quantidade.", details: error.message });
  }
};


// "Excluir" um produto (na verdade, marca como inativo)
exports.deleteProduct = async (req, res) => {
  const { productId } = req.params;
  const usuarioId = req.user.UsuarioID;
  const t = await sequelize.transaction();
  try {
    const product = await Product.findByPk(productId, { transaction: t });
    if (!product) {
      await t.rollback();
      return res.status(404).json({ message: "Produto não encontrado." });
    }

    // Em vez de deletar, marcamos como inativo se a quantidade for zero
    // Se quiser permitir "excluir" (marcar inativo) mesmo com estoque, ajuste a lógica
    if (product.QuantidadeEstoque > 0) {
        // Opcional: Registrar uma saída do estoque restante antes de inativar
        // await MovimentacaoEstoque.create({
        //   ProdutoID: productId,
        //   TipoMovimentacao: 'AjusteNegativo',
        //   Quantidade: -product.QuantidadeEstoque,
        //   UsuarioID: usuarioId,
        //   Observacao: `Zerando estoque para exclusão do produto ${product.NomeProduto}`
        // }, { transaction: t });
        // product.QuantidadeEstoque = 0; // Zera o estoque
        // await product.save({ transaction: t });

        // Ou impedir a exclusão se houver estoque:
        await t.rollback();
        return res.status(400).json({ message: "Não é possível excluir um produto com estoque. Ajuste o estoque para zero primeiro."})
    }
    
    product.Ativo = false; // Marca como inativo
    product.DataUltimaAtualizacao = new Date();
    await product.save({ transaction: t });

    // Opcional: Registrar uma movimentação de "ExclusãoProduto"
    // await MovimentacaoEstoque.create({
    //   ProdutoID: productId,
    //   TipoMovimentacao: 'ExclusaoProduto',
    //   Quantidade: 0, // Ou a quantidade que foi zerada
    //   UsuarioID: usuarioId,
    //   Observacao: `Produto ${product.NomeProduto} marcado como inativo.`
    // }, { transaction: t });


    await t.commit();
    res.status(200).json({ message: `Produto "${product.NomeProduto}" marcado como inativo.` });
  } catch (error) {
    await t.rollback();
    console.error("Erro ao excluir produto:", error);
    res.status(500).json({ message: "Erro ao excluir produto.", details: error.message });
  }
};