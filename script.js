let chartConfiabilidade = null;
let chartEficiencia = null;
let chartBacklog = null;
let usuarioAtual = '';
let anotacaoEditandoId = null;

// ==================== LOGIN ====================
function fazerLogin() {
  const usuario = document.getElementById('login-usuario').value.trim();
  const senha = document.getElementById('login-senha').value;
  const erroDiv = document.getElementById('login-erro');
  
  if (!usuario) {
    erroDiv.style.display = 'block';
    erroDiv.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Digite seu nome';
    return;
  }
  
  if (senha !== '12345') {
    erroDiv.style.display = 'block';
    erroDiv.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Senha incorreta';
    return;
  }
  
  usuarioAtual = usuario;
  localStorage.setItem('pcm_usuario_atual', usuarioAtual);
  
  const historicoExistente = localStorage.getItem(`historicoMetricas_${usuarioAtual}`);
  const anotacoesExistentes = localStorage.getItem(`pcm_anotacoes_${usuarioAtual}`);
  
  if (!historicoExistente) {
    localStorage.setItem(`historicoMetricas_${usuarioAtual}`, JSON.stringify([]));
  }
  if (!anotacoesExistentes) {
    localStorage.setItem(`pcm_anotacoes_${usuarioAtual}`, JSON.stringify([]));
  }
  
  document.getElementById('tela-login').style.display = 'none';
  document.getElementById('dashboard-principal').style.display = 'flex';
  
  document.getElementById('nome-usuario-header').innerText = usuarioAtual;
  document.getElementById('config-nome-usuario').innerText = usuarioAtual;
  
  exibirHistorico();
  atualizarDashboard();
  carregarAnotacoes();
  iniciarRelogio();
}

function sair() {
  if (confirm('Ao sair, todos os seus dados (histórico e anotações) serão apagados. Deseja continuar?')) {
    localStorage.removeItem(`historicoMetricas_${usuarioAtual}`);
    localStorage.removeItem(`pcm_anotacoes_${usuarioAtual}`);
    
    usuarioAtual = '';
    localStorage.removeItem('pcm_usuario_atual');
    
    document.getElementById('tela-login').style.display = 'flex';
    document.getElementById('dashboard-principal').style.display = 'none';
    document.getElementById('login-usuario').value = '';
    document.getElementById('login-senha').value = '';
    document.getElementById('login-erro').style.display = 'none';
  }
}

function verificarSessao() {
  const usuarioSalvo = localStorage.getItem('pcm_usuario_atual');
  if (usuarioSalvo) {
    usuarioAtual = usuarioSalvo;
    
    if (!localStorage.getItem(`historicoMetricas_${usuarioAtual}`)) {
      localStorage.setItem(`historicoMetricas_${usuarioAtual}`, JSON.stringify([]));
    }
    if (!localStorage.getItem(`pcm_anotacoes_${usuarioAtual}`)) {
      localStorage.setItem(`pcm_anotacoes_${usuarioAtual}`, JSON.stringify([]));
    }
    
    document.getElementById('tela-login').style.display = 'none';
    document.getElementById('dashboard-principal').style.display = 'flex';
    document.getElementById('nome-usuario-header').innerText = usuarioAtual;
    document.getElementById('config-nome-usuario').innerText = usuarioAtual;
    
    exibirHistorico();
    atualizarDashboard();
    carregarAnotacoes();
    iniciarRelogio();
  }
}

// ==================== RELÓGIO ====================
function iniciarRelogio() {
  atualizarDataHora();
  setInterval(atualizarDataHora, 1000);
}

function atualizarDataHora() {
  const agora = new Date();
  const diasSemana = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const diaSemana = diasSemana[agora.getDay()];
  const dataFormatada = `${diaSemana}, ${agora.toLocaleDateString('pt-BR')}`;
  const horaFormatada = agora.toLocaleTimeString('pt-BR');
  
  const dataElement = document.getElementById('data-atual');
  const horaElement = document.getElementById('hora-atual');
  
  if (dataElement) dataElement.innerHTML = `<i class="fas fa-calendar-day"></i> ${dataFormatada}`;
  if (horaElement) horaElement.innerHTML = `<i class="fas fa-clock"></i> ${horaFormatada}`;
}

// ==================== ANOTAÇÕES ====================
function carregarAnotacoes() {
  const anotacoes = JSON.parse(localStorage.getItem(`pcm_anotacoes_${usuarioAtual}`) || '[]');
  const lista = document.getElementById('anotacoes-list');
  const totalAnotacoes = document.getElementById('total-anotacoes');
  
  if (totalAnotacoes) totalAnotacoes.innerText = anotacoes.length;
  
  if (anotacoes.length === 0) {
    lista.innerHTML = '<div class="text-muted text-center p-4">Nenhuma anotação ainda. Adicione uma acima!</div>';
    return;
  }
  
  lista.innerHTML = anotacoes.map(anotacao => `
    <div class="anotacao-item ${anotacao.concluida ? 'concluida' : ''}" data-id="${anotacao.id}">
      <div class="anotacao-texto">
        ${escapeHtml(anotacao.texto)}
        <div class="anotacao-data">
          <i class="fas fa-clock"></i> ${anotacao.data} | ${anotacao.hora}
        </div>
      </div>
      <div class="anotacao-acoes">
        <button onclick="tacharAnotacao(${anotacao.id})" class="btn-tachar" title="${anotacao.concluida ? 'Desmarcar' : 'Marcar como concluído'}">
          <i class="fas ${anotacao.concluida ? 'fa-undo' : 'fa-check'}"></i> ${anotacao.concluida ? 'Desfazer' : 'Concluir'}
        </button>
        <button onclick="abrirModalAlterar(${anotacao.id}, '${escapeHtml(anotacao.texto).replace(/'/g, "\\'")}')" class="btn-alterar" title="Alterar">
          <i class="fas fa-edit"></i> Alterar
        </button>
        <button onclick="excluirAnotacao(${anotacao.id})" class="btn-excluir" title="Excluir">
          <i class="fas fa-trash"></i> Excluir
        </button>
      </div>
    </div>
  `).join('');
}

function escapeHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

function adicionarAnotacao() {
  let texto = document.getElementById('nova-anotacao-texto').value.trim();
  if (!texto) {
    alert('Digite uma anotação antes de adicionar.');
    return;
  }
  
  texto = texto.toUpperCase();
  
  const agora = new Date();
  const anotacao = {
    id: Date.now(),
    texto: texto,
    data: agora.toLocaleDateString('pt-BR'),
    hora: agora.toLocaleTimeString('pt-BR'),
    concluida: false
  };
  
  const anotacoes = JSON.parse(localStorage.getItem(`pcm_anotacoes_${usuarioAtual}`) || '[]');
  anotacoes.push(anotacao);
  localStorage.setItem(`pcm_anotacoes_${usuarioAtual}`, JSON.stringify(anotacoes));
  
  document.getElementById('nova-anotacao-texto').value = '';
  carregarAnotacoes();
}

function tacharAnotacao(id) {
  const anotacoes = JSON.parse(localStorage.getItem(`pcm_anotacoes_${usuarioAtual}`) || '[]');
  const index = anotacoes.findIndex(a => a.id === id);
  if (index !== -1) {
    anotacoes[index].concluida = !anotacoes[index].concluida;
    localStorage.setItem(`pcm_anotacoes_${usuarioAtual}`, JSON.stringify(anotacoes));
    carregarAnotacoes();
  }
}

function excluirAnotacao(id) {
  if (confirm('Tem certeza que deseja excluir esta anotação?')) {
    let anotacoes = JSON.parse(localStorage.getItem(`pcm_anotacoes_${usuarioAtual}`) || '[]');
    anotacoes = anotacoes.filter(a => a.id !== id);
    localStorage.setItem(`pcm_anotacoes_${usuarioAtual}`, JSON.stringify(anotacoes));
    carregarAnotacoes();
  }
}

function abrirModalAlterar(id, textoAtual) {
  anotacaoEditandoId = id;
  document.getElementById('modal-alterar-texto').value = textoAtual;
  document.getElementById('modal-alterar').style.display = 'flex';
}

function fecharModalAlterar() {
  document.getElementById('modal-alterar').style.display = 'none';
  anotacaoEditandoId = null;
}

function salvarAlteracao() {
  let novoTexto = document.getElementById('modal-alterar-texto').value.trim();
  if (!novoTexto) {
    alert('Digite um texto válido.');
    return;
  }
  
  novoTexto = novoTexto.toUpperCase();
  
  const anotacoes = JSON.parse(localStorage.getItem(`pcm_anotacoes_${usuarioAtual}`) || '[]');
  const index = anotacoes.findIndex(a => a.id === anotacaoEditandoId);
  if (index !== -1) {
    anotacoes[index].texto = novoTexto;
    localStorage.setItem(`pcm_anotacoes_${usuarioAtual}`, JSON.stringify(anotacoes));
    carregarAnotacoes();
  }
  
  fecharModalAlterar();
}

function limparTodasAnotacoes() {
  if (confirm('Tem certeza que deseja limpar TODAS as anotações? Esta ação não pode ser desfeita.')) {
    localStorage.setItem(`pcm_anotacoes_${usuarioAtual}`, JSON.stringify([]));
    carregarAnotacoes();
  }
}

// ==================== LIMPAR FORMULÁRIO ====================
function limparFormulario() {
  if (confirm('Limpar todos os campos do formulário? Você pode salvar os dados antes de limpar.')) {
    const inputs = document.querySelectorAll('#formulario input, #formulario textarea');
    inputs.forEach(input => {
      if (input.type !== 'button' && input.type !== 'submit') {
        input.value = '';
      }
    });
    document.getElementById('resultados').innerHTML = '';
    document.getElementById('gerar-pdf').style.display = 'none';
    alert('Formulário limpo. Agora você pode preencher para o próximo equipamento.');
  }
}

// ==================== DASHBOARD ====================
function alternarPagina(pageId) {
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
  document.getElementById(`page-${pageId}`).classList.add('active');
  
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  document.querySelector(`[data-page="${pageId}"]`).classList.add('active');
  
  if (pageId === 'dashboard') atualizarDashboard();
  if (pageId === 'historico') exibirHistorico();
  if (pageId === 'anotacoes') carregarAnotacoes();
}

function atualizarDashboard() {
  carregarUltimosCalculos();
  atualizarCardsDashboard();
  atualizarGraficosDashboard();
}

function carregarUltimosCalculos() {
  const historico = JSON.parse(localStorage.getItem(`historicoMetricas_${usuarioAtual}`) || '[]');
  const recentList = document.getElementById('recent-list');
  
  if (historico.length === 0) {
    recentList.innerHTML = '<div class="recent-item">Nenhum cálculo realizado ainda.</div>';
    return;
  }
  
  const ultimos = historico.slice(0, 5);
  recentList.innerHTML = ultimos.map(item => {
    const dataFormatada = new Date(item.timestamp).toLocaleString('pt-BR');
    const principais = Object.entries(item.resultados).slice(0, 2);
    const resumo = principais.map(([k, v]) => `${k}: ${v}`).join(' | ');
    return `
      <div class="recent-item" onclick="visualizarHistorico(${item.id})">
        <div class="recent-info">
          <strong>${item.equipamento || 'Não especificado'}</strong><br>
          <small>${resumo}</small>
        </div>
        <div class="recent-date">${dataFormatada}</div>
      </div>
    `;
  }).join('');
}

function atualizarCardsDashboard() {
  const historico = JSON.parse(localStorage.getItem(`historicoMetricas_${usuarioAtual}`) || '[]');
  if (historico.length === 0) return;
  
  const ultimo = historico[0];
  const resultados = ultimo.resultados;
  
  const cards = document.querySelectorAll('#stats-grid .stat-card');
  if (cards.length >= 4) {
    cards[0].querySelector('h3').innerHTML = resultados['MTBF'] || '--';
    cards[1].querySelector('h3').innerHTML = resultados['MTTR'] || '--';
    cards[2].querySelector('h3').innerHTML = resultados['Disponibilidade'] ? resultados['Disponibilidade'] + '%' : '--';
    cards[3].querySelector('h3').innerHTML = resultados['Confiabilidade'] ? resultados['Confiabilidade'] + '%' : '--';
  }
}

function atualizarGraficosDashboard() {
  const historico = JSON.parse(localStorage.getItem(`historicoMetricas_${usuarioAtual}`) || '[]');
  if (historico.length === 0) return;
  
  const ultimo = historico[0];
  const resultados = ultimo.resultados;
  
  atualizarTreemap(resultados);
  atualizarGauge(resultados);
  atualizarWaterfall(historico);
}

function atualizarTreemap(resultados) {
  const container = document.getElementById('treemap-container');
  if (!container) return;
  
  const dadosTreemap = [];
  
  if (resultados['MTBF']) {
    dadosTreemap.push({ 
      name: 'MTBF', 
      value: parseFloat(resultados['MTBF']), 
      category: 'Confiabilidade',
      unidade: 'min',
      formatar: (v) => v.toFixed(2)
    });
  }
  if (resultados['MTTR']) {
    dadosTreemap.push({ 
      name: 'MTTR', 
      value: parseFloat(resultados['MTTR']), 
      category: 'Confiabilidade',
      unidade: 'min',
      formatar: (v) => v.toFixed(2)
    });
  }
  if (resultados['Confiabilidade']) {
    dadosTreemap.push({ 
      name: 'Confiabilidade', 
      value: parseFloat(resultados['Confiabilidade']), 
      category: 'Confiabilidade',
      unidade: '%',
      formatar: (v) => v.toFixed(1)
    });
  }
  if (resultados['Disponibilidade']) {
    dadosTreemap.push({ 
      name: 'Disponibilidade', 
      value: parseFloat(resultados['Disponibilidade']), 
      category: 'Performance',
      unidade: '%',
      formatar: (v) => v.toFixed(1)
    });
  }
  if (resultados['FMP']) {
    dadosTreemap.push({ 
      name: 'FMP', 
      value: parseFloat(resultados['FMP']), 
      category: 'Eficiência',
      unidade: '%',
      formatar: (v) => v.toFixed(1)
    });
  }
  if (resultados['Cumprimento Prog.']) {
    dadosTreemap.push({ 
      name: 'Cumprimento', 
      value: parseFloat(resultados['Cumprimento Prog.']), 
      category: 'Eficiência',
      unidade: '%',
      formatar: (v) => v.toFixed(1)
    });
  }
  if (resultados['CPMV']) {
    dadosTreemap.push({ 
      name: 'CPMV', 
      value: parseFloat(resultados['CPMV']), 
      category: 'Custo',
      unidade: '%',
      formatar: (v) => v.toFixed(2)
    });
  }
  if (resultados['Backlog']) {
    dadosTreemap.push({ 
      name: 'Backlog', 
      value: parseFloat(resultados['Backlog']), 
      category: 'Backlog',
      unidade: 'semanas',
      formatar: (v) => v.toFixed(2)
    });
  }
  if (resultados['Taxa Atraso']) {
    dadosTreemap.push({ 
      name: 'Taxa Atraso', 
      value: parseFloat(resultados['Taxa Atraso']), 
      category: 'Backlog',
      unidade: '%',
      formatar: (v) => v.toFixed(1)
    });
  }
  
  if (dadosTreemap.length === 0) {
    container.innerHTML = '<div class="text-muted text-center p-4">Nenhum dado disponível para o Treemap.</div>';
    return;
  }
  
  const maxValue = Math.max(...dadosTreemap.map(d => d.value));
  
  const colors = {
    'MTBF': '#3b82f6',
    'MTTR': '#8b5cf6',
    'Confiabilidade': '#10b981',
    'Disponibilidade': '#f59e0b',
    'FMP': '#06b6d4',
    'Cumprimento': '#ec489a',
    'CPMV': '#f97316',
    'Backlog': '#ef4444',
    'Taxa Atraso': '#f59e0b'
  };
  
  const treemapHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px;">
      ${dadosTreemap.map(d => {
        const percentage = (d.value / maxValue) * 100;
        const color = colors[d.name] || '#64748b';
        const valorFormatado = d.formatar(d.value);
        return `
          <div style="background: ${color}15; border: 2px solid ${color}; border-radius: 12px; padding: 16px; text-align: center;">
            <div style="font-size: 0.75rem; color: ${color}; text-transform: uppercase; font-weight: 600;">${d.name}</div>
            <div style="font-size: 1.4rem; font-weight: bold; color: white; margin: 8px 0;">
              ${valorFormatado} <span style="font-size: 0.8rem; color: #94a3b8;">${d.unidade}</span>
            </div>
            <div style="font-size: 0.65rem; color: #94a3b8;">${d.category}</div>
            <div style="margin-top: 12px; height: 4px; background: ${color}40; border-radius: 2px;">
              <div style="width: ${percentage}%; height: 100%; background: ${color}; border-radius: 2px;"></div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  
  container.innerHTML = treemapHTML;
}

function atualizarGauge(resultados) {
  const container = document.getElementById('gauge-container');
  if (!container) return;
  
  const disponibilidade = parseFloat(resultados['Disponibilidade']) || 0;
  const meta = 85;
  const percentage = Math.min(100, Math.max(0, disponibilidade));
  
  const canvasId = 'gauge-canvas-' + Date.now();
  const gaugeHTML = `
    <div style="text-align: center;">
      <div style="position: relative; width: 200px; height: 100px; margin: 0 auto;">
        <canvas id="${canvasId}" width="200" height="100" style="width: 200px; height: 100px;"></canvas>
        <div style="position: absolute; bottom: 5px; left: 0; right: 0; text-align: center;">
          <span style="font-size: 1.5rem; font-weight: bold; color: ${disponibilidade >= meta ? '#10b981' : '#f59e0b'}">${disponibilidade}%</span>
          <div style="font-size: 0.7rem; color: #94a3b8;">Meta: ${meta}%</div>
        </div>
      </div>
      <div style="display: flex; justify-content: center; gap: 20px; margin-top: 10px;">
        <div><span style="color: #10b981;">●</span> Acima da Meta</div>
        <div><span style="color: #f59e0b;">●</span> Abaixo da Meta</div>
      </div>
    </div>
  `;
  
  container.innerHTML = gaugeHTML;
  
  setTimeout(() => {
    const canvas = document.getElementById(canvasId);
    if (canvas) {
      const ctx = canvas.getContext('2d');
      const width = 200, height = 100;
      const centerX = width / 2;
      const centerY = height;
      const radius = 75;
      
      ctx.clearRect(0, 0, width, height);
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, Math.PI, 0, false);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 12;
      ctx.stroke();
      
      const angle = (percentage / 100) * Math.PI;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, Math.PI, Math.PI - angle, true);
      ctx.strokeStyle = disponibilidade >= meta ? '#10b981' : '#f59e0b';
      ctx.lineWidth = 12;
      ctx.stroke();
    }
  }, 10);
}

function atualizarWaterfall(historico) {
  const container = document.getElementById('waterfall-container');
  if (!container) return;
  
  if (historico.length < 2) {
    container.innerHTML = '<div class="text-muted text-center p-4">Adicione mais cálculos para ver a evolução dos indicadores.</div>';
    return;
  }
  
  const ultimos = historico.slice(0, 5).reverse();
  const labels = ultimos.map((_, i) => `#${i+1}`);
  const disponibilidades = ultimos.map(item => parseFloat(item.resultados['Disponibilidade']) || 0);
  
  const canvasId = 'waterfall-canvas-' + Date.now();
  
  container.innerHTML = `
    <div style="margin-bottom: 16px;">
      <canvas id="${canvasId}" style="max-height: 200px; width: 100%;"></canvas>
    </div>
    <div style="display: flex; gap: 16px; justify-content: center; margin-top: 10px;">
      <div><span style="display: inline-block; width: 12px; height: 12px; background: #10b981; border-radius: 2px;"></span> Aumento</div>
      <div><span style="display: inline-block; width: 12px; height: 12px; background: #ef4444; border-radius: 2px;"></span> Queda</div>
    </div>
  `;
  
  setTimeout(() => {
    const canvas = document.getElementById(canvasId);
    if (canvas && typeof Chart !== 'undefined') {
      const variacoes = [];
      for (let i = 1; i < disponibilidades.length; i++) {
        variacoes.push(disponibilidades[i] - disponibilidades[i-1]);
      }
      
      if (window.waterfallChartInstance) window.waterfallChartInstance.destroy();
      
      const ctx = canvas.getContext('2d');
      window.waterfallChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels.slice(1),
          datasets: [{
            label: 'Disponibilidade (%)',
            data: disponibilidades.slice(1),
            backgroundColor: variacoes.map(v => v >= 0 ? '#10b981' : '#ef4444'),
            borderRadius: 6,
            barPercentage: 0.7
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (context) => {
                  const valor = context.raw;
                  const variacao = variacoes[context.dataIndex];
                  const seta = variacao >= 0 ? '↑' : '↓';
                  return `${valor}% (${seta} ${Math.abs(variacao).toFixed(1)}%)`;
                }
              }
            }
          },
          scales: {
            y: { beginAtZero: true, max: 100, grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
            x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
          }
        }
      });
    }
  }, 10);
}

// ==================== CÁLCULOS ====================
function calcularMetricas() {
  const equipamento = document.getElementById('equipamento').value || 'Não especificado';
  const data = document.getElementById('data').value || new Date().toISOString().split('T')[0];
  const notas = document.getElementById('notas').value || '';
  
  const tempoOperacao = parseFloat(document.getElementById('tempo_operacao').value);
  const falhasMTBF = parseFloat(document.getElementById('falhas_mtbf').value);
  const tempoReparo = parseFloat(document.getElementById('tempo_reparo').value);
  const falhasMTTR = parseFloat(document.getElementById('falhas_mttr').value);
  const t = parseFloat(document.getElementById('t').value);
  const custoManutencao = parseFloat(document.getElementById('custo_manutencao').value);
  const valorAtivos = parseFloat(document.getElementById('valor_ativos').value);
  const realizado = parseFloat(document.getElementById('realizado').value);
  const programado = parseFloat(document.getElementById('programado').value);
  const hhExecutada = parseFloat(document.getElementById('hhExecutada').value);
  const hhPlanejada = parseFloat(document.getElementById('hhPlanejada').value);
  const cargaHorariaOS = parseFloat(document.getElementById('carga_horaria_os').value);
  const capacidadeHoras = parseFloat(document.getElementById('capacidade_horas').value);
  const osAtrasadas = parseFloat(document.getElementById('os_atrasadas').value);
  const totalOsBacklog = parseFloat(document.getElementById('total_os_backlog').value);
  
  const resultados = {};
  
  let mtbf = null;
  if (!isNaN(tempoOperacao) && !isNaN(falhasMTBF) && falhasMTBF > 0) {
    mtbf = tempoOperacao / falhasMTBF;
    resultados["MTBF"] = mtbf.toFixed(2);
    document.getElementById('mtbf').value = mtbf.toFixed(2);
  } else {
    document.getElementById('mtbf').value = '';
  }
  
  let mttr = null;
  if (!isNaN(tempoReparo) && !isNaN(falhasMTTR) && falhasMTTR > 0) {
    mttr = tempoReparo / falhasMTTR;
    resultados["MTTR"] = mttr.toFixed(2);
    document.getElementById('mttr').value = mttr.toFixed(2);
  } else {
    document.getElementById('mttr').value = '';
  }
  
  if (!isNaN(t) && mtbf !== null && mtbf > 0) {
    const confiabilidade = Math.exp(-t / mtbf) * 100;
    resultados["Confiabilidade"] = confiabilidade.toFixed(2);
  }
  
  if (!isNaN(custoManutencao) && !isNaN(valorAtivos) && valorAtivos > 0) {
    const cpmv = (custoManutencao / valorAtivos) * 100;
    resultados["CPMV"] = cpmv.toFixed(2);
  }
  
  if (mtbf !== null && mttr !== null && (mtbf + mttr) > 0) {
    const disponibilidade = (mtbf / (mtbf + mttr)) * 100;
    resultados["Disponibilidade"] = disponibilidade.toFixed(2);
    document.getElementById('disp_mtbf').value = mtbf.toFixed(2);
    document.getElementById('disp_mtbf_mttr').value = (mtbf + mttr).toFixed(2);
  }
  
  if (!isNaN(realizado) && !isNaN(programado) && programado > 0) {
    const fmp = (realizado / programado) * 100;
    resultados["FMP"] = fmp.toFixed(2);
    document.getElementById('total_os').value = fmp.toFixed(2);
  }
  
  if (!isNaN(hhExecutada) && !isNaN(hhPlanejada) && hhPlanejada > 0) {
    const cumprimento = (hhExecutada / hhPlanejada) * 100;
    resultados["Cumprimento Prog."] = cumprimento.toFixed(2);
    document.getElementById('total_prog').value = cumprimento.toFixed(2);
  }
  
  if (!isNaN(cargaHorariaOS) && !isNaN(capacidadeHoras) && capacidadeHoras > 0) {
    const backlog = cargaHorariaOS / capacidadeHoras;
    resultados["Backlog"] = backlog.toFixed(2);
    document.getElementById('backlog').value = backlog.toFixed(2);
  }
  
  if (!isNaN(osAtrasadas) && !isNaN(totalOsBacklog) && totalOsBacklog > 0) {
    const taxaAtraso = (osAtrasadas / totalOsBacklog) * 100;
    resultados["Taxa Atraso"] = taxaAtraso.toFixed(2);
    document.getElementById('taxa_atraso').value = taxaAtraso.toFixed(2);
  }
  
  if (Object.keys(resultados).length === 0) {
    document.getElementById('resultados').innerHTML = '<div class="alert alert-warning">Preencha pelo menos um par de campos para calcular.</div>';
    document.getElementById('gerar-pdf').style.display = 'none';
    return;
  }
  
  exibirResultados(resultados);
  
  const dadosHistorico = {
    id: Date.now(),
    equipamento, data, notas,
    resultados,
    timestamp: new Date().toISOString(),
    usuario: usuarioAtual
  };
  
  salvarResultados(dadosHistorico);
  document.getElementById('gerar-pdf').style.display = 'block';
}

function exibirResultados(resultados) {
  const div = document.getElementById('resultados');
  const unidades = {
    "MTBF": "min", "MTTR": "min", "Confiabilidade": "%", "CPMV": "%",
    "Disponibilidade": "%", "FMP": "%", "Cumprimento Prog.": "%",
    "Backlog": "semanas", "Taxa Atraso": "%"
  };
  
  div.innerHTML = `
    <div class="row g-3 mt-2">
      ${Object.entries(resultados).map(([k, v]) => `
        <div class="col-md-4 col-lg-3">
          <div class="card p-3 text-center">
            <small class="text-muted">${k}</small>
            <h3 class="mb-0 text-white">${v}</h3>
            <small class="text-muted">${unidades[k] || ''}</small>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function salvarResultados(dados) {
  let historico = JSON.parse(localStorage.getItem(`historicoMetricas_${usuarioAtual}`) || '[]');
  historico.unshift(dados);
  if (historico.length > 50) historico = historico.slice(0, 50);
  localStorage.setItem(`historicoMetricas_${usuarioAtual}`, JSON.stringify(historico));
  exibirHistorico();
  atualizarDashboard();
}

function exibirHistorico() {
  const lista = document.getElementById("lista-historico");
  const filtroEquipamento = document.getElementById('filtro-equipamento')?.value.toLowerCase() || '';
  const filtroData = document.getElementById('filtro-data')?.value || '';
  const historico = JSON.parse(localStorage.getItem(`historicoMetricas_${usuarioAtual}`) || '[]');
  
  const filtrados = historico.filter(item => {
    const matchEquip = item.equipamento.toLowerCase().includes(filtroEquipamento);
    const matchData = !filtroData || item.data === filtroData;
    return matchEquip && matchData;
  });
  
  if (filtrados.length === 0) {
    lista.innerHTML = '<li class="text-muted text-center p-4">Nenhum cálculo encontrado.</li>';
    return;
  }
  
  lista.innerHTML = filtrados.map(item => {
    const dataCalc = new Date(item.timestamp).toLocaleString('pt-BR');
    const resumo = Object.entries(item.resultados).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(' | ');
    return `
      <li>
        <div>
          <strong>${item.equipamento || 'Não especificado'}</strong><br>
          <small>${dataCalc} | Data Ref: ${item.data}</small><br>
          <small class="text-muted">${resumo}</small>
        </div>
        <div>
          <button onclick="visualizarHistorico(${item.id})" class="btn btn-sm btn-outline-primary"><i class="fas fa-eye"></i></button>
          <button onclick="excluirHistorico(${item.id})" class="btn btn-sm btn-outline-danger"><i class="fas fa-trash"></i></button>
        </div>
      </li>
    `;
  }).join('');
  
  const totalRegistros = document.getElementById('total-registros');
  if (totalRegistros) totalRegistros.innerText = historico.length;
}

function visualizarHistorico(id) {
  const historico = JSON.parse(localStorage.getItem(`historicoMetricas_${usuarioAtual}`) || '[]');
  const item = historico.find(h => h.id === id);
  if (item) {
    alternarPagina('metricas');
    exibirResultados(item.resultados);
    document.getElementById('equipamento').value = item.equipamento;
    document.getElementById('data').value = item.data;
    document.getElementById('notas').value = item.notas || '';
  }
}

function excluirHistorico(id) {
  if (confirm('Excluir este cálculo?')) {
    let historico = JSON.parse(localStorage.getItem(`historicoMetricas_${usuarioAtual}`) || '[]');
    historico = historico.filter(item => item.id !== id);
    localStorage.setItem(`historicoMetricas_${usuarioAtual}`, JSON.stringify(historico));
    exibirHistorico();
    atualizarDashboard();
  }
}

function atualizarInformacoes() {
  if (confirm('Limpar TODO o histórico? Esta ação não pode ser desfeita.')) {
    localStorage.setItem(`historicoMetricas_${usuarioAtual}`, JSON.stringify([]));
    exibirHistorico();
    atualizarDashboard();
    alert('Histórico limpo com sucesso.');
  }
}

function exportarHistorico() {
  const historico = localStorage.getItem(`historicoMetricas_${usuarioAtual}`);
  if (!historico || historico === '[]') {
    alert('Nenhum histórico para exportar.');
    return;
  }
  const blob = new Blob([historico], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `historico_metricas_${usuarioAtual}_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function exportarCSV() {
  const historico = JSON.parse(localStorage.getItem(`historicoMetricas_${usuarioAtual}`) || '[]');
  if (historico.length === 0) return alert('Nenhum dado');
  
  const todasMetricas = new Set();
  historico.forEach(item => Object.keys(item.resultados).forEach(k => todasMetricas.add(k)));
  const headers = ['Data Cálculo', 'Equipamento', 'Data Ref.', ...todasMetricas];
  const linhas = [headers];
  
  historico.forEach(item => {
    const linha = [new Date(item.timestamp).toLocaleString('pt-BR'), item.equipamento, item.data];
    headers.slice(3).forEach(m => linha.push(item.resultados[m] || ''));
    linhas.push(linha);
  });
  
  const csv = linhas.map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `metricas_${usuarioAtual}_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function gerarPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  
  const equipamento = document.getElementById('equipamento').value || 'Não especificado';
  const data = document.getElementById('data').value || 'Não especificada';
  const notas = document.getElementById('notas').value || '';
  
  doc.setFontSize(18);
  doc.setTextColor(59, 130, 246);
  doc.text("Relatório de Métricas de Manutenção", 20, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 20, 30);
  doc.text(`Usuário: ${usuarioAtual}`, 20, 38);
  
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.text(`Equipamento: ${equipamento}`, 20, 52);
  doc.text(`Data Referência: ${data}`, 20, 62);
  
  const resultadosDiv = document.getElementById('resultados');
  const cards = resultadosDiv.querySelectorAll('.card');
  const metricas = [];
  
  cards.forEach(card => {
    const titulo = card.querySelector('small.text-muted')?.innerText || '';
    const valor = card.querySelector('h3')?.innerText || '';
    if (titulo && valor) metricas.push([titulo, valor]);
  });
  
  if (metricas.length > 0) {
    doc.autoTable({
      startY: 75,
      head: [['Indicador', 'Valor']],
      body: metricas,
      theme: 'striped',
      headStyles: { fillColor: [59, 130, 246] }
    });
  }
  
  if (notas) {
    let y = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 90;
    doc.setFontSize(12);
    doc.setTextColor(59, 130, 246);
    doc.text("Observações", 20, y);
    y += 7;
    doc.setFontSize(10);
    doc.setTextColor(0);
    const splitNotas = doc.splitTextToSize(notas, 170);
    doc.text(splitNotas, 20, y);
  }
  
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`© ${new Date().getFullYear()} Métricas de Manutenção - Desenvolvido por Davidson`, 20, 285);
    doc.text(`Página ${i}`, 180, 285);
  }
  
  doc.save(`relatorio_${equipamento}_${data}.pdf`);
}

// ==================== MODAL ====================
function criarModalAlterar() {
  const modal = document.createElement('div');
  modal.id = 'modal-alterar';
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <h3><i class="fas fa-edit"></i> Alterar Anotação</h3>
      <textarea id="modal-alterar-texto" class="form-control" rows="3"></textarea>
      <div class="modal-actions">
        <button onclick="salvarAlteracao()" class="btn btn-primary">Salvar</button>
        <button onclick="fecharModalAlterar()" class="btn btn-secondary">Cancelar</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', () => {
  criarModalAlterar();
  verificarSessao();
  
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      alternarPagina(item.dataset.page);
    });
  });
  
  const menuToggle = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebar');
  if (menuToggle) {
    menuToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
  }
  
  const btnSair = document.getElementById('btn-sair');
  if (btnSair) btnSair.addEventListener('click', () => sair());
  
  const verTodosBtn = document.getElementById('verTodosBtn');
  if (verTodosBtn) verTodosBtn.addEventListener('click', () => alternarPagina('historico'));
  
  const filtroEquip = document.getElementById('filtro-equipamento');
  const filtroData = document.getElementById('filtro-data');
  if (filtroEquip) filtroEquip.addEventListener('input', () => exibirHistorico());
  if (filtroData) filtroData.addEventListener('change', () => exibirHistorico());
  
  const importInput = document.getElementById('importar-historico');
  if (importInput) {
    importInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
          try {
            const dados = JSON.parse(evt.target.result);
            if (Array.isArray(dados)) {
              localStorage.setItem(`historicoMetricas_${usuarioAtual}`, JSON.stringify(dados));
              exibirHistorico();
              atualizarDashboard();
              alert('Histórico importado!');
            }
          } catch (err) { alert('Arquivo inválido.'); }
        };
        reader.readAsText(file);
      }
    });
  }
});