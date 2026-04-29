// ============================================================
// Farming Planner — Main Application Controller
// Connects UI ↔ Algorithms ↔ Visualization
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initKnapsackSection();
  initSchedulerSection();
  initRotationSection();
});

// =================== NAVIGATION ===================
function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('.section');

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.dataset.section;
      sections.forEach(s => s.classList.remove('active'));
      navLinks.forEach(l => l.classList.remove('active'));
      document.getElementById(target).classList.add('active');
      link.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Navbar scroll effect
  window.addEventListener('scroll', () => {
    document.querySelector('.navbar').classList.toggle('scrolled', window.scrollY > 50);
  });
}

function navigateTo(sectionId) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.getElementById(sectionId).classList.add('active');
  const link = document.querySelector(`[data-section="${sectionId}"]`);
  if (link) link.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =================== KNAPSACK SECTION ===================
let selectedCropIds = new Set();

function initKnapsackSection() {
  renderCropSelection();
  document.getElementById('knapsack-season').addEventListener('change', renderCropSelection);

  // Set default values
  document.getElementById('knapsack-land').value = 10;
  document.getElementById('knapsack-budget').value = 200000;
  document.getElementById('knapsack-water').value = 50000;
}

function renderCropSelection() {
  const season = document.getElementById('knapsack-season').value;
  const crops = season ? getCropsBySeason(season) : CROPS_DATABASE;
  const grid = document.getElementById('crop-selection-grid');

  grid.innerHTML = crops.map(crop => `
    <div class="crop-card ${selectedCropIds.has(crop.id) ? 'selected' : ''}" 
         onclick="toggleCrop(${crop.id})" id="crop-card-${crop.id}">
      <div class="check-mark">✓</div>
      <div class="crop-emoji">${crop.emoji}</div>
      <div class="crop-name">${crop.name}</div>
      <div class="crop-info">${formatCurrency(crop.profitPerAcre)}/acre</div>
      <div class="crop-info">${crop.growingDays} days</div>
    </div>
  `).join('');
}

function toggleCrop(id) {
  if (selectedCropIds.has(id)) selectedCropIds.delete(id);
  else selectedCropIds.add(id);
  const card = document.getElementById(`crop-card-${id}`);
  if (card) card.classList.toggle('selected');
}

function selectAllCrops() {
  const season = document.getElementById('knapsack-season').value;
  const crops = season ? getCropsBySeason(season) : CROPS_DATABASE;
  selectedCropIds = new Set(crops.map(c => c.id));
  renderCropSelection();
}

function runKnapsack() {
  const maxLand = parseFloat(document.getElementById('knapsack-land').value) || 10;
  const maxBudget = parseFloat(document.getElementById('knapsack-budget').value) || 200000;
  const maxWater = parseFloat(document.getElementById('knapsack-water').value) || 50000;

  const crops = selectedCropIds.size > 0
    ? CROPS_DATABASE.filter(c => selectedCropIds.has(c.id))
    : CROPS_DATABASE;

  if (crops.length === 0) {
    alert('Please select at least one crop!');
    return;
  }

  // Run algorithm
  const algoType = document.querySelector('.algo-tab.active')?.dataset.algo || '01';
  let result;

  if (algoType === '01') {
    result = knapsackCropSelector(crops, maxLand, maxBudget, maxWater);
    renderKnapsackResults(result, '0/1 Knapsack');
  } else {
    result = fractionalKnapsack(crops, maxLand, maxBudget);
    renderFractionalResults(result);
  }
}

function renderKnapsackResults(result, title) {
  const area = document.getElementById('knapsack-results');
  area.style.display = 'block';

  // Metrics
  document.getElementById('knapsack-metrics').innerHTML = `
    <div class="result-metric metric-green"><div class="metric-value">${formatCurrency(result.totalProfit)}</div><div class="metric-label">Total Profit</div></div>
    <div class="result-metric metric-gold"><div class="metric-value">${formatWeight(result.totalYield)}</div><div class="metric-label">Total Yield</div></div>
    <div class="result-metric metric-sky"><div class="metric-value">${result.selectedCrops.length}</div><div class="metric-label">Crops Selected</div></div>
    <div class="result-metric metric-orange"><div class="metric-value">${result.totalLand} acres</div><div class="metric-label">Land Used</div></div>
  `;

  // Selected crops table
  const tableHTML = result.selectedCrops.length > 0 ? `
    <table style="width:100%; border-collapse:collapse; margin-top:1rem;">
      <thead><tr style="border-bottom:1px solid var(--border-subtle);">
        <th style="text-align:left;padding:8px;color:var(--text-secondary);font-size:0.8rem;">Crop</th>
        <th style="text-align:right;padding:8px;color:var(--text-secondary);font-size:0.8rem;">Acres</th>
        <th style="text-align:right;padding:8px;color:var(--text-secondary);font-size:0.8rem;">Yield</th>
        <th style="text-align:right;padding:8px;color:var(--text-secondary);font-size:0.8rem;">Profit</th>
      </tr></thead>
      <tbody>${result.selectedCrops.map(c => `
        <tr style="border-bottom:1px solid rgba(255,255,255,0.03);">
          <td style="padding:8px;font-size:0.9rem;">${c.emoji} ${c.name}</td>
          <td style="text-align:right;padding:8px;font-size:0.9rem;">${c.allocatedAcres}</td>
          <td style="text-align:right;padding:8px;font-size:0.9rem;">${formatWeight(c.expectedYield)}</td>
          <td style="text-align:right;padding:8px;font-size:0.9rem;color:var(--green-400);">${formatCurrency(c.expectedProfit)}</td>
        </tr>`).join('')}
      </tbody>
    </table>` : '<p style="color:var(--text-muted);text-align:center;padding:2rem;">No profitable crops found with given constraints.</p>';

  document.getElementById('knapsack-table').innerHTML = tableHTML;

  // Pie chart
  if (result.selectedCrops.length > 0) {
    chartEngine.drawPieChart('knapsack-pie', result.selectedCrops.map(c => ({
      label: c.name.split(' ')[0], value: c.expectedProfit, color: c.color, emoji: c.emoji
    })), 'Profit Distribution');
  }

  // DP Table
  if (result.trace.dpTable.length > 0) {
    chartEngine.drawDPTable('knapsack-dp-table', result.trace.dpTable,
      result.trace.dpCropLabels, result.trace.dpLandLabels, 'Dynamic Programming Table');
  }

  // Trace
  renderTrace('knapsack-trace', result.trace);
}

function renderFractionalResults(result) {
  const area = document.getElementById('knapsack-results');
  area.style.display = 'block';

  document.getElementById('knapsack-metrics').innerHTML = `
    <div class="result-metric metric-green"><div class="metric-value">${formatCurrency(result.totalProfit)}</div><div class="metric-label">Total Profit</div></div>
    <div class="result-metric metric-gold"><div class="metric-value">${formatWeight(result.totalYield)}</div><div class="metric-label">Total Yield</div></div>
    <div class="result-metric metric-sky"><div class="metric-value">${result.allocations.length}</div><div class="metric-label">Crops Allocated</div></div>
    <div class="result-metric metric-orange"><div class="metric-value">${result.landUsed} acres</div><div class="metric-label">Land Used</div></div>
  `;

  const tableHTML = `
    <table style="width:100%;border-collapse:collapse;margin-top:1rem;">
      <thead><tr style="border-bottom:1px solid var(--border-subtle);">
        <th style="text-align:left;padding:8px;color:var(--text-secondary);font-size:0.8rem;">Crop</th>
        <th style="text-align:right;padding:8px;color:var(--text-secondary);font-size:0.8rem;">Acres</th>
        <th style="text-align:right;padding:8px;color:var(--text-secondary);font-size:0.8rem;">Yield</th>
        <th style="text-align:right;padding:8px;color:var(--text-secondary);font-size:0.8rem;">Profit</th>
      </tr></thead>
      <tbody>${result.allocations.map(c => `
        <tr style="border-bottom:1px solid rgba(255,255,255,0.03);">
          <td style="padding:8px;font-size:0.9rem;">${c.emoji} ${c.name} ${c.isFractional ? '<span style="color:var(--gold-400);font-size:0.7rem;">PARTIAL</span>' : ''}</td>
          <td style="text-align:right;padding:8px;">${c.allocatedAcres}</td>
          <td style="text-align:right;padding:8px;">${formatWeight(c.expectedYield)}</td>
          <td style="text-align:right;padding:8px;color:var(--green-400);">${formatCurrency(c.expectedProfit)}</td>
        </tr>`).join('')}
      </tbody>
    </table>`;
  document.getElementById('knapsack-table').innerHTML = tableHTML;

  if (result.allocations.length > 0) {
    chartEngine.drawPieChart('knapsack-pie', result.allocations.map(c => ({
      label: c.name.split(' ')[0], value: c.allocatedAcres, color: c.color, emoji: c.emoji
    })), 'Land Allocation');

    chartEngine.drawBarChart('knapsack-dp-table', result.allocations.map(c => ({
      label: c.name.split('(')[0].trim(), value: c.expectedProfit, color: c.color
    })), 'Profit per Crop', 'Profit (₹)');
  }

  renderTrace('knapsack-trace', result.trace);
}

// =================== SCHEDULER SECTION ===================
function initSchedulerSection() {
  document.getElementById('scheduler-plots').value = 3;
}

function runScheduler() {
  const numPlots = parseInt(document.getElementById('scheduler-plots').value) || 3;
  const season = document.getElementById('scheduler-season').value;
  const crops = season ? getCropsBySeason(season) : CROPS_DATABASE;

  const result = greedySeasonScheduler(crops, numPlots);
  renderSchedulerResults(result);
}

function renderSchedulerResults(result) {
  const area = document.getElementById('scheduler-results');
  area.style.display = 'block';

  document.getElementById('scheduler-metrics').innerHTML = `
    <div class="result-metric metric-green"><div class="metric-value">${result.totalCrops}</div><div class="metric-label">Crops Scheduled</div></div>
    <div class="result-metric metric-gold"><div class="metric-value">${formatCurrency(result.totalProfit)}</div><div class="metric-label">Total Profit</div></div>
    <div class="result-metric metric-sky"><div class="metric-value">${result.plots.length}</div><div class="metric-label">Plots Used</div></div>
    <div class="result-metric metric-orange"><div class="metric-value">${result.rejected.length}</div><div class="metric-label">Rejected</div></div>
  `;

  // Gantt chart
  chartEngine.drawGanttChart('scheduler-gantt', result.plots, result.months, result.monthStarts);

  // Scheduled crops list
  let html = '<div style="margin-top:1rem;">';
  result.plots.forEach(plot => {
    html += `<div style="margin-bottom:0.8rem;"><strong style="color:var(--green-400);">${plot.plotLabel}</strong>: `;
    html += plot.crops.map(c => `<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 10px;background:${c.color}22;border:1px solid ${c.color}44;border-radius:12px;margin:2px;font-size:0.8rem;">${c.emoji} ${c.name}</span>`).join('');
    html += '</div>';
  });
  if (result.rejected.length > 0) {
    html += `<div style="margin-top:0.8rem;color:var(--text-muted);"><strong>Rejected:</strong> ${result.rejected.map(c => c.emoji + ' ' + c.name).join(', ')}</div>`;
  }
  html += '</div>';
  document.getElementById('scheduler-list').innerHTML = html;

  renderTrace('scheduler-trace', result.trace);
}

// =================== ROTATION SECTION ===================
function initRotationSection() {
  const select = document.getElementById('rotation-start');
  select.innerHTML = '<option value="">Select starting crop...</option>' +
    CROPS_DATABASE.map(c => `<option value="${c.id}">${c.emoji} ${c.name}</option>`).join('');
  document.getElementById('rotation-depth').value = 4;

  // Draw initial graph
  setTimeout(() => {
    const { nodes, edges } = buildCropGraph(CROPS_DATABASE);
    chartEngine.drawGraph('rotation-graph', nodes, edges, null);
  }, 300);
}

function runRotation() {
  const startId = parseInt(document.getElementById('rotation-start').value);
  const maxDepth = parseInt(document.getElementById('rotation-depth').value) || 4;
  const method = document.querySelector('.rotation-tab.active')?.dataset.method || 'bfs';

  if (!startId) { alert('Please select a starting crop!'); return; }

  const { graph, nodes, edges } = buildCropGraph(CROPS_DATABASE);

  let result;
  if (method === 'bfs') {
    result = bfsCropRotation(graph, startId, maxDepth);
  } else {
    result = dfsCropRotation(graph, startId, maxDepth);
  }

  renderRotationResults(result, nodes, edges, method);
}

function renderRotationResults(result, nodes, edges, method) {
  const area = document.getElementById('rotation-results');
  area.style.display = 'block';

  const bestPath = method === 'bfs'
    ? result.bestRotation
    : result.bestPath;

  if (bestPath) {
    const crops = bestPath.crops || bestPath.path?.map(id => getCropById(id)) || [];
    const pathIds = bestPath.path || [];

    // Rotation path visualization
    let pathHTML = '<div class="rotation-path">';
    crops.forEach((crop, i) => {
      pathHTML += `<div class="rotation-node">
        <div class="emoji">${crop.emoji}</div>
        <div class="name">${crop.name.split(' ')[0]}</div>
      </div>`;
      if (i < crops.length - 1) pathHTML += '<div class="rotation-arrow">→</div>';
    });
    pathHTML += '</div>';
    document.getElementById('rotation-path-display').innerHTML = pathHTML;

    // Metrics
    const totalProfit = crops.reduce((s, c) => s + c.profitPerAcre, 0);
    const totalDays = crops.reduce((s, c) => s + c.growingDays, 0);
    document.getElementById('rotation-metrics').innerHTML = `
      <div class="result-metric metric-green"><div class="metric-value">${crops.length}</div><div class="metric-label">Seasons</div></div>
      <div class="result-metric metric-gold"><div class="metric-value">${formatCurrency(totalProfit)}</div><div class="metric-label">Total Profit</div></div>
      <div class="result-metric metric-sky"><div class="metric-value">${totalDays} days</div><div class="metric-label">Total Growing</div></div>
      <div class="result-metric metric-orange"><div class="metric-value">${bestPath.type || method.toUpperCase()}</div><div class="metric-label">Path Type</div></div>
    `;

    // Soil health
    const health = analyzeSoilHealth(crops);
    const barColor = health.score >= 70 ? 'var(--green-400)' : health.score >= 40 ? 'var(--gold-400)' : 'var(--red-400)';
    document.getElementById('rotation-health').innerHTML = `
      <h4 style="margin-bottom:0.8rem;">🌱 Soil Health Analysis</h4>
      <div class="health-bar-container">
        <div class="health-bar-bg"><div class="health-bar-fill" style="width:${health.score}%;background:${barColor};"></div></div>
        <div class="health-bar-label"><span>${health.rating}</span><span>${health.score}/100</span></div>
      </div>
      <div class="health-factors">${health.factors.map(f => `<div class="health-factor">${f}</div>`).join('')}</div>
    `;

    // Update graph with highlighted path
    chartEngine.drawGraph('rotation-graph', nodes, edges, pathIds);
  } else {
    document.getElementById('rotation-path-display').innerHTML = '<p style="color:var(--text-muted);padding:1rem;">No valid rotation found. Try a different starting crop or increase max seasons.</p>';
    document.getElementById('rotation-metrics').innerHTML = '';
    document.getElementById('rotation-health').innerHTML = '';
  }

  // All paths
  const allPaths = method === 'bfs' ? result.allPaths : result.paths;
  if (allPaths && allPaths.length > 1) {
    let html = '<h4 style="margin:1rem 0 0.5rem;">All Paths Found (' + allPaths.length + ')</h4>';
    allPaths.slice(0, 5).forEach((p, i) => {
      const pathCrops = p.crops || p.path.map(id => getCropById(id));
      const profit = pathCrops.reduce((s, c) => s + c.profitPerAcre, 0);
      html += `<div style="padding:6px 0;font-size:0.85rem;color:var(--text-secondary);border-bottom:1px solid rgba(255,255,255,0.03);">
        <strong>#${i + 1}</strong> ${pathCrops.map(c => c.emoji).join(' → ')} 
        <span style="color:var(--green-400);margin-left:8px;">${formatCurrency(profit)}</span>
      </div>`;
    });
    document.getElementById('rotation-all-paths').innerHTML = html;
  }

  renderTrace('rotation-trace', result.trace);
}

function setRotationMethod(btn, method) {
  document.querySelectorAll('.rotation-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
}

function setAlgoType(btn, type) {
  document.querySelectorAll('.algo-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
}

// =================== TRACE RENDERER ===================
function renderTrace(containerId, trace) {
  const container = document.getElementById(containerId);
  if (!container || !trace) return;

  let html = `
    <div class="card-header">
      <h4>📋 Algorithm Trace — ${trace.algorithm}</h4>
      <span class="complexity-badge">${trace.complexity}</span>
    </div>
    <div class="trace-container">
  `;

  const steps = trace.steps.slice(0, 30); // Limit displayed steps
  steps.forEach(step => {
    const isHighlight = step.accepted === true || step.isCycle || step.isLeaf;
    html += `
      <div class="trace-step ${isHighlight ? 'highlight' : ''}">
        <div class="trace-step-num">${step.step}</div>
        <div class="trace-step-content">
          <div class="trace-step-action">${step.action}</div>
          <div class="trace-step-detail">${step.detail}</div>
        </div>
      </div>
    `;
  });

  if (trace.steps.length > 30) {
    html += `<div style="text-align:center;padding:1rem;color:var(--text-muted);font-size:0.85rem;">... and ${trace.steps.length - 30} more steps</div>`;
  }

  html += '</div>';
  container.innerHTML = html;
}
