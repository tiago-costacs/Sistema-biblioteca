class AppError extends Error {
    constructor(status, erro) {
        super(erro);
        this.status = status;
        this.erro = erro;
    }
}

module.exports = AppError;
