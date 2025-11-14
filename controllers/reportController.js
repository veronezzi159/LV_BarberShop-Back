// backend/controllers/reportController.js
const db = require('../models');
const { 
  Appointment,          
  User,                 
  Servico,              
  MovimentacaoEstoque,  
  Product,              
  sequelize 
} = db;
const { Op } = require('sequelize');
const { formatDateTimeForSQL } = require('../utils/dateFormatter'); // Ajuste o caminho se o seu arquivo de utilitários estiver em outro lugar

// Função auxiliar para formatar data para SQL (YYYY-MM-DD HH:MM:SS.mmm)
const formatDateTimeForSQLQuery = (dateInput, endOfDay = false) => {
  if (!dateInput) return null;
  const date = new Date(dateInput);

  // Força a interpretação da data como se fosse local, para evitar shifts de fuso
  // ao converter para string ISO e depois cortar.
  // Se a data do frontend já vem como YYYY-MM-DD, podemos construir a string diretamente.
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');

  if (endOfDay) {
    return `${year}-${month}-${day} 23:59:59.997`;
  }
  return `${year}-${month}-${day} 00:00:00.000`;
};

exports.getStockMovementsReport = async (req, res) => {
  const { startDate, endDate, productId } = req.query;

  if (!startDate || !endDate) {
    return res.status(400).json({ message: "Datas de início e fim são obrigatórias." });
  }

  const formattedStartDate = formatDateTimeForSQLQuery(startDate);
  const formattedEndDate = formatDateTimeForSQLQuery(endDate, true);

  if (!formattedStartDate || !formattedEndDate) {
    return res.status(400).json({ message: "Formato de data inválido fornecido." });
  }

  try {
    const whereCondition = {
      DataMovimentacao: {
        [Op.between]: [
          sequelize.literal(`'${formattedStartDate}'`), // Envolve com aspas simples para SQL
          sequelize.literal(`'${formattedEndDate}'`)
        ]
      }
    };

    if (productId) {
      const parsedProductId = parseInt(productId, 10);
      if (!isNaN(parsedProductId)) {
        whereCondition.ProdutoID = parsedProductId;
      } else {
        // Lidar com productId inválido, talvez ignorar ou retornar erro
        console.warn("ProductId inválido recebido para relatório:", productId);
      }
    }

    console.log("Condição WHERE para relatório:", whereCondition); // Log para ver o que está sendo enviado

    const movements = await MovimentacaoEstoque.findAll({
      where: whereCondition,
      include: [{
        model: Product,
        as: 'Produto',
        attributes: ['NomeProduto']
      }],
      order: [['DataMovimentacao', 'DESC']]
    });

    res.status(200).json(movements);
  } catch (error) {
    console.error("Erro ao gerar relatório de movimentações:", error);
    // O erro já inclui a SQL e parâmetros se for um SequelizeDatabaseError
    if (error.sql) {
        console.error("SQL Executado:", error.sql);
        console.error("Parâmetros da Query:", error.parameters);
    }
    res.status(500).json({ message: "Erro ao gerar relatório.", details: error.message });
  }
};

// Você pode adicionar outros relatórios aqui (ex: relatório de agendamentos)
exports.getAppointmentsReport = async (req, res) => {
    // Parâmetros recebidos da URL (ex: /api/reports/appointments?startDate=...&endDate=...&barberId=2&status=Concluido)
    const { startDate, endDate, barberId, status } = req.query;

    if (!startDate || !endDate) {
        return res.status(400).json({ message: "Datas de início e fim são obrigatórias." });
    }

    // Formata as datas para um formato seguro para o SQL Server
    const formattedStartDate = formatDateTimeForSQL(startDate);
    let tempEndDate = new Date(endDate);
    tempEndDate.setHours(23, 59, 59, 997); // Garante que pegamos o dia inteiro
    const formattedEndDate = formatDateTimeForSQL(tempEndDate);

    if (!formattedStartDate || !formattedEndDate) {
        return res.status(400).json({ message: "Formato de data inválido fornecido." });
    }

    try {
        // ==========================================================
        // PARTE 1: LÓGICA PARA CRIAR A CLÁUSULA WHERE DINAMICAMENTE
        // ==========================================================
        const whereClause = {
            // Filtro de data é obrigatório
            DataHoraAgendamento: {
                [Op.between]: [
                    // Usamos sequelize.literal para evitar que o driver adicione fuso horário
                    sequelize.literal(`'${formattedStartDate}'`),
                    sequelize.literal(`'${formattedEndDate}'`)
                ]
            }
        };

        // Adiciona filtro por barbeiro, se ele for fornecido na requisição
        if (barberId) {
            const parsedBarberId = parseInt(barberId, 10);
            if (!isNaN(parsedBarberId)) {
                // Adiciona a condição ao whereClause.
                // A propriedade 'BarbeiroID' deve corresponder à propriedade no modelo Appointment.js
                whereClause.BarbeiroID = parsedBarberId;
            }
        }

        // Adiciona filtro por status, se ele for fornecido na requisição
        if (status) {
            // A propriedade 'status' deve corresponder à propriedade no modelo Appointment.js
            whereClause.status = status;
        }
        // ==========================================================
        // FIM DA LÓGICA DA CLÁUSULA WHERE
        // ==========================================================


        console.log("Condição WHERE final para relatório de agendamentos:", whereClause);

        const appointments = await Appointment.findAll({
            where: whereClause,
            include: [
                { model: User, as: 'cliente', attributes: ['UsuarioID', 'name'] },
                { model: User, as: 'barbeiro', attributes: ['UsuarioID', 'name'] },
                { model: Servico, as: 'servicoRealizado', attributes: ['NomeServico', 'DuracaoEstimada', 'Preco'] }
            ],
            order: [['DataHoraAgendamento', 'ASC']]
        });
        
        res.status(200).json(appointments);

    } catch (error) {
        // ==========================================================
        // PARTE 2: TRATAMENTO DE ERRO
        // ==========================================================
        console.error("Erro ao gerar relatório de agendamentos:", error);

        // Se for um erro do Sequelize, ele pode conter a query SQL que falhou,
        // o que é muito útil para depuração.
        if (error.sql) {
            console.error("SQL Executado (Agendamentos):", error.sql);
            console.error("Parâmetros da Query (Agendamentos):", error.parameters);
        }

        // Responde ao cliente com um erro genérico para não expor detalhes internos
        res.status(500).json({
            message: "Erro ao gerar relatório de agendamentos.",
            details: error.message // 'details' é útil para você em desenvolvimento
        });
        // ==========================================================
        // FIM DO TRATAMENTO DE ERRO
        // ==========================================================
    }
};