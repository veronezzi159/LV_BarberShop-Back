// backend/controllers/appointmentController.js
const db = require('../models');
const { Appointment, User, Perfil, Servico, sequelize } = db; // sequelize para transações, se necessário
const { Op } = db.Sequelize;
const { formatDateTimeForSQL } = require('../utils/dateFormatter')

// CLIENTE: Cria um agendamento (você já deve ter uma versão desta)
exports.createAppointment = async (req, res) => {
  const { BarbeiroID, ServicoID, DataHoraAgendamento, ObservacoesCliente } = req.body;
  const clienteId = req.user.UsuarioID;
  console.log(">>>> RAW DataHoraAgendamento do req.body (Cliente):", DataHoraAgendamento);

  try {
     if (!BarbeiroID || !ServicoID || !DataHoraAgendamento) {
       return res.status(400).json({ message: "Barbeiro, serviço e data/hora são obrigatórios." });
     }

     const dataHoraFormatadaParaSQL = formatDateTimeForSQL(DataHoraAgendamento);
     if (!dataHoraFormatadaParaSQL) {
        console.error("Falha ao formatar DataHoraAgendamento (Cliente):", DataHoraAgendamento);
        return res.status(400).json({ message: "Formato de Data/Hora do agendamento inválido." });
     }
     console.log("DataHoraAgendamento formatada para SQL (Cliente, para INSERT):", dataHoraFormatadaParaSQL);

     const novoAgendamento = await Appointment.create({
         ClienteID: clienteId,
         BarbeiroID: parseInt(BarbeiroID, 10),
         ServicoID: parseInt(ServicoID, 10),
         DataHoraAgendamento: sequelize.literal(`'${dataHoraFormatadaParaSQL}'`), // << USA A STRING FORMATADA
         ObservacoesCliente,
         StatusAgendamento: 'Pendente'
     });
     res.status(201).json(novoAgendamento);
  } catch (error) {
     console.error("Erro ao criar agendamento pelo cliente:", error);
     if (error.sql) {
         console.error("SQL Executado (Cliente):", error.sql);
         console.error("Parâmetros da Query (Cliente):", error.parameters);
     }
     res.status(500).json({ message: "Erro ao criar agendamento.", details: error.message });
  }
};

// BARBEIRO: Cria um agendamento manual para um cliente
exports.createAppointmentByBarber = async (req, res) => {
  const { ClienteID, ServicoID, DataHoraAgendamento, ObservacoesCliente, ObservacoesBarbeiro } = req.body;
  const barbeiroId = req.user.UsuarioID;

  console.log(">>>> RAW DataHoraAgendamento do req.body:", DataHoraAgendamento);

  try {
    if (!ClienteID || !ServicoID || !DataHoraAgendamento) {
      return res.status(400).json({ message: "Cliente, serviço e data/hora são obrigatórios." });
    }

    const servicoInfo = await Servico.findByPk(ServicoID);
    if (!servicoInfo) {
        return res.status(404).json({ message: "Serviço não encontrado." });
    }

    // Usa a função para formatar a data para uma string SQL-friendly
    const dataHoraFormatadaParaSQL = formatDateTimeForSQL(DataHoraAgendamento);

    if (!dataHoraFormatadaParaSQL) {
        console.error("Falha ao formatar DataHoraAgendamento com formatDateTimeForSQL:", DataHoraAgendamento);
        return res.status(400).json({ message: "Formato de Data/Hora do agendamento inválido." });
    }

    console.log("DataHoraAgendamento formatada para SQL (para INSERT):", dataHoraFormatadaParaSQL);

    const novoAgendamento = await Appointment.create({
      ClienteID: parseInt(ClienteID, 10),
      BarbeiroID: barbeiroId,
      ServicoID: parseInt(ServicoID, 10),
      DataHoraAgendamento: sequelize.literal(`'${dataHoraFormatadaParaSQL}'`), // << USA A STRING FORMATADA PELA SUA FUNÇÃO
      StatusAgendamento: 'Aprovado', // Se o barbeiro cria, geralmente já é aprovado
      ObservacoesCliente,
      ObservacoesBarbeiro,
      PrecoFinal: servicoInfo.Preco,
      DuracaoReal: servicoInfo.DuracaoEstimada
      // DataCriacao será DEFAULT GETDATE()
    });

    res.status(201).json(novoAgendamento);
  } catch (error) {
    console.error("Erro ao criar agendamento pelo barbeiro:", error);
    if (error.sql) {
        console.error("SQL Executado:", error.sql);
        console.error("Parâmetros da Query:", error.parameters);
    }
    res.status(500).json({ message: "Erro ao criar agendamento.", details: error.message });
  }
};



// BARBEIRO: Buscar seus próprios agendamentos (já discutida)
exports.getMyAppointmentsAsBarber = async (req, res) => {
  try {
    const barbeiroId = req.user.UsuarioID;
    const agendamentos = await Appointment.findAll({
      where: {
        BarbeiroID: barbeiroId,
        // StatusAgendamento: { [Op.notIn]: ['Concluido', 'CanceladoCliente', 'CanceladoBarbearia', 'NaoCompareceu'] } // Ex: Somente ativos/pendentes
      },
      include: [
        { model: User, as: 'cliente', attributes: ['UsuarioID', 'name', 'email'] }, // Use 'name' ou 'Nome' conforme seu modelo User
        { model: Servico, as: 'servicoRealizado', attributes: ['NomeServico', 'DuracaoEstimada', 'Preco'] }
      ],
      order: [['DataHoraAgendamento', 'ASC']]
    });
    res.status(200).json(agendamentos);
  } catch (error) {
    console.error("Erro ao buscar agendamentos do barbeiro:", error);
    res.status(500).json({ message: "Erro ao buscar seus agendamentos.", details: error.message });
  }
};

// BARBEIRO ou GERENTE: Atualizar status de um agendamento (já discutida)
exports.updateAppointmentStatus = async (req, res) => {
  const { id } = req.params;
  const { status: novoStatus } = req.body; // Renomeando para 'novoStatus' para clareza
  const usuarioLogado = req.user;

  console.log(`--- Iniciando updateAppointmentStatus ---`);
  console.log(`Backend: Recebido pedido para atualizar AgendamentoID: ${id} para Status: ${novoStatus}`);
  console.log(`Backend: Usuário que está fazendo a requisição: ID ${usuarioLogado.UsuarioID}, Perfil: ${usuarioLogado.Perfil.NomePerfil}`);

  const validStatuses = ['Pendente', 'Aprovado', 'NaoAprovado', 'Concluido', 'CanceladoCliente', 'CanceladoBarbearia', 'NaoCompareceu'];
  if (!novoStatus || !validStatuses.includes(novoStatus)) {
    console.log("Backend: Status inválido fornecido:", novoStatus);
    return res.status(400).json({ message: "Status inválido fornecido." });
  }

  try {
    console.log(`Backend: Buscando agendamento com ID: ${id}`);
    // A query do findByPk vai trazer o status como 'status' (minúsculo) devido ao alias
    // ou se a propriedade no modelo for 'status'.
    // Para consistência, vamos assumir que o modelo Appointment.js define a propriedade como 'StatusAgendamento'
    // e o field é 'StatusAgendamento'. O alias na query de busca GET é um problema separado.
    // O ideal é que o findByPk e o save() operem sobre o nome da propriedade do modelo.

    const agendamento = await Appointment.findByPk(id); // Não deve usar alias aqui, ele pega as props do modelo

    if (!agendamento) {
      console.log("Backend: Agendamento não encontrado com ID:", id);
      return res.status(404).json({ message: "Agendamento não encontrado." });
    }
    // ACESSE A PROPRIEDADE DO MODELO (ex: StatusAgendamento)
    console.log(`Backend: Agendamento ${id} encontrado. Status ATUAL no banco: ${agendamento.status}`);

    if (usuarioLogado.Perfil.NomePerfil !== 'cliente' && agendamento.BarbeiroID !== usuarioLogado.UsuarioID) {
      console.log(`Backend: Usuário ${usuarioLogado.UsuarioID} (${usuarioLogado.Perfil.NomePerfil}) NÃO AUTORIZADO para alterar agendamento ${id} do barbeiro ${agendamento.BarbeiroID}`);
      return res.status(403).json({ message: "Você não tem permissão para alterar este agendamento." });
    }
    console.log(`Backend: Usuário ${usuarioLogado.UsuarioID} autorizado. Alterando status para: ${novoStatus}`);

    // ATUALIZE A PROPRIEDADE CORRETA DO MODELO
    agendamento.status = novoStatus; // Assumindo que a propriedade no modelo é 'StatusAgendamento'

    console.log(`Backend: Objeto agendamento antes do save():`, agendamento.toJSON());
    console.log(`Backend: Campos alterados detectados pelo Sequelize:`, agendamento.changed());

    await agendamento.save();

    console.log(`Backend: Status do Agendamento ${id} atualizado para ${novoStatus} com SUCESSO no banco.`);
    res.status(200).json(agendamento);

  } catch (error) {
    console.error("Backend: ERRO AO ATUALIZAR STATUS do agendamento:", error);
    console.error("Backend Stack:", error.stack);
    if (error.errors) {
        error.errors.forEach(errItem => console.error("Erro de validação Sequelize:", errItem.message));
    }
    res.status(500).json({ message: "Erro interno ao atualizar status do agendamento.", details: error.message });
  }
};

// GERENTE: Buscar todos os agendamentos (já discutida)
exports.getAllAppointments = async (req, res) => {
  // ... (lógica existente) ...
  try {
     const agendamentos = await Appointment.findAll({
       include: [
         { model: User, as: 'cliente', attributes: ['UsuarioID', 'name', 'email'] },
         { model: User, as: 'barbeiro', attributes: ['UsuarioID', 'name', 'email'] },
         { model: Servico, as: 'servicoRealizado', attributes: ['NomeServico', 'DuracaoEstimada', 'Preco'] }
       ],
       order: [['DataHoraAgendamento', 'DESC']]
     });
     res.status(200).json(agendamentos);
   } catch (error) {
     console.error("Erro ao buscar todos os agendamentos:", error);
     res.status(500).json({ message: "Erro ao buscar todos os agendamentos.", details: error.message });
   }
};

exports.getClientAppointments = async (req, res) => {
  try {
    const clienteId = req.user.UsuarioID; // ID do cliente logado

    const agendamentos = await Appointment.findAll({
      where: {
        ClienteID: clienteId
      },
      include: [
        // Inclua o barbeiro e o serviço para mostrar detalhes ao cliente
        {
          model: User,
          as: 'barbeiro', // Alias da associação Appointment.belongsTo(User, { as: 'barbeiro'})
          attributes: ['UsuarioID', 'name'] // ou 'Nome'
        },
        {
          model: Servico,
          as: 'servicoRealizado', // Alias da associação Appointment.belongsTo(Servico)
          attributes: ['NomeServico', 'DuracaoEstimada', 'Preco']
        }
      ],
      order: [['DataHoraAgendamento', 'DESC']] // Mais recentes primeiro, ou ASC para futuros
    });
    res.status(200).json(agendamentos);
  } catch (error) {
    console.error("Erro ao buscar agendamentos do cliente:", error);
    res.status(500).json({ message: "Erro ao buscar agendamentos.", details: error.message });
  }
};