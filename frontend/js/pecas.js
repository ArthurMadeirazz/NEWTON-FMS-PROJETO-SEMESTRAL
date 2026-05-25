

const PecasView = (() => {
  let currentPage = 1, currentBusca = '';

  const render = async (el) => {
    el.innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title">PEÇAS</div>
          <div class="page-subtitle">Estoque de peças para retífica</div>
        </div>
        <div class="page-actions">
          <button class="btn-primary" id="btn-nova-peca">+ Nova Peça</button>
        </div>
      </div>
      <div class="table-container">
        <div class="table-toolbar">
          <input class="search-box" id="busca-peca" placeholder="🔍  Buscar por nome ou código…" />
        </div>
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Nome</th>
              <th>Fabricante</th>
              <th>Preço Unit.</th>
              <th>Estoque</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody id="pecas-tbody">${skeleton(6, 7)}</tbody>
        </table>
        <div id="pecas-pagination"></div>
      </div>`;

    await load();
    bindEvents(el);
  };

  const load = async () => {
    const tbody = document.getElementById('pecas-tbody');
    tbody.innerHTML = skeleton(6, 7);
    try {
      const res = await Api.Pecas.listar(currentPage, currentBusca);
      tbody.innerHTML = res.data.length
        ? res.data.map(row).join('')
        : `<tr><td colspan="7" class="table-empty"><span>🔩</span>Nenhuma peça encontrada.</td></tr>`;
      renderPagination(
        document.getElementById('pecas-pagination'),
        res.paginacao,
        (p) => { currentPage = p; load(); }
      );
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="7" class="table-empty" style="color:var(--red)">Erro: ${e.message}</td></tr>`;
    }
  };

  const estoqueColor = (qtd) => {
    if (qtd === 0)  return 'color:var(--red)';
    if (qtd <= 5)   return 'color:var(--amber)';
    return 'color:var(--green)';
  };

  const row = (p) => `
    <tr>
      <td style="font-family:var(--font-mono);font-size:.8rem">${p.codigo}</td>
      <td><strong>${p.nome}</strong>${p.descricao ? `<div style="font-size:.75rem;color:var(--text-3)">${p.descricao.substring(0,40)}…</div>` : ''}</td>
      <td style="color:var(--text-2)">${p.fabricante || '—'}</td>
      <td style="font-family:var(--font-mono)">${fmt.money(p.precoUnitario)}</td>
      <td style="font-family:var(--font-mono);font-weight:700;${estoqueColor(p.estoque)}">${p.estoque}</td>
      <td>${fmt.bool(p.ativo)}</td>
      <td>
        <div class="action-group">
          <button class="btn-icon" onclick="PecasView.abrirEstoque('${p._id}','${p.nome.replace(/'/g,"\\'")}',${p.estoque})" title="Ajustar estoque">📦</button>
          <button class="btn-icon" onclick="PecasView.abrirEdicao('${p._id}')" title="Editar">✏️</button>
          <button class="btn-danger" onclick="PecasView.confirmarRemocao('${p._id}','${p.nome.replace(/'/g,"\\'")}')">✕</button>
        </div>
      </td>
    </tr>`;

  const bindEvents = (el) => {
    el.querySelector('#btn-nova-peca').onclick = () => abrirFormulario();
    let debounce;
    el.querySelector('#busca-peca').addEventListener('input', (e) => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        currentBusca = e.target.value.trim();
        currentPage = 1; load();
      }, 400);
    });
  };

  const formHtml = (p = {}) => `
    <div class="form-grid">
      <div class="field-group">
        <label>Código *</label>
        <input id="p-cod" value="${p.codigo || ''}" placeholder="PST-1000-STD" />
      </div>
      <div class="field-group">
        <label>Preço unitário *</label>
        <input id="p-preco" type="number" step="0.01" value="${p.precoUnitario || ''}" placeholder="89.90" min="0" />
      </div>
      <div class="field-group span-2">
        <label>Nome *</label>
        <input id="p-nome" value="${p.nome || ''}" placeholder="Pistão 1.0 STD" />
      </div>
      <div class="field-group span-2">
        <label>Descrição</label>
        <textarea id="p-desc" placeholder="Descrição opcional da peça">${p.descricao || ''}</textarea>
      </div>
      <div class="field-group">
        <label>Fabricante</label>
        <input id="p-fab" value="${p.fabricante || ''}" placeholder="Mahle, KS, etc." />
      </div>
      <div class="field-group">
        <label>Estoque inicial</label>
        <input id="p-estq" type="number" value="${p.estoque || 0}" min="0" />
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn-ghost" onclick="Modal.close()">Cancelar</button>
      <button class="btn-primary" id="btn-salvar-p">Salvar</button>
    </div>`;

  const abrirFormulario = (dados = {}) => {
    Modal.open(dados._id ? 'Editar Peça' : 'Nova Peça', formHtml(dados));
    document.getElementById('btn-salvar-p').onclick = () => salvar(dados._id);
  };

  const salvar = async (id = null) => {
    const body = {
      codigo:        document.getElementById('p-cod').value.trim().toUpperCase(),
      nome:          document.getElementById('p-nome').value.trim(),
      descricao:     document.getElementById('p-desc').value.trim(),
      fabricante:    document.getElementById('p-fab').value.trim(),
      precoUnitario: parseFloat(document.getElementById('p-preco').value),
      estoque:       parseInt(document.getElementById('p-estq').value) || 0,
    };
    try {
      if (id) { await Api.Pecas.editar(id, body); Toast.success('Peça atualizada!'); }
      else     { await Api.Pecas.criar(body);      Toast.success('Peça cadastrada!'); }
      Modal.close(); load();
    } catch (e) { Toast.error(e.message); }
  };

  const abrirEdicao = async (id) => {
    try {
      const res = await Api.Pecas.buscar(id);
      abrirFormulario(res.data);
    } catch (e) { Toast.error(e.message); }
  };

  const abrirEstoque = (id, nome, atual) => {
    Modal.open(`Estoque — ${nome}`, `
      <p style="color:var(--text-2);margin-bottom:16px">Estoque atual: <strong style="color:var(--amber)">${atual}</strong> unidades</p>
      <div class="field-group">
        <label>Quantidade de ajuste</label>
        <input id="est-qtd" type="number" placeholder="+10 para entrada, -3 para saída" />
        <span style="font-size:.75rem;color:var(--text-3)">Positivo = entrada. Negativo = saída.</span>
      </div>
      <div class="modal-footer" style="margin-top:16px">
        <button class="btn-ghost" onclick="Modal.close()">Cancelar</button>
        <button class="btn-primary" id="btn-est-conf">Aplicar ajuste</button>
      </div>`);

    document.getElementById('btn-est-conf').onclick = async () => {
      const qtd = parseInt(document.getElementById('est-qtd').value);
      if (isNaN(qtd) || qtd === 0) return Toast.error('Informe uma quantidade válida.');
      try {
        await Api.Pecas.estoque(id, qtd);
        Toast.success(`Estoque ajustado em ${qtd > 0 ? '+' : ''}${qtd}`);
        Modal.close(); load();
      } catch (e) { Toast.error(e.message); }
    };
  };

  const confirmarRemocao = (id, nome) => {
    Modal.open('Confirmar exclusão', `
      <p>Remover a peça <strong>${nome}</strong>?</p>
      <div class="modal-footer" style="margin-top:16px">
        <button class="btn-ghost" onclick="Modal.close()">Cancelar</button>
        <button class="btn-danger" style="padding:9px 18px" onclick="PecasView._remover('${id}')">Excluir</button>
      </div>`);
  };

  const _remover = async (id) => {
    try {
      await Api.Pecas.remover(id);
      Toast.success('Peça removida.');
      Modal.close(); load();
    } catch (e) { Toast.error(e.message); }
  };

  return { render, abrirEdicao, abrirEstoque, confirmarRemocao, _remover };
})();
