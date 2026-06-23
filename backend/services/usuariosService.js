const db = require('../db');
const AppError = require('../utils/AppError');
const { hashPassword, comparePassword, isHashedPassword } = require('../utils/password');

async function registrar({ nome, email, senha, perfil }) {
    const senhaHash = await hashPassword(senha);
    const query = 'INSERT INTO usuarios (nome, email, senha, perfil) VALUES (?, ?, ?, ?)';
    try {
        const [result] = await db.execute(query, [nome, email, senhaHash, perfil]);

        return {
            mensagem: 'Usuario registrado com sucesso!',
            usuario: {
                id: result.insertId,
                nome,
                perfil,
            },
        };
    } catch (error) {
        throw new AppError(500, 'Erro ao registrar usuario. Email pode ja existir.');
    }
}

async function login({ email, senha }) {
    const [usuarios] = await db.execute(
        'SELECT id, nome, senha, perfil FROM usuarios WHERE email = ?',
        [email],
    );

    if (usuarios.length === 0 || !(await comparePassword(senha, usuarios[0].senha))) {
        throw new AppError(401, 'E-mail ou senha invalidos.');
    }

    const usuarioLogado = usuarios[0];

    if (!isHashedPassword(usuarioLogado.senha)) {
        await db.execute('UPDATE usuarios SET senha = ? WHERE id = ?', [
            await hashPassword(senha),
            usuarioLogado.id,
        ]);
    }

    return {
        mensagem: 'Login realizado com sucesso!',
        usuario: {
            id: usuarioLogado.id,
            nome: usuarioLogado.nome,
            perfil: usuarioLogado.perfil,
        },
    };
}

module.exports = {
    registrar,
    login,
};
