

const ClientesView = (() => {
  let currentPage = 1, currentBusca = '';

  const render = async (el) => {
    el.innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title">CLIENTES</div>
          <div class="page-subtitle">Cadastro e gestão de clientes</div>
        </div>
        <div class="page-actions">
          <button class="btn-primary" id="btn-novo-cliente">+ Novo Cliente</button>
        </div>
      </div>
      <div class="table-container">
        <div class="table-toolbar">
          <input class="search-box" id="busca-cliente" placeholder="🔍  Buscar por nome, CPF/CNPJ ou e-mail…" />
        </div>
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>CPF / CNPJ</th>
              <th>Telefone</th>
              <th>E-mail</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody id="clientes-tbody">${skeleton(6, 6)}</tbody>
        </table>
        <div id="clientes-pagination"></div>
      </div>`;

    await load();
    bindEvents(el);
  };

  const load = async () => {
    const tbody = document.getElementById('clientes-tbody');
    tbody.innerHTML = skeleton(6, 6);
    try {
      const res = await Api.Clientes.listar(currentPage, currentBusca);
      tbody.innerHTML = res.data.length
        ? res.data.map(row).join('')
        : `<tr><td colspan="6" class="table-empty"><span>👤</span>Nenhum cliente encontrado.</td></tr>`;
      renderPagination(
        document.getElementById('clientes-pagination'),
        res.paginacao,
        (p) => { currentPage = p; load(); }
      );
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="6" class="table-empty" style="color:var(--red)">Erro: ${e.message}</td></tr>`;
    }
  };

  const row = (c) => `
    <tr>
      <td><strong>${c.nome}</strong></td>
      <td style="font-family:var(--font-mono);font-size:.8rem">${c.cpfCnpj}</td>
      <td>${c.telefone || '—'}</td>
      <td style="color:var(--text-2)">${c.email || '—'}</td>
      <td>${fmt.bool(c.ativo)}</td>
      <td>
        <div class="action-group">
          <button class="btn-icon" onclick="ClientesView.verDetalhes('${c._id}')" title="Ver detalhes">👁</button>
          <button class="btn-icon" onclick="ClientesView.abrirEdicao('${c._id}')" title="Editar">✏️</button>
          <button class="btn-danger" onclick="ClientesView.confirmarRemocao('${c._id}','${c.nome.replace(/'/g,"\\'")}')">✕</button>
        </div>
      </td>
    </tr>`;

  const bindEvents = (el) => {
    el.querySelector('#btn-novo-cliente').onclick = () => abrirFormulario();

    let debounce;
    el.querySelector('#busca-cliente').addEventListener('input', (e) => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        currentBusca = e.target.value.trim();
        currentPage = 1;
        load();
      }, 400);
    });
  };

  const formHtml = (c = {}) => `
    <div class="form-grid">
      <div class="field-group span-2">
        <label>Nome *</label>
        <input id="f-nome" value="${c.nome || ''}" placeholder="Nome completo ou razão social" />
      </div>
      <div class="field-group">
        <label>CPF / CNPJ *</label>
        <input id="f-cpf" value="${c.cpfCnpj || ''}" placeholder="000.000.000-00" />
      </div>
      <div class="field-group">
        <label>Telefone *</label>
        <input id="f-tel" value="${c.telefone || ''}" placeholder="(00) 00000-0000" />
      </div>
      <div class="field-group span-2">
        <label>E-mail</label>
        <input id="f-email" type="email" value="${c.email || ''}" placeholder="email@exemplo.com" />
      </div>
      <div class="field-group">
        <label>Rua</label>
        <input id="f-rua" value="${c.endereco?.rua || ''}" placeholder="Rua / Av." />
      </div>
      <div class="field-group">
        <label>Número</label>
        <input id="f-num" value="${c.endereco?.numero || ''}" placeholder="123" />
      </div>
      <div class="field-group">
        <label>Cidade</label>
        <input id="f-cidade" value="${c.endereco?.cidade || ''}" placeholder="Belo Horizonte" />
      </div>
      <div class="field-group">
        <label>Estado</label>
        <input id="f-estado" value="${c.endereco?.estado || ''}" placeholder="MG" maxlength="2" />
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn-ghost" onclick="Modal.close()">Cancelar</button>
      <button class="btn-primary" id="btn-salvar-cliente">Salvar</button>
    </div>`;

  const abrirFormulario = (dados = {}) => {
    const titulo = dados._id ? 'Editar Cliente' : 'Novo Cliente';
    Modal.open(titulo, formHtml(dados));
    document.getElementById('btn-salvar-cliente').onclick = () => salvar(dados._id);
  };

  const salvar = async (id = null) => {
    const body = {
      nome:     document.getElementById('f-nome').value.trim(),
      cpfCnpj:  document.getElementById('f-cpf').value.trim(),
      telefone: document.getElementById('f-tel').value.trim(),
      email:    document.getElementById('f-email').value.trim(),
      endereco: {
        rua:    document.getElementById('f-rua').value.trim(),
        numero: document.getElementById('f-num').value.trim(),
        cidade: document.getElementById('f-cidade').value.trim(),
        estado: document.getElementById('f-estado').value.trim(),
      },
    };
    try {
      if (id) {
        await Api.Clientes.editar(id, body);
        Toast.success('Cliente atualizado!');
      } else {
        await Api.Clientes.criar(body);
        Toast.success('Cliente cadastrado!');
      }
      Modal.close();
      load();
    } catch (e) {
      Toast.error(e.message);
    }
  };

  const abrirEdicao = async (id) => {
    try {
      const res = await Api.Clientes.buscar(id);
      abrirFormulario(res.data);
    } catch (e) { Toast.error(e.message); }
  };

  const verDetalhes = async (id) => {
    try {
      const res = await Api.Clientes.buscar(id);
      const c = res.data;
      const veiculos = c.veiculos?.length
        ? c.veiculos.map(v =>
            `<div style="padding:8px 12px;background:var(--bg-3);border-radius:var(--radius);border:1px solid var(--border);margin-bottom:6px">
               <strong>${v.placa}</strong> — ${v.marca} ${v.modelo} ${v.ano}
             </div>`).join('')
        : '<p style="color:var(--text-3);font-size:.85rem">Nenhum veículo cadastrado.</p>';

      Modal.open(`Cliente — ${c.nome}`, `
        <div class="form-grid">
          <div class="field-group"><label>CPF/CNPJ</label><input readonly value="${c.cpfCnpj}" /></div>
          <div class="field-group"><label>Telefone</label><input readonly value="${c.telefone}" /></div>
          <div class="field-group span-2"><label>E-mail</label><input readonly value="${c.email || '—'}" /></div>
          ${c.endereco?.cidade ? `<div class="field-group span-2"><label>Endereço</label><input readonly value="${c.endereco.rua || ''}, ${c.endereco.numero || ''} — ${c.endereco.cidade}/${c.endereco.estado}" /></div>` : ''}
        </div>
        <div>
          <label style="display:block;margin-bottom:8px">Veículos (${c.veiculos?.length || 0})</label>
          ${veiculos}
        </div>
        <div class="modal-footer">
          <button class="btn-ghost" onclick="Modal.close()">Fechar</button>
          <button class="btn-primary" onclick="Modal.close();ClientesView.abrirEdicao('${c._id}')">Editar</button>
        </div>`);
    } catch (e) { Toast.error(e.message); }
  };

  const confirmarRemocao = (id, nome) => {
    Modal.open('Confirmar exclusão', `
      <p>Deseja realmente remover o cliente <strong>${nome}</strong>?</p>
      <p style="color:var(--text-2);font-size:.85rem;margin-top:6px">Esta ação não pode ser desfeita.</p>
      <div class="modal-footer" style="margin-top:16px">
        <button class="btn-ghost" onclick="Modal.close()">Cancelar</button>
        <button class="btn-danger" style="padding:9px 18px" onclick="ClientesView._remover('${id}')">Excluir</button>
      </div>`);
  };

  const _remover = async (id) => {
    try {
      await Api.Clientes.remover(id);
      Toast.success('Cliente removido.');
      Modal.close();
      load();
    } catch (e) { Toast.error(e.message); }
  };

  return { render, abrirEdicao, verDetalhes, confirmarRemocao, _remover };
})();
