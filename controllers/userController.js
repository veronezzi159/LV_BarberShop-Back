// backend/controllers/userController.js
const db = require('../models');
const { User, Perfil } = db; // Seus modelos Sequelize

// Função para buscar usuários por nome do perfil
exports.getUsersByRole = async (req, res) => {
  const { roleName } = req.params; // ex: 'cliente'
  try {
    const perfil = await Perfil.findOne({ where: { NomePerfil: roleName } });

    if (!perfil) {
      return res.status(404).json({ message: `Perfil '${roleName}' não encontrado.` });
    }

    const users = await User.findAll({
      where: {
        PerfilID: perfil.PerfilID,
        Ativo: true // Geralmente queremos apenas clientes ativos
      },
      attributes: ['UsuarioID', 'name', 'email'] // Ajuste para as propriedades do seu modelo User (ex: 'Nome' em vez de 'name')
    });
    res.status(200).json(users);
  } catch (error) {
    console.error(`Erro ao buscar usuários por perfil (${roleName}):`, error);
    res.status(500).json({ message: "Erro ao buscar usuários.", details: error.message });
  }
};

// Função para o gerente listar todos os usuários (exemplo)
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            include: [{ model: Perfil, as: 'Perfil', attributes: ['NomePerfil']}],
            attributes: ['UsuarioID', 'name', 'email', 'Ativo'] // Ajuste as props
        });
        res.status(200).json(users);
    } catch (error) {
        console.error("Erro ao buscar todos os usuários:", error);
        res.status(500).json({ message: "Erro ao buscar usuários.", details: error.message });
    }
};

exports.getActiveBarbers = async (req, res) => {
  try {
    const perfilBarbeiro = await Perfil.findOne({ where: { NomePerfil: 'barbeiro' } });
    if (!perfilBarbeiro) {
      return res.status(404).json({ message: "Perfil 'barbeiro' não configurado no sistema." });
    }

    const barbers = await User.findAll({
      where: {
        PerfilID: perfilBarbeiro.PerfilID,
        Ativo: true
      },
      // Selecione apenas os campos necessários para o frontend
      attributes: ['name'] // Ajuste para as props do seu modelo User ('Nome')
    });
    res.status(200).json(barbers);
  } catch (error) {
    console.error("Erro ao buscar barbeiros ativos:", error);
    res.status(500).json({ message: "Erro ao buscar barbeiros." });
  }
};