const mysql = require('mysql2/promise');

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'biblioteca_db'
});

db.getConnection()
    .then(() => console.log('✅ Conectado ao banco de dados MySQL com sucesso!'))
    .catch((err) => console.error('❌ Erro ao conectar ao banco:', err));

module.exports = db;