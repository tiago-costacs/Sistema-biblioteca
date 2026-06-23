const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, '../frontend')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

const livrosRoutes = require('./routes/livros');
const emprestimosRoutes = require('./routes/emprestimos');
const usuariosRoutes = require('./routes/usuarios');

app.use('/usuarios', usuariosRoutes);
app.use('/livros', livrosRoutes);
app.use('/emprestimos', emprestimosRoutes);

app.use(errorHandler);

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em: http://localhost:${PORT}`);
});
