

const VeiculosView = (() => {
  let currentPage = 1;

  const render = async (el) => {
    el.innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title">VEÍCULOS</div>
          <div class="page-subtitle">Frota cadastrada na retífica</div>
        </div>
        <div class="page-actions">
          <button class="btn-primary" id="btn-novo-veiculo">+ Novo Veículo</button>
        </div>
      </div>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Placa</th>
              <th>Marca / Modelo</th>
              <th>Ano</th>
              <th>Cor</th>
              <th>Cliente</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody id="veiculos-tbody">${skeleton(6, 6)}</tbody>
        </table>
        <div id="veiculos-pagination"></div>
      </div>`;

    await load();
    el.querySelector('#btn-novo-veiculo').onclick = () => abrirFormulario();
  };

  const load = async () => {
    const tbody = document.getElementById('veiculos-tbody');
    tbody.innerHTML = skeleton(6, 6);
    try {
      const res = await Api.Veiculos.listar(currentPage);
      tbody.innerHTML = res.data.length
        ? res.data.map(row).join('')
        : `<tr><td colspan="6" class="table-empty"><span>🚗</span>Nenhum veículo cadastrado.</td></tr>`;
      renderPagination(
        document.getElementById('veiculos-pagination'),
        res.paginacao,
        (p) => { currentPage = p; load(); }
      );
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="6" class="table-empty" style="color:var(--red)">Erro: ${e.message}</td></tr>`;
    }
  };

  const row = (v) => `
    <tr>
      <td><strong style="font-family:var(--font-mono)">${v.placa}</strong></td>
      <td>${v.marca} ${v.modelo}</td>
      <td>${v.ano}</td>
      <td>${v.cor || '—'}</td>
      <td>${v.cliente?.nome || '—'}</td>
      <td>
        <div class="action-group">
          <button class="btn-icon" onclick="VeiculosView.abrirEdicao('${v._id}')" title="Editar">✏️</button>
          <button class="btn-danger" onclick="VeiculosView.confirmarRemocao('${v._id}','${v.placa}')">✕</button>
        </div>
      </td>
    </tr>`;

  const formHtml = (v = {}) => `
    <div class="form-grid">
      <div class="field-group">
        <label>Placa *</label>
        <input id="v-placa" value="${v.placa || ''}" placeholder="ABC-1234" />
      </div>
      <div class="field-group">
        <label>Ano *</label>
        <input id="v-ano" type="number" value="${v.ano || ''}" placeholder="2015" min="1900" max="2030" />
      </div>
      <div class="field-group">
        <label>Marca *</label>
        <input id="v-marca" value="${v.marca || ''}" placeholder="Volkswagen" />
      </div>
      <div class="field-group">
        <label>Modelo *</label>
        <input id="v-modelo" value="${v.modelo || ''}" placeholder="Gol" />
      </div>
      <div class="field-group">
        <label>Cor</label>
        <input id="v-cor" value="${v.cor || ''}" placeholder="Prata" />
      </div>
      <div class="field-group">
        <label>Km rodados</label>
        <input id="v-km" type="number" value="${v.quilometragem || 0}" min="0" />
      </div>
      <div class="field-group span-2">
        <label>ID do Cliente *</label>
        <input id="v-cliente" value="${v.cliente?._id || v.cliente || ''}" placeholder="ID do cliente" />
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn-ghost" onclick="Modal.close()">Cancelar</button>
      <button class="btn-primary" id="btn-salvar-v">Salvar</button>
    </div>`;

  const abrirFormulario = (dados = {}) => {
    Modal.open(dados._id ? 'Editar Veículo' : 'Novo Veículo', formHtml(dados));
    document.getElementById('btn-salvar-v').onclick = () => salvar(dados._id);
  };

  const salvar = async (id = null) => {
    const body = {
      placa:          document.getElementById('v-placa').value.trim().toUpperCase(),
      marca:          document.getElementById('v-marca').value.trim(),
      modelo:         document.getElementById('v-modelo').value.trim(),
      ano:            parseInt(document.getElementById('v-ano').value),
      cor:            document.getElementById('v-cor').value.trim(),
      quilometragem:  parseInt(document.getElementById('v-km').value) || 0,
      cliente:        document.getElementById('v-cliente').value.trim(),
    };
    try {
      if (id) { await Api.Veiculos.editar(id, body); Toast.success('Veículo atualizado!'); }
      else     { await Api.Veiculos.criar(body);      Toast.success('Veículo cadastrado!'); }
      Modal.close(); load();
    } catch (e) { Toast.error(e.message); }
  };

  const abrirEdicao = async (id) => {
    try {
      const res = await Api.Veiculos.buscar(id);
      abrirFormulario(res.data);
    } catch (e) { Toast.error(e.message); }
  };

  const confirmarRemocao = (id, placa) => {
    Modal.open('Confirmar exclusão', `
      <p>Remover o veículo <strong>${placa}</strong>?</p>
      <div class="modal-footer" style="margin-top:16px">
        <button class="btn-ghost" onclick="Modal.close()">Cancelar</button>
        <button class="btn-danger" style="padding:9px 18px" onclick="VeiculosView._remover('${id}')">Excluir</button>
      </div>`);
  };

  const _remover = async (id) => {
    try {
      await Api.Veiculos.remover(id);
      Toast.success('Veículo removido.');
      Modal.close(); load();
    } catch (e) { Toast.error(e.message); }
  };

  return { render, abrirEdicao, confirmarRemocao, _remover };
})();
