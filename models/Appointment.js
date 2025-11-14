// backend/models/Appointment.js
// const { DataTypes } = require("sequelize"); // Não precisa mais aqui
// const sequelize = require("../config/db"); // Não precisa mais aqui
// const User = require("./User"); // As associações serão feitas no models/index.js ou pelo método .associate

module.exports = (sequelize, DataTypes) => { // Exporta uma função
  const Appointment = sequelize.define("Appointment", {
    AgendamentoID: { // Adicionando a PK
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: 'AgendamentoID'
    },
    // Os campos ClienteID, BarbeiroID, ServicoID serão chaves estrangeiras
    // definidas através das associações. Você ainda precisa das colunas aqui.
    ClienteID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'ClienteID'
    },
    BarbeiroID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'BarbeiroID'
    },
    ServicoID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'ServicoID'
    },
    // 'service' e 'date' do seu modelo original parecem ser 'NomeServico' e 'DataHoraAgendamento'
    // Vou usar os nomes da tabela SQL para clareza no mapeamento.
    // Se 'service' no seu modelo era para o nome do serviço, isso viria do JOIN com a tabela Servicos.
    DataHoraAgendamento: { // Substituindo 'date'
      type: DataTypes.DATE,
      allowNull: false,
      field: 'DataHoraAgendamento'
    },
    status: { // No seu JS: appointment.status
      type: DataTypes.ENUM("Pendente", "Aprovado", "NaoAprovado", "Concluido", "Cancelado", "NaoCompareceu"), // Valores do CHECK constraint
      defaultValue: "Pendente",
      allowNull: false,
      field: 'StatusAgendamento' // Mapeia para a coluna do banco
    },
    ObservacoesCliente: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'ObservacoesCliente'
    },
    ObservacoesBarbeiro: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'ObservacoesBarbeiro'
    },
    DataCriacao: {
        type: DataTypes.DATE,
        field: 'DataCriacao'
    }
  }, {
    tableName: 'Agendamentos', // Nome exato da tabela no SQL Server
    timestamps: false // Se não tiver createdAt e updatedAt (você tem DataCriacao)
  });

  // As associações que você tinha aqui (User.hasMany, Appointment.belongsTo)
  // DEVEM ser movidas para o models/index.js ou para dentro de um método
  // Appointment.associate = function(models) { ... }

  // Exemplo de como seria no método associate (se você usar essa abordagem):
  // Appointment.associate = function(models) {
  //   Appointment.belongsTo(models.User, { as: "client", foreignKey: "ClienteID" });
  //   Appointment.belongsTo(models.User, { as: "barber", foreignKey: "BarbeiroID" });
  //   // Você também precisaria de uma associação com a tabela Servicos
  //   // Appointment.belongsTo(models.Servico, { foreignKey: "ServicoID" });
  // };

  return Appointment;
};