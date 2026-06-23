const db = require('../db');
const AppError = require('../utils/AppError');

async function marcarAtrasados() {
    await db.execute(`
        UPDATE emprestimos
        SET status = 'atrasado'
        WHERE status = 'ativo'
          AND data_devolucao_real IS NULL
          AND data_devolucao_prevista < CURDATE()
    `);
}

async function criar({ livro_id, leitor_id, data_devolucao_prevista }) {
    const [livros] = await db.execute('SELECT quantidade_disponivel FROM livros WHERE id = ?', [livro_id]);

    if (livros.length === 0) {
        throw new AppError(404, 'Livro nao encontrado.');
    }

    if (livros[0].quantidade_disponivel <= 0) {
        throw new AppError(400, 'Livro indisponivel no momento.');
    }

    const data_emprestimo = new Date().toISOString().split('T')[0];

    const insertQuery = 'INSERT INTO emprestimos (livro_id, leitor_id, data_emprestimo, data_devolucao_prevista) VALUES (?, ?, ?, ?)';
    await db.execute(insertQuery, [livro_id, leitor_id, data_emprestimo, data_devolucao_prevista]);

    await db.execute('UPDATE livros SET quantidade_disponivel = quantidade_disponivel - 1 WHERE id = ?', [livro_id]);

    return { mensagem: 'Emprestimo realizado com sucesso!' };
}

async function listarDoLeitor(leitorId) {
    await marcarAtrasados();

    const query = `
        SELECT e.id as emprestimo_id, e.livro_id, l.titulo,
               e.data_emprestimo, e.data_devolucao_prevista,
               e.data_devolucao_real, e.status, e.devolucao_solicitada
        FROM emprestimos e
        JOIN livros l ON e.livro_id = l.id
        WHERE e.leitor_id = ?
        ORDER BY e.data_emprestimo DESC
    `;
    const [emprestimos] = await db.execute(query, [leitorId]);

    return emprestimos;
}

async function listarTodos() {
    await marcarAtrasados();

    const query = `
        SELECT
            e.id AS emprestimo_id,
            u.nome AS leitor,
            l.titulo AS livro,
            e.data_emprestimo,
            e.data_devolucao_prevista,
            e.data_devolucao_real,
            e.status,
            e.devolucao_solicitada,
            l.id AS livro_id
        FROM emprestimos e
        JOIN usuarios u ON e.leitor_id = u.id
        JOIN livros l ON e.livro_id = l.id
        ORDER BY e.data_emprestimo DESC
    `;
    const [emprestimos] = await db.execute(query);

    return emprestimos;
}

async function solicitarDevolucao(id) {
    const [result] = await db.execute(
        `UPDATE emprestimos
         SET devolucao_solicitada = 1
         WHERE id = ? AND status <> 'devolvido'`,
        [id],
    );

    if (result.affectedRows === 0) {
        throw new AppError(400, 'Emprestimo nao encontrado ou ja devolvido.');
    }

    return { mensagem: 'Solicitacao de devolucao enviada! Aguarde a aprovacao do bibliotecario.' };
}

async function aprovarDevolucao(id, livroId) {
    const dataDevolucaoReal = new Date().toISOString().split('T')[0];

    const updateEmprestimo = `
        UPDATE emprestimos
        SET status = 'devolvido', data_devolucao_real = ?, devolucao_solicitada = 0
        WHERE id = ?
    `;
    await db.execute(updateEmprestimo, [dataDevolucaoReal, id]);

    await db.execute(
        'UPDATE livros SET quantidade_disponivel = quantidade_disponivel + 1 WHERE id = ?',
        [livroId],
    );

    return { mensagem: 'Devolucao aprovada! Estoque atualizado.' };
}

async function cancelar(id) {
    const [emprestimos] = await db.execute('SELECT livro_id, status FROM emprestimos WHERE id = ?', [id]);

    if (emprestimos.length === 0) {
        throw new AppError(404, 'Emprestimo nao encontrado.');
    }

    const emprestimo = emprestimos[0];

    await db.execute('DELETE FROM emprestimos WHERE id = ?', [id]);

    if (emprestimo.status !== 'devolvido') {
        await db.execute(
            'UPDATE livros SET quantidade_disponivel = quantidade_disponivel + 1 WHERE id = ?',
            [emprestimo.livro_id],
        );
    }

    return { mensagem: 'Emprestimo cancelado com sucesso!' };
}

module.exports = {
    criar,
    listarDoLeitor,
    listarTodos,
    solicitarDevolucao,
    aprovarDevolucao,
    cancelar,
};
