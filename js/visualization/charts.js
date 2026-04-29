// ============================================================
// Farming Planner — Canvas Visualization Engine
// Charts, DP tables, Gantt charts, and Graph rendering
// ============================================================

class ChartEngine {
  constructor() {
    this.animationFrames = [];
  }

  /**
   * Create a canvas element with proper DPI scaling
   */
  createCanvas(container, width, height) {
    const canvas = document.createElement('canvas');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    container.innerHTML = '';
    container.appendChild(canvas);
    return { canvas, ctx, width, height };
  }

  /**
   * Animated Pie Chart
   */
  drawPieChart(containerId, data, title) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const { ctx, width, height } = this.createCanvas(container, 380, 380);

    const centerX = width / 2;
    const centerY = height / 2 + 10;
    const radius = 120;
    const total = data.reduce((s, d) => s + d.value, 0);

    // Title
    ctx.fillStyle = '#e0e0e0';
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, centerX, 25);

    let currentAngle = -Math.PI / 2;

    data.forEach((item, i) => {
      const sliceAngle = (item.value / total) * 2 * Math.PI;
      
      // Draw slice
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = item.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label
      const labelAngle = currentAngle + sliceAngle / 2;
      const labelX = centerX + (radius + 35) * Math.cos(labelAngle);
      const labelY = centerY + (radius + 35) * Math.sin(labelAngle);
      const pct = ((item.value / total) * 100).toFixed(1);

      ctx.fillStyle = '#ccc';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = labelX > centerX ? 'left' : 'right';
      ctx.fillText(`${item.emoji || ''} ${item.label}`, labelX, labelY - 6);
      ctx.fillStyle = '#999';
      ctx.font = '10px Inter, sans-serif';
      ctx.fillText(`${pct}%`, labelX, labelY + 8);

      currentAngle += sliceAngle;
    });
  }

  /**
   * Animated Bar Chart
   */
  drawBarChart(containerId, data, title, yLabel = 'Value') {
    const container = document.getElementById(containerId);
    if (!container) return;
    const { ctx, width, height } = this.createCanvas(container, 500, 320);

    const padding = { top: 40, right: 20, bottom: 60, left: 70 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;
    const barWidth = Math.min(40, (chartW / data.length) * 0.7);
    const gap = (chartW - barWidth * data.length) / (data.length + 1);
    const maxVal = Math.max(...data.map(d => d.value)) * 1.1;

    // Title
    ctx.fillStyle = '#e0e0e0';
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, width / 2, 25);

    // Y-axis label
    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#999';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();

    // Grid lines
    const gridLines = 5;
    for (let i = 0; i <= gridLines; i++) {
      const y = padding.top + (chartH / gridLines) * i;
      const val = maxVal - (maxVal / gridLines) * i;
      
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      ctx.fillStyle = '#666';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val.toFixed(0), padding.left - 8, y + 4);
    }

    // Bars
    data.forEach((item, i) => {
      const x = padding.left + gap + i * (barWidth + gap);
      const barH = (item.value / maxVal) * chartH;
      const y = padding.top + chartH - barH;

      // Bar gradient
      const grad = ctx.createLinearGradient(x, y, x, y + barH);
      grad.addColorStop(0, item.color);
      grad.addColorStop(1, item.color + '88');
      ctx.fillStyle = grad;

      // Rounded top
      const r = Math.min(6, barWidth / 2);
      ctx.beginPath();
      ctx.moveTo(x, y + barH);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.lineTo(x + barWidth - r, y);
      ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + r);
      ctx.lineTo(x + barWidth, y + barH);
      ctx.closePath();
      ctx.fill();

      // Label
      ctx.fillStyle = '#ccc';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.save();
      ctx.translate(x + barWidth / 2, height - padding.bottom + 14);
      ctx.rotate(-0.4);
      ctx.fillText(item.label, 0, 0);
      ctx.restore();

      // Value on top
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.value >= 1000 ? (item.value / 1000).toFixed(1) + 'k' : item.value, x + barWidth / 2, y - 8);
    });
  }

  /**
   * DP Table Visualization
   */
  drawDPTable(containerId, dpTable, rowLabels, colLabels, title) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const cellSize = 52;
    const labelWidth = 110;
    const labelHeight = 35;
    const cols = colLabels.length;
    const rows = rowLabels.length;
    const totalW = labelWidth + cols * cellSize + 20;
    const totalH = labelHeight + rows * cellSize + 20;

    const { ctx, width, height } = this.createCanvas(container, Math.min(totalW, 700), Math.min(totalH, 500));

    // Title
    ctx.fillStyle = '#e0e0e0';
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title || 'DP Table', width / 2, 16);

    const offsetX = 10;
    const offsetY = 25;

    // Column headers (land units)
    ctx.fillStyle = '#81C784';
    ctx.font = 'bold 10px Inter, sans-serif';
    ctx.textAlign = 'center';
    for (let j = 0; j < cols && j * cellSize + labelWidth < width - 20; j++) {
      ctx.fillText(colLabels[j] + 'ac', offsetX + labelWidth + j * cellSize + cellSize / 2, offsetY + labelHeight - 8);
    }

    // Row headers and cells
    const visibleCols = Math.min(cols, Math.floor((width - labelWidth - 30) / cellSize));
    for (let i = 0; i < rows && i * cellSize + labelHeight + offsetY < height - 10; i++) {
      // Row label
      ctx.fillStyle = '#FFD54F';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'right';
      const label = rowLabels[i].length > 14 ? rowLabels[i].substring(0, 14) : rowLabels[i];
      ctx.fillText(label, offsetX + labelWidth - 8, offsetY + labelHeight + i * cellSize + cellSize / 2 + 4);

      for (let j = 0; j < visibleCols; j++) {
        const x = offsetX + labelWidth + j * cellSize;
        const y = offsetY + labelHeight + i * cellSize;
        const val = dpTable[i] && dpTable[i][j] !== undefined ? dpTable[i][j] : 0;

        // Cell background
        const intensity = val > 0 ? Math.min(0.6, val / (dpTable[rows - 1]?.[visibleCols - 1] || 1) * 0.6) : 0;
        ctx.fillStyle = val > 0 ? `rgba(76, 175, 80, ${intensity + 0.1})` : 'rgba(255,255,255,0.03)';
        ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);

        // Cell border
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cellSize, cellSize);

        // Cell value
        ctx.fillStyle = val > 0 ? '#fff' : '#555';
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'center';
        const displayVal = val >= 10000 ? (val / 1000).toFixed(0) + 'k' : val;
        ctx.fillText(displayVal, x + cellSize / 2, y + cellSize / 2 + 4);
      }
    }
  }

  /**
   * Gantt Chart for Season Scheduling
   */
  drawGanttChart(containerId, plotsData, months, monthStarts) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const plotHeight = 50;
    const padding = { top: 50, right: 20, bottom: 30, left: 70 };
    const totalH = padding.top + padding.bottom + plotsData.length * (plotHeight + 15) + 10;
    const totalW = 700;

    const { ctx, width, height } = this.createCanvas(container, totalW, Math.max(totalH, 200));
    const chartW = width - padding.left - padding.right;

    // Title
    ctx.fillStyle = '#e0e0e0';
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Annual Crop Calendar', width / 2, 22);

    // Month headers
    months.forEach((month, i) => {
      const x = padding.left + (monthStarts[i] / 365) * chartW;
      const nextX = i < 11 ? padding.left + (monthStarts[i + 1] / 365) * chartW : padding.left + chartW;

      // Month divider
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, padding.top - 5);
      ctx.lineTo(x, height - padding.bottom);
      ctx.stroke();

      // Month label
      ctx.fillStyle = '#999';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(month, (x + nextX) / 2, padding.top - 10);
    });

    // Season backgrounds
    const seasons = [
      { name: 'Zaid', start: 60, end: 152, color: 'rgba(255, 152, 0, 0.06)' },
      { name: 'Kharif', start: 152, end: 305, color: 'rgba(76, 175, 80, 0.06)' },
      { name: 'Rabi', start: 305, end: 425, color: 'rgba(33, 150, 243, 0.06)' },
    ];

    seasons.forEach(s => {
      const x = padding.left + (s.start / 365) * chartW;
      const w = ((Math.min(s.end, 365) - s.start) / 365) * chartW;
      ctx.fillStyle = s.color;
      ctx.fillRect(x, padding.top, w, height - padding.top - padding.bottom);
    });

    // Plot rows
    plotsData.forEach((plot, pi) => {
      const y = padding.top + pi * (plotHeight + 15) + 10;

      // Plot label
      ctx.fillStyle = '#aaa';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(plot.plotLabel, padding.left - 10, y + plotHeight / 2 + 4);

      // Row background
      ctx.fillStyle = 'rgba(255,255,255,0.02)';
      ctx.fillRect(padding.left, y, chartW, plotHeight);
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.strokeRect(padding.left, y, chartW, plotHeight);

      // Crop blocks
      plot.crops.forEach(crop => {
        const x = padding.left + (crop.startDay / 365) * chartW;
        const w = (crop.duration / 365) * chartW;
        const blockY = y + 5;
        const blockH = plotHeight - 10;

        // Crop block with gradient
        const grad = ctx.createLinearGradient(x, blockY, x, blockY + blockH);
        grad.addColorStop(0, crop.color);
        grad.addColorStop(1, crop.color + 'AA');
        ctx.fillStyle = grad;

        // Rounded rect
        const r = 6;
        ctx.beginPath();
        ctx.moveTo(x + r, blockY);
        ctx.lineTo(x + w - r, blockY);
        ctx.quadraticCurveTo(x + w, blockY, x + w, blockY + r);
        ctx.lineTo(x + w, blockY + blockH - r);
        ctx.quadraticCurveTo(x + w, blockY + blockH, x + w - r, blockY + blockH);
        ctx.lineTo(x + r, blockY + blockH);
        ctx.quadraticCurveTo(x, blockY + blockH, x, blockY + blockH - r);
        ctx.lineTo(x, blockY + r);
        ctx.quadraticCurveTo(x, blockY, x + r, blockY);
        ctx.closePath();
        ctx.fill();

        // Crop name on block
        ctx.fillStyle = '#000';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        const displayText = w > 60 ? `${crop.emoji} ${crop.name}` : crop.emoji;
        ctx.fillText(displayText, x + w / 2, blockY + blockH / 2 + 4);
      });
    });
  }

  /**
   * Graph Visualization — Crop Rotation Network
   */
  drawGraph(containerId, nodes, edges, highlightPath) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const size = 500;
    const { ctx, width, height } = this.createCanvas(container, size, size);
    const centerX = width / 2;
    const centerY = height / 2;
    const graphRadius = 180;

    // Position nodes in a circle
    const nodePositions = {};
    nodes.forEach((node, i) => {
      const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
      nodePositions[node.id] = {
        x: centerX + graphRadius * Math.cos(angle),
        y: centerY + graphRadius * Math.sin(angle),
        ...node,
      };
    });

    // Draw edges
    edges.forEach(edge => {
      const from = nodePositions[edge.from];
      const to = nodePositions[edge.to];
      if (!from || !to) return;

      const isHighlighted = highlightPath && highlightPath.includes(edge.from) && highlightPath.includes(edge.to) &&
        Math.abs(highlightPath.indexOf(edge.from) - highlightPath.indexOf(edge.to)) === 1;

      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.strokeStyle = isHighlighted ? '#4CAF50' : 'rgba(255,255,255,0.1)';
      ctx.lineWidth = isHighlighted ? 3 : 1;
      ctx.stroke();

      // Arrow
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      const nx = dx / len;
      const ny = dy / len;
      const arrowX = to.x - nx * 22;
      const arrowY = to.y - ny * 22;
      const arrowSize = 8;

      ctx.beginPath();
      ctx.moveTo(arrowX, arrowY);
      ctx.lineTo(arrowX - arrowSize * nx + arrowSize * 0.5 * ny, arrowY - arrowSize * ny - arrowSize * 0.5 * nx);
      ctx.lineTo(arrowX - arrowSize * nx - arrowSize * 0.5 * ny, arrowY - arrowSize * ny + arrowSize * 0.5 * nx);
      ctx.closePath();
      ctx.fillStyle = isHighlighted ? '#4CAF50' : 'rgba(255,255,255,0.15)';
      ctx.fill();
    });

    // Draw nodes
    Object.values(nodePositions).forEach(node => {
      const isInPath = highlightPath && highlightPath.includes(node.id);
      const nodeRadius = 18;

      // Glow for highlighted
      if (isInPath) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, nodeRadius + 6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(76, 175, 80, 0.2)';
        ctx.fill();
      }

      // Node circle
      ctx.beginPath();
      ctx.arc(node.x, node.y, nodeRadius, 0, Math.PI * 2);
      ctx.fillStyle = isInPath ? node.color : 'rgba(40,40,40,0.9)';
      ctx.fill();
      ctx.strokeStyle = isInPath ? '#4CAF50' : node.color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Emoji
      ctx.fillStyle = isInPath ? '#000' : '#fff';
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(node.emoji, node.x, node.y + 5);

      // Label
      ctx.fillStyle = isInPath ? '#4CAF50' : '#aaa';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(node.label.split(' ')[0], node.x, node.y + nodeRadius + 14);
    });

    // Legend for highlighted path
    if (highlightPath && highlightPath.length > 0) {
      const pathText = highlightPath.map(id => nodePositions[id]?.emoji || '?').join(' → ');
      ctx.fillStyle = '#4CAF50';
      ctx.font = 'bold 13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Rotation: ' + pathText, centerX, height - 15);
    }
  }
}

// Global chart engine instance
const chartEngine = new ChartEngine();
