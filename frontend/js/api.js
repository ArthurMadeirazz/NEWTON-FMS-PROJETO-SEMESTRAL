

const API_BASE = '/api';

const Api = (() => {
  // ── Token ─────────────────────────────────────────────────────────────────
  const getToken = () => sessionStorage.getItem('rm_token');
  const setToken = (t) => sessionStorage.setItem('rm_token', t);
  const clearToken = () => sessionStorage.removeItem('rm_token');

  const getUser = () => {
    try { return JSON.parse(sessionStorage.getItem('rm_user') || 'null'); } catch { return null; }
  };
  const setUser = (u) => sessionStorage.setItem('rm_user', JSON.stringify(u));
  const clearUser = () => sessionStorage.removeItem('rm_user');

  // ── Request base ──────────────────────────────────────────────────────────
  const request = async (method, path, body = null) => {
    const headers = { 'Content-Type': 'application/json' };
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(`${API_BASE}${path}`, opts);

    if (res.status === 204) return null;

    const data = await res.json().catch(() => ({ message: 'Resposta inválida do servidor' }));

    if (!res.ok) {
      const msg = data.message || `Erro ${res.status}`;
      const err = new Error(msg);
      err.statusCode = res.status;
      err.errors = data.errors || [];
      throw err;
    }

    return data;
  };

  const get    = (path)        => request('GET',    path);
  const post   = (path, body)  => request('POST',   path, body);
  const put    = (path, body)  => request('PUT',    path, body);
  const patch  = (path, body)  => request('PATCH',  path, body);
  const del    = (path)        => request('DELETE', path);

  // ── Auth ──────────────────────────────────────────────────────────────────
  const login = async (email, senha) => {
    const data = await post('/usuarios/login', { email, senha });
    setToken(data.data.token);
    setUser(data.data.usuario);
    return data.data;
  };

  const registro = async (payload) => {
    const data = await post('/usuarios/registro', payload);
    setToken(data.data.token);
    setUser(data.data.usuario);
    return data.data;
  };

  const logout = () => { clearToken(); clearUser(); };

  const isAuthenticated = () => !!getToken();

  // ── Clientes ──────────────────────────────────────────────────────────────
  const Clientes = {
    listar: (p = 1, busca = '') => get(`/clientes?pagina=${p}&limite=10&busca=${busca}`),
    buscar: (id)    => get(`/clientes/${id}`),
    criar:  (body)  => post('/clientes', body),
    editar: (id, b) => put(`/clientes/${id}`, b),
    remover:(id)    => del(`/clientes/${id}`),
    toggle: (id)    => patch(`/clientes/${id}/toggle-ativo`),
  };

  // ── Veículos ──────────────────────────────────────────────────────────────
  const Veiculos = {
    listar: (p = 1, cliId = '') => get(`/veiculos?pagina=${p}&limite=10&cliente=${cliId}`),
    buscar: (id)    => get(`/veiculos/${id}`),
    criar:  (body)  => post('/veiculos', body),
    editar: (id, b) => put(`/veiculos/${id}`, b),
    remover:(id)    => del(`/veiculos/${id}`),
  };

  // ── Motores ───────────────────────────────────────────────────────────────
  const Motores = {
    listar: (p = 1) => get(`/motores?pagina=${p}&limite=10`),
    criar:  (body)  => post('/motores', body),
    editar: (id, b) => put(`/motores/${id}`, b),
    remover:(id)    => del(`/motores/${id}`),
  };

  // ── Peças ─────────────────────────────────────────────────────────────────
  const Pecas = {
    listar:  (p = 1, busca = '') => get(`/pecas?pagina=${p}&limite=10&busca=${busca}`),
    buscar:  (id)        => get(`/pecas/${id}`),
    criar:   (body)      => post('/pecas', body),
    editar:  (id, b)     => put(`/pecas/${id}`, b),
    remover: (id)        => del(`/pecas/${id}`),
    estoque: (id, qtd)   => patch(`/pecas/${id}/estoque`, { quantidade: qtd }),
  };

  // ── Ordens de Serviço ─────────────────────────────────────────────────────
  const Ordens = {
    listar:  (p = 1, filtros = {}) => {
      const q = new URLSearchParams({ pagina: p, limite: 10, ...filtros }).toString();
      return get(`/ordens-servico?${q}`);
    },
    buscar:       (id)          => get(`/ordens-servico/${id}`),
    criar:        (body)        => post('/ordens-servico', body),
    editar:       (id, b)       => patch(`/ordens-servico/${id}`, b),
    status:       (id, status)  => patch(`/ordens-servico/${id}/status`, { status }),
    etapa:        (id, eid, b)  => patch(`/ordens-servico/${id}/etapas/${eid}`, b),
    adicionarPeca:(id, body)    => post(`/ordens-servico/${id}/pecas`, body),
    remover:      (id)          => del(`/ordens-servico/${id}`),
    estatisticas: ()            => get('/ordens-servico/estatisticas'),
  };

  return {
    get, post, put, patch, del,
    getUser, isAuthenticated, login, registro, logout,
    Clientes, Veiculos, Motores, Pecas, Ordens,
  };
})();
