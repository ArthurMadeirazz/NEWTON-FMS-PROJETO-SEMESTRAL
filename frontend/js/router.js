


const Toast = {
  show(msg, type = 'success', ms = 3500) {
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span class="toast-icon">${icons[type] || '•'}</span><span>${msg}</span>`;
    document.getElementById('toast-container').appendChild(el);
    setTimeout(() => el.remove(), ms);
  },
  success: (m) => Toast.show(m, 'success'),
  error:   (m) => Toast.show(m, 'error', 5000),
  info:    (m) => Toast.show(m, 'info'),
};


const Modal = {
  overlay: null, titleEl: null, bodyEl: null,

  init() {
    this.overlay = document.getElementById('modal-overlay');
    this.titleEl = document.getElementById('modal-title');
    this.bodyEl  = document.getElementById('modal-body');
    document.getElementById('modal-close').onclick = () => this.close();
    this.overlay.onclick = (e) => { if (e.target === this.overlay) this.close(); };
  },

  open(title, bodyHtml) {
    this.titleEl.textContent = title;
    this.bodyEl.innerHTML = bodyHtml;
    this.overlay.classList.remove('hidden');
  },

  close() {
    this.overlay.classList.add('hidden');
    this.bodyEl.innerHTML = '';
  },
};


const Router = {
  views: {},
  currentView: null,

  register(name, loader) {
    this.views[name] = loader;
  },

  async navigate(name) {
    // hide all
    document.querySelectorAll('.view').forEach(v => {
      v.classList.remove('active');
      v.classList.add('hidden');
    });
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    const viewEl = document.getElementById(`view-${name}`);
    if (!viewEl) return;

    viewEl.classList.remove('hidden');
    viewEl.classList.add('active');

    document.querySelector(`[data-view="${name}"]`)?.classList.add('active');

    if (this.views[name]) {
      viewEl.innerHTML = `<div style="padding:40px;text-align:center;color:var(--text-3)">Carregando...</div>`;
      await this.views[name](viewEl);
    }

    this.currentView = name;
  },
};


const skeleton = (rows = 5, cols = 4) => {
  let html = '';
  for (let r = 0; r < rows; r++) {
    html += '<tr class="loading-row">';
    for (let c = 0; c < cols; c++) {
      html += `<td><div class="skeleton" style="width:${60 + Math.random()*35}%"></div></td>`;
    }
    html += '</tr>';
  }
  return html;
};


const fmt = {
  date: (d) => d ? new Date(d).toLocaleDateString('pt-BR') : '—',
  money:(v) => v != null ? `R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '—',
  status: (s) => {
    const map = {
      aberta:          ['badge-blue',  'Aberta'],
      em_andamento:    ['badge-amber', 'Em andamento'],
      aguardando_peca: ['badge-gray',  'Aguard. peça'],
      concluida:       ['badge-green', 'Concluída'],
      entregue:        ['badge-green', 'Entregue'],
      cancelada:       ['badge-red',   'Cancelada'],
      pendente:        ['badge-gray',  'Pendente'],
    };
    const [cls, label] = map[s] || ['badge-gray', s];
    return `<span class="badge ${cls}">${label}</span>`;
  },
  prioridade: (p) => {
    const map = { baixa:'badge-gray', normal:'badge-blue', alta:'badge-amber', urgente:'badge-red' };
    return `<span class="badge ${map[p]||'badge-gray'}">${p||'—'}</span>`;
  },
  bool: (v) => v
    ? '<span class="badge badge-green">Ativo</span>'
    : '<span class="badge badge-red">Inativo</span>',
};


const renderPagination = (container, paginacao, onPage) => {
  const { total, pagina, limite, totalPaginas } = paginacao;
  const start = (pagina - 1) * limite + 1;
  const end   = Math.min(pagina * limite, total);

  let btns = '';
  for (let i = 1; i <= totalPaginas; i++) {
    if (i === 1 || i === totalPaginas || Math.abs(i - pagina) <= 1) {
      btns += `<button class="page-btn ${i === pagina ? 'active' : ''}" data-p="${i}">${i}</button>`;
    } else if (Math.abs(i - pagina) === 2) {
      btns += `<span style="color:var(--text-3);padding:0 4px">…</span>`;
    }
  }

  container.innerHTML = `
    <div class="pagination">
      <span class="pagination-info">Mostrando ${start}–${end} de ${total}</span>
      <div class="pagination-controls">
        <button class="page-btn" data-p="${pagina - 1}" ${pagina === 1 ? 'disabled' : ''}>‹</button>
        ${btns}
        <button class="page-btn" data-p="${pagina + 1}" ${pagina >= totalPaginas ? 'disabled' : ''}>›</button>
      </div>
    </div>`;

  container.querySelectorAll('[data-p]').forEach(b => {
    b.addEventListener('click', () => {
      const p = parseInt(b.dataset.p);
      if (p >= 1 && p <= totalPaginas) onPage(p);
    });
  });
};
