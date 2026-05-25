

const OrdensView = (() => {
  let currentPage = 1, currentFiltros = {};

  const render = async (el) => {
    el.innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title">ORDENS DE SERVIÇO</div>
          <div class="page-subtitle">Acompanhe as ordens abertas e histórico</div>
        </div>
        <div class="page-actions">
          <button class="btn-primary" id="btn-nova-os">+ Nova OS</button>
        </div>
      </div>
      <div class="filter-bar">
        <select class="filter-select" id="filtro-status">
          <option value="">Todos os status</option>
          <option value="aberta">Aberta</option>
          <option value="em_andamento">Em andamento</option>
          <option value="aguardando_peca">Aguard. peça</option>
          <option value="concluida">Concluída</option>
          <option value="entregue">Entregue</option>
          <option value="cancelada">Cancelada</option>
        </select>
        <select class="filter-select" id="filtro-prio">
          <option value="">Todas as prioridades</option>
          <option value="urgente">Urgente</option>
          <option value="alta">Alta</option>
          <option value="normal">Normal</option>
          <option value="baixa">Baixa</option>
        </select>
      </div>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Número</th>
              <th>Cliente</th>
              <th>Veículo</th>
              <th>Prioridade</th>
              <th>Status</th>
              <th>Total</th>
              <th>Data</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody id="ordens-tbody">${skeleton(6, 8)}</tbody>
        </table>
        <div id="ordens-pagination"></div>
      </div>`;

    await load();
    bindEvents(el);
  };

  const load = async () => {
    const tbody = document.getElementById('ordens-tbody');
    tbody.innerHTML = skeleton(6, 8);
    try {
      const res = await Api.Ordens.listar(currentPage, currentFiltros);
      tbody.innerHTML = res.data.length
        ? res.data.map(row).join('')
        : `<tr><td colspan="8" class="table-empty"><span>📋</span>Nenhuma OS encontrada.</td></tr>`;
      renderPagination(
        document.getElementById('ordens-pagination'),
        res.paginacao,
        (p) => { currentPage = p; load(); }
      );
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="8" class="table-empty" style="color:var(--red)">Erro: ${e.message}</td></tr>`;
    }
  };

  const row = (os) => `
    <tr>
      <td><span class="os-number">${os.numero || '—'}</span></td>
      <td><strong>${os.cliente?.nome || '—'}</strong></td>
      <td style="font-size:.82rem">${os.veiculo ? `${os.veiculo.placa} · ${os.veiculo.marca} ${os.veiculo.modelo}` : '—'}</td>
      <td>${fmt.prioridade(os.prioridade)}</td>
      <td>${fmt.status(os.status)}</td>
      <td style="font-family:var(--font-mono);font-size:.82rem">${fmt.money(os.valorTotal)}</td>
      <td style="font-size:.78rem;color:var(--text-2)">${fmt.date(os.createdAt)}</td>
      <td>
        <div class="action-group">
          <button class="btn-icon" onclick="OrdensView.verDetalhes('${os._id}')" title="Detalhes">👁</button>
          <button class="btn-icon" onclick="OrdensView.abrirStatus('${os._id}','${os.status}')" title="Alterar status">⚡</button>
          <button class="btn-danger" onclick="OrdensView.confirmarRemocao('${os._id}','${os.numero}')">✕</button>
        </div>
      </td>
    </tr>`;

  const bindEvents = (el) => {
    el.querySelector('#btn-nova-os').onclick = () => abrirFormulario();
    el.querySelector('#filtro-status').onchange = (e) => {
      currentFiltros.status = e.target.value; currentPage = 1; load();
    };
    el.querySelector('#filtro-prio').onchange = (e) => {
      currentFiltros.prioridade = e.target.value; currentPage = 1; load();
    };
  };

  const abrirFormulario = () => {
    Modal.open('Nova Ordem de Serviço', `
      <div class="form-grid">
        <div class="field-group span-2">
          <label>ID do Cliente *</label>
          <input id="os-cliente" placeholder="Cole o ID do cliente" />
          <span style="font-size:.75rem;color:var(--text-3)">Acesse a tela de Clientes → 👁 → copie o ID da URL.</span>
        </div>
        <div class="field-group span-2">
          <label>ID do Veículo *</label>
          <input id="os-veiculo" placeholder="Cole o ID do veículo" />
        </div>
        <div class="field-group span-2">
          <label>Descrição do problema</label>
          <textarea id="os-desc" placeholder="Descreva o problema relatado pelo cliente..."></textarea>
        </div>
        <div class="field-group">
          <label>Prioridade</label>
          <select id="os-prio">
            <option value="normal">Normal</option>
            <option value="baixa">Baixa</option>
            <option value="alta">Alta</option>
            <option value="urgente">Urgente</option>
          </select>
        </div>
        <div class="field-group">
          <label>Previsão de entrega</label>
          <input type="date" id="os-prev" />
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn-ghost" onclick="Modal.close()">Cancelar</button>
        <button class="btn-primary" id="btn-salvar-os">Criar OS</button>
      </div>`);

    document.getElementById('btn-salvar-os').onclick = salvar;
  };

  const salvar = async () => {
    const body = {
      cliente:         document.getElementById('os-cliente').value.trim(),
      veiculo:         document.getElementById('os-veiculo').value.trim(),
      descricao:       document.getElementById('os-desc').value.trim(),
      prioridade:      document.getElementById('os-prio').value,
      previsaoEntrega: document.getElementById('os-prev').value || undefined,
    };
    try {
      await Api.Ordens.criar(body);
      Toast.success('OS criada com sucesso!');
      Modal.close();
      load();
    } catch (e) { Toast.error(e.message); }
  };

  const verDetalhes = async (id) => {
    try {
      const res = await Api.Ordens.buscar(id);
      const os = res.data;
      const etapasHtml = (os.etapas || []).map(e => `
        <div class="progress-step ${e.status === 'concluida' ? 'done' : e.status === 'em_andamento' ? 'active' : ''}">
          ${e.nome.split(' ')[0]}
        </div>`).join('');

      const pecasHtml = os.pecasUtilizadas?.length
        ? `<table style="width:100%;font-size:.82rem">
            <tr style="color:var(--text-3);font-size:.72rem">
              <th style="text-align:left;padding:4px 0">Peça</th>
              <th style="text-align:right">Qtd</th>
              <th style="text-align:right">Unit.</th>
              <th style="text-align:right">Total</th>
            </tr>
            ${os.pecasUtilizadas.map(p => `
              <tr>
                <td>${p.peca?.nome || p.peca}</td>
                <td style="text-align:right">${p.quantidade}</td>
                <td style="text-align:right">${fmt.money(p.precoUnit)}</td>
                <td style="text-align:right">${fmt.money(p.quantidade * p.precoUnit)}</td>
              </tr>`).join('')}
           </table>`
        : '<p style="color:var(--text-3);font-size:.85rem">Sem peças registradas.</p>';

      Modal.open(`${os.numero} — Detalhes`, `
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:16px;flex-wrap:wrap">
          ${fmt.status(os.status)} ${fmt.prioridade(os.prioridade)}
          <span style="font-size:.78rem;color:var(--text-3)">Criado em ${fmt.date(os.createdAt)}</span>
        </div>
        <div class="form-grid">
          <div class="field-group"><label>Cliente</label><input readonly value="${os.cliente?.nome || '—'}" /></div>
          <div class="field-group"><label>Veículo</label><input readonly value="${os.veiculo ? `${os.veiculo.placa} — ${os.veiculo.marca} ${os.veiculo.modelo}` : '—'}" /></div>
          ${os.descricao ? `<div class="field-group span-2"><label>Descrição</label><textarea readonly style="resize:none">${os.descricao}</textarea></div>` : ''}
          <div class="field-group"><label>Valor total</label><input readonly value="${fmt.money(os.valorTotal)}" style="color:var(--amber);font-family:var(--font-mono)" /></div>
          <div class="field-group"><label>Previsão entrega</label><input readonly value="${fmt.date(os.previsaoEntrega)}" /></div>
        </div>
        <div>
          <label style="display:block;margin-bottom:8px">Etapas da retífica</label>
          <div class="progress-track">${etapasHtml}</div>
        </div>
        <div>
          <label style="display:block;margin-bottom:8px">Peças utilizadas</label>
          ${pecasHtml}
        </div>
        <div class="modal-footer">
          <button class="btn-ghost" onclick="Modal.close()">Fechar</button>
          <button class="btn-primary" onclick="Modal.close();OrdensView.abrirStatus('${os._id}','${os.status}')">Alterar Status</button>
        </div>`);
    } catch (e) { Toast.error(e.message); }
  };

  const abrirStatus = (id, atual) => {
    const transicoes = {
      aberta:          ['em_andamento', 'cancelada'],
      em_andamento:    ['aguardando_peca', 'concluida', 'cancelada'],
      aguardando_peca: ['em_andamento', 'cancelada'],
      concluida:       ['entregue'],
      entregue: [], cancelada: [],
    };
    const opcoes = (transicoes[atual] || []);
    if (!opcoes.length) return Toast.info('Nenhuma transição disponível para este status.');

    Modal.open('Alterar Status da OS', `
      <p style="color:var(--text-2);margin-bottom:16px">Status atual: ${fmt.status(atual)}</p>
      <div class="field-group">
        <label>Novo status</label>
        <select id="novo-status">
          ${opcoes.map(s => `<option value="${s}">${s.replace(/_/g,' ')}</option>`).join('')}
        </select>
      </div>
      <div class="modal-footer" style="margin-top:16px">
        <button class="btn-ghost" onclick="Modal.close()">Cancelar</button>
        <button class="btn-primary" id="btn-conf-status">Confirmar</button>
      </div>`);

    document.getElementById('btn-conf-status').onclick = async () => {
      const status = document.getElementById('novo-status').value;
      try {
        await Api.Ordens.status(id, status);
        Toast.success(`Status alterado para "${status}"`);
        Modal.close();
        load();
      } catch (e) { Toast.error(e.message); }
    };
  };

  const confirmarRemocao = (id, num) => {
    Modal.open('Confirmar exclusão', `
      <p>Excluir a OS <strong>${num}</strong>?</p>
      <p style="color:var(--text-2);font-size:.85rem;margin-top:6px">Apenas OS abertas ou canceladas podem ser excluídas.</p>
      <div class="modal-footer" style="margin-top:16px">
        <button class="btn-ghost" onclick="Modal.close()">Cancelar</button>
        <button class="btn-danger" style="padding:9px 18px" onclick="OrdensView._remover('${id}')">Excluir</button>
      </div>`);
  };

  const _remover = async (id) => {
    try {
      await Api.Ordens.remover(id);
      Toast.success('OS removida.');
      Modal.close();
      load();
    } catch (e) { Toast.error(e.message); }
  };

  return { render, verDetalhes, abrirStatus, confirmarRemocao, _remover };
})();
