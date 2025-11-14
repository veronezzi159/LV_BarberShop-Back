// backend/controllers/serviceController.js
const db = require('../models');
const { Servico } = db; // Seu modelo Servico

exports.getAllActiveServices = async (req, res) => {
  try {
    const servicesFromDB = await Servico.findAll({ // Renomeei para evitar conflito de nome com a variável 'services' do map
      where: { Ativo: true },
      order: [['NomeServico', 'ASC']]
    });

    // Mapeia para o formato que o ClientDashboard espera (id, name, price)
    const formattedServices = servicesFromDB.map(service => ({
      id: service.ServicoID,
      name: service.NomeServico,
      price: parseFloat(service.Preco).toFixed(2), // Garante formatação
      // Adicione outras propriedades se o ClientDashboard precisar delas
      duracaoEstimada: service.DuracaoEstimada,
      descricao: service.Descricao
    }));

    res.status(200).json(formattedServices);
  } catch (error) {
    console.error("Erro ao buscar serviços:", error);
    res.status(500).json({ message: "Erro ao buscar serviços.", details: error.message });
  }
};