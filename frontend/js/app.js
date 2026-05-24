

document.addEventListener('DOMContentLoaded', () => {
  Modal.init();


  if (Api.isAuthenticated()) {
    showApp();
  } else {
    document.getElementById('auth-screen').style.display = 'flex';
    document.getElementById('app').classList.add('hidden');
  }


  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`${tab.dataset.tab}-form`).classList.add('active');
    });
  });


  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('auth-msg');
    try {
      await Api.login(
        document.getElementById('login-email').value,
        document.getElementById('login-senha').value
      );
      showApp();
    } catch (err) {
      msg.className = 'auth-msg error';
      msg.textContent = err.message;
    }
  });


  document.getElementById('registro-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('auth-msg');
    try {
      await Api.registro({
        nome:   document.getElementById('reg-nome').value,
        email:  document.getElementById('reg-email').value,
        senha:  document.getElementById('reg-senha').value,
        perfil: document.getElementById('reg-perfil').value,
      });
      showApp();
    } catch (err) {
      msg.className = 'auth-msg error';
      msg.textContent = err.message;
    }
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    Api.logout();
    location.reload();
  });


  document.querySelectorAll('[data-view]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      Router.navigate(link.dataset.view);
    });
  });
});

function showApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app').classList.remove('hidden');

  const user = Api.getUser();
  if (user) {
    document.getElementById('user-name').textContent = user.nome;
    document.getElementById('user-role').textContent = user.perfil;
    document.getElementById('user-avatar').textContent = user.nome.charAt(0).toUpperCase();
  }

  // Register views
  Router.register('dashboard', renderDashboard);
  Router.register('ordens',    (el) => OrdensView.render(el));
  Router.register('clientes',  (el) => ClientesView.render(el));
  Router.register('veiculos',  (el) => VeiculosView.render(el));
  Router.register('pecas',     (el) => PecasView.render(el));

  Router.navigate('dashboard');
}


async function renderDashboard(el) {
  el.innerHTML = `
    <div class="page-title" style="margin-bottom:8px">DASHBOARD</div>
    <div class="page-subtitle" style="margin-bottom:28px">Visão geral da retífica</div>
    <div class="cards-grid" id="dash-stats">
      ${[1,2,3,4].map(() => `
        <div class="stat-card">
          <div class="stat-label"><div class="skeleton" style="width:60%"></div></div>
          <div class="stat-value"><div class="skeleton" style="width:40%;height:36px;margin-top:8px"></div></div>
        </div>`).join('')}
    </div>
    <div class="dash-section">
      <div class="dash-section-title">Ordens Recentes</div>
      <div id="dash-recent">
        ${[1,2,3].map(() => `<div class="recent-os-item"><div class="skeleton" style="width:100%;height:20px"></div></div>`).join('')}
      </div>
    </div>`;

  try {
    const [stats, recent] = await Promise.all([
      Api.Ordens.estatisticas(),
      Api.Ordens.listar(1, {}),
    ]);

    const byStatus = {};
    (stats.data || []).forEach(s => { byStatus[s._id] = s; });

    const total      = (stats.data || []).reduce((a, s) => a + s.total, 0);
    const abertas    = byStatus['aberta']?.total || 0;
    const emAndamento= byStatus['em_andamento']?.total || 0;
    const valorTotal = (stats.data || []).reduce((a, s) => a + (s.valorTotal || 0), 0);

    document.getElementById('dash-stats').innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Total de OS</div>
        <div class="stat-value">${total}</div>
        <div class="stat-unit">ordens registradas</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">OS Abertas</div>
        <div class="stat-value" style="color:var(--blue)">${abertas}</div>
        <div class="stat-unit">aguardando início</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Em andamento</div>
        <div class="stat-value" style="color:var(--amber)">${emAndamento}</div>
        <div class="stat-unit">em retífica agora</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Faturamento</div>
        <div class="stat-value" style="font-size:1.6rem">${fmt.money(valorTotal)}</div>
        <div class="stat-unit">valor total acumulado</div>
      </div>`;

    const recentHtml = (recent.data || []).slice(0, 6).map(os => `
      <div class="recent-os-item" onclick="Router.navigate('ordens')">
        <span class="os-item-num">${os.numero || '—'}</span>
        <div class="os-item-info">
          <div class="os-item-client">${os.cliente?.nome || '—'}</div>
          <div class="os-item-car">${os.veiculo ? `${os.veiculo.placa} · ${os.veiculo.marca} ${os.veiculo.modelo}` : ''}</div>
        </div>
        ${fmt.status(os.status)}
        ${fmt.prioridade(os.prioridade)}
        <span class="os-item-date">${fmt.date(os.createdAt)}</span>
      </div>`).join('');

    document.getElementById('dash-recent').innerHTML =
      recentHtml || '<p style="color:var(--text-3);font-size:.9rem;padding:12px">Nenhuma OS registrada.</p>';

  } catch (e) {
    document.getElementById('dash-stats').innerHTML =
      `<div style="color:var(--red);font-size:.85rem">Erro ao carregar dados: ${e.message}</div>`;
  }
}
