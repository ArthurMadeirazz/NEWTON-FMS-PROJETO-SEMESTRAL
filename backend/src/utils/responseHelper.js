/**
 * Helpers para padronização de respostas HTTP.
 * SRP: responsabilidade única de formatar respostas da API.
 */

const success = (res, data, message = 'Operação realizada com sucesso', statusCode = 200) => {
  return res.status(statusCode).json({
    status: 'success',
    message,
    data,
  });
};

const created = (res, data, message = 'Recurso criado com sucesso') => {
  return success(res, data, message, 201);
};

const paginated = (res, data, total, pagina, limite) => {
  return res.status(200).json({
    status: 'success',
    data,
    paginacao: {
      total,
      pagina: Number(pagina),
      limite: Number(limite),
      totalPaginas: Math.ceil(total / limite),
    },
  });
};

const noContent = (res) => res.status(204).send();

module.exports = { success, created, paginated, noContent };
