// backend/controllers/authController.js
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../models');
const { User, Perfil } = db; // Seu modelo User e Perfil

// require('dotenv').config(); // Melhor no index.js principal

const generateToken = (usuarioId, perfilId, nomePerfil) => {
  return jwt.sign(
    { id: usuarioId, perfilId: perfilId, role: nomePerfil },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
};

exports.login = async (req, res) => {
  console.log('--- FUNÇÃO login NO CONTROLLER INICIADA ---');
  const { email, password } = req.body;

  console.log('Email recebido do req.body:', email);
  console.log('Senha recebida do req.body:', password ? '******' : '(ausente)');

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Por favor, forneça email e senha.' });
    }

    const userInstance = await User.findOne({
      where: { email: email }, // Assume que a propriedade do modelo User é 'email'
      include: [{
        model: Perfil,
        as: 'Perfil',
        attributes: ['NomePerfil', 'PerfilID'] // Adicione PerfilID se for usar
      }]
    });

    if (!userInstance) {
      console.log("Backend: Usuário NÃO encontrado com email:", email);
      return res.status(401).json({ error: 'Email ou senha inválidos (usuário não encontrado).' });
    }

    console.log("Backend: Usuário ENCONTRADO:", userInstance.toJSON());
    console.log("Backend: Senha do usuário (do banco):", userInstance.Senha ? '****** (presente)' : '(ausente ou nula)');
    console.log("Backend: Perfil do usuário (do include):", userInstance.Perfil ? userInstance.Perfil.toJSON() : 'Perfil não incluído ou nulo');

    // Comparação de senha
    // Se estiver usando senhas em TEXTO PLANO (NÃO RECOMENDADO):
    if(userInstance.PerfilID == 3 ){
      var isMatch = (password === userInstance.Senha);
    }else{
      var isMatch = await bcrypt.compare(password, userInstance.Senha);
    }

    // Se estiver usando senhas HASHEADAS (RECOMENDADO):
    // const bcrypt = require('bcryptjs'); // Importe no topo do arquivo
    // const isMatch = await bcrypt.compare(password, userInstance.Senha);

    if (!isMatch) {
      console.log("Backend: Comparação de senha falhou.");
      return res.status(401).json({ error: 'Email ou senha inválidos (senha incorreta).' });
    }

    if (!userInstance.Perfil || !userInstance.Perfil.NomePerfil) {
      console.log("Backend: Problema com o perfil do usuário:", userInstance.Perfil);
      return res.status(500).json({ error: 'Perfil do usuário não encontrado ou inválido.' });
    }

    // --- VVVV PARTE FALTANTE ADICIONADA AQUI VVVV ---
    console.log("Backend: Login bem-sucedido. Gerando token...");
    // Certifique-se que userInstance.UsuarioID e userInstance.PerfilID existem no objeto userInstance
    const token = generateToken(userInstance.UsuarioID, userInstance.PerfilID, userInstance.Perfil.NomePerfil);
    console.log("Backend: Token gerado:", token ? "SIM" : "NÃO");

    const responseData = {
      message: 'Login bem-sucedido!',
      token,
      user: {
        id: userInstance.UsuarioID,  // Propriedade do modelo User
        nome: userInstance.name,   // Propriedade do modelo User (ou Nome, dependendo da definição)
        email: userInstance.email, // Propriedade do modelo User
        role: userInstance.Perfil.NomePerfil
      }
    };
    console.log("Backend: Enviando resposta de login:", responseData);
    res.status(200).json(responseData);
    // --- ^^^^ FIM DA PARTE FALTANTE ^^^^ ---

  } catch (error) {
    console.error('Erro no login (authController):', error);
    if (error.original) {
      console.error('Erro original (do driver/banco):', error.original);
    }
    if (error.sql) {
      console.error('SQL Executada com Erro:', error.sql);
    }
    console.error('Stack do erro no login:', error.stack);
    res.status(500).json({ error: 'Erro interno do servidor ao tentar fazer login.', details: error.message });
  }
};


exports.register = async (req, res) => {
  const { name, email, password, role } = req.body; // 'name', 'email', 'password', 'role' vêm do formulário

  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Por favor, forneça nome, email e senha.' });
    }

    const existingUser = await User.findOne({ where: { email: email } }); // Usa a propriedade 'email'
    if (existingUser) {
      return res.status(400).json({ message: 'Este email já está cadastrado.' });
    }

    const perfilDesejado = role || 'cliente';
    const perfilDoUsuario = await Perfil.findOne({ where: { NomePerfil: perfilDesejado } });

    if (!perfilDoUsuario) {
      return res.status(400).json({ message: `Tipo de perfil '${perfilDesejado}' inválido.` });
    }

    const salt = await bcrypt.genSalt(10);
    const senhaHasheada = await bcrypt.hash(password, salt);

    const novoUsuario = await User.create({
      name: name,               // Atribui à propriedade 'name' do modelo User
      email: email,             // Atribui à propriedade 'email' do modelo User
      Senha: senhaHasheada,     // Atribui o HASH à propriedade 'Senha' do modelo User
      PerfilID: perfilDoUsuario.PerfilID, // Atribui à propriedade 'PerfilID' do modelo User
      // DataCadastro será tratada pelo defaultValue do modelo (ou default do banco se defaultValue for removido do modelo)
      // Ativo será true por padrão (defaultValue do modelo)
    });

    res.status(201).json({
      message: 'Usuário registrado com sucesso! Por favor, faça o login.',
      userId: novoUsuario.UsuarioID // Usa a propriedade 'UsuarioID' do modelo User
    });

  } catch (error) {
    console.error('Erro no registro:', error);
    console.error('Stack do erro no registro:', error.stack);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'Erro de constraint: Email já cadastrado ou outro campo único duplicado.' });
    }
    res.status(500).json({ message: 'Erro interno do servidor ao tentar registrar.', details: error.message });
  }
};