const db = require('../db');
const AppError = require('../utils/AppError');

async function listar() {
    const [livros] = await db.execute('SELECT * FROM livros');
    return livros;
}

async function buscarPorId(id) {
    const [livros] = await db.execute('SELECT * FROM livros WHERE id = ?', [id]);

    if (livros.length === 0) {
        throw new AppError(404, 'Livro nao encontrado.');
    }

    return livros[0];
}

async function criar({ titulo, autor, ano_publicacao, quantidade_disponivel }) {
    const query = 'INSERT INTO livros (titulo, autor, ano_publicacao, quantidade_disponivel) VALUES (?, ?, ?, ?)';
    await db.execute(query, [titulo, autor, ano_publicacao || null, quantidade_disponivel]);

    return { mensagem: 'Livro adicionado com sucesso!' };
}

async function atualizar(id, { titulo, autor, ano_publicacao, quantidade_disponivel }) {
    const query = 'UPDATE livros SET titulo = ?, autor = ?, ano_publicacao = ?, quantidade_disponivel = ? WHERE id = ?';
    await db.execute(query, [titulo, autor, ano_publicacao || null, quantidade_disponivel, id]);

    return { mensagem: 'Livro atualizado com sucesso!' };
}

async function remover(id) {
    try {
        await db.execute('DELETE FROM livros WHERE id = ?', [id]);
    } catch (error) {
        throw new AppError(500, 'Nao e possivel remover. Verifique se o livro possui emprestimos ativos.');
    }

    return { mensagem: 'Livro removido com sucesso!' };
}

module.exports = {
    listar,
    buscarPorId,
    criar,
    atualizar,
    remover,
};
