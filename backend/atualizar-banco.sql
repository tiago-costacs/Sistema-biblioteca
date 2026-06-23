USE biblioteca_db;

UPDATE usuarios
SET senha = 'scrypt$e28555ee3a137e69db3547fa66de0164$07396da364ef81e53512def3735081e5129f6e5749e06caf555581324a3d5836355878daea27699bcc747eb931377730b3dd3fdb9243991ae6db0d7b37f2101c'
WHERE email = 'admin@biblioteca.com'
  AND senha = '123456';

UPDATE usuarios
SET senha = 'scrypt$1304a4190f43263eeac7d4ad567e91c8$b5f82c18f8c6998f4898fc4af9feec79c69fda8ff2ae92f975a0cb8f3e4f6e88dfd2092752daf026b601fc60c04194083b3b254a669ce64fa85fdb7490d48df9'
WHERE email = 'leitor@biblioteca.com'
  AND senha = '123456';

ALTER TABLE emprestimos
    ADD COLUMN devolucao_solicitada TINYINT(1) NOT NULL DEFAULT 0
    AFTER status;

ALTER TABLE livros
    ADD COLUMN ano_publicacao_data DATE NULL AFTER autor;

UPDATE livros
SET ano_publicacao_data = STR_TO_DATE(CONCAT(ano_publicacao, '-01-01'), '%Y-%m-%d')
WHERE ano_publicacao IS NOT NULL
  AND ano_publicacao_data IS NULL;

ALTER TABLE livros
    DROP COLUMN ano_publicacao;

ALTER TABLE livros
    CHANGE ano_publicacao_data ano_publicacao DATE NULL;
