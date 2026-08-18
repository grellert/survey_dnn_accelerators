(() => {
  const timeline = document.getElementById('timeline');
  const svg = document.getElementById('connections');
  const details = document.getElementById('details');
  const hoverTip = document.getElementById('hover-tip');
  const papers = window.WORKS.map((paper, id) => ({ ...paper, id }));

  const techniqueMeta = [
    ['Dataflow & reuse', 'filled', 't1'], ['Sparsity & skipping', 'filled', 't2'],
    ['Compression & factorization', 'filled', 't3'], ['Precision & quantization', 'filled', 't4'],
    ['Memory & locality', 'filled', 't5'], ['Scale & parallelism', 'hollow', 't1'],
    ['Reconfigurability', 'hollow', 't2'], ['Training & adaptation', 'hollow', 't3'],
    ['Specialized workload', 'hollow', 't4'], ['HW/SW co-design', 'hollow', 't5']
  ];
  const techniqueStyle = new Map(techniqueMeta.map(([name, fill, color]) => [name, { fill, color }]));
  document.getElementById('technique-legend').innerHTML = techniqueMeta.map(([name, fill, color]) => `<span><i class="tech-dot ${fill} ${color}"></i>${name}</span>`).join('');

  const edgePattern = /mobile|edge|embedded|iot|sensor|vision|acoustic|wearable|hearing|segmentation|human activity|always-on|ultra-low|low-power|tinyvers|srnpu|ecnn|hmd|autonomous vehicle/i;
  const category = paper => edgePattern.test(`${paper.label} ${paper.title}`) ? 'edge' : 'hpc';
  const years = [...new Set(papers.map(paper => paper.year))].sort();
  timeline.style.setProperty('--year-count', years.length);

  const lineageSpecs = [
    ['Cambricon ISA', 'Cambricon-X', 'Cambricon family: general ISA → sparse specialization', 'direct', 'right-right'],
    ['Cambricon-X', 'Cambricon-S', 'Cambricon family: sparse support → software/hardware handling of irregularity', 'direct'],
    ['Cambricon-S', 'Cambricon-Q', 'Cambricon family: inference and sparsity broaden toward efficient training', 'continuation'],
    ['Eyeriss', 'Eyeriss v2', 'Direct successor: row-stationary CNN accelerator → flexible network and compressed sparse execution', 'direct'],
    ['BitBlade', 'BitBlade (silicon)', 'Architecture proposal → variable-precision silicon implementation', 'direct'],
    ['Simba', 'Simba silicon', 'Multi-chip-module architecture → fabricated 36-chiplet system', 'direct'],
    ['DSIP', 'Rescheduled dataflow', 'Scalable inference engine refined around rescheduled dataflow', 'continuation'],
    ['Stripes', 'Loom', 'Bit-serial weight precision → both weight and activation precision', 'continuation'],
    ['Loom', 'Laconic', 'Precision-scalable execution → exploitation of bit sparsity in values', 'continuation'],
    ['Cnvlutin', 'Bit-Pragmatic', 'Zero-valued activation elimination → useful activation-bit execution', 'continuation'],
    ['Bit-Pragmatic', 'Laconic', 'Bit-sparsity line extended to activations and weights', 'continuation'],
    ['DaDianNao', 'ShiDianNao', 'DianNao family: large-scale multi-chip compute → near-sensor vision specialization', 'continuation'],
    ['Diffy', 'TensorDash', 'Temporal similarity and computation avoidance → dynamic scheduling of sparse operands', 'continuation'],
    ['FACT', 'Ayaka', 'Transformer co-optimization → low-rank estimation and heterogeneous dataflow', 'continuation']
  ];

  const find = label => papers.find(paper => paper.label === label);
  const lineages = lineageSpecs.map(([from, to, note, type, routeOverride]) => {
    const source = find(from);
    const target = find(to);
    const route = routeOverride || (source && target && source.year === target.year ? 'left-left' : 'right-left');
    return { from: source, to: target, note, type, route };
  }).filter(item => item.from && item.to);

  years.forEach(year => {
    const column = document.createElement('section');
    column.className = 'year';
    column.innerHTML = `<h3>${year}</h3>`;
    papers.filter(paper => paper.year === year).sort((a, b) => category(a).localeCompare(category(b))).forEach(paper => {
      const kind = category(paper);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'paper';
      button.id = `paper-${paper.id}`;
      button.setAttribute('aria-pressed', 'false');
      button.style.setProperty('--category', `var(--${kind})`);
      const dots = (paper.techniques || []).map(name => techniqueDot(name)).join('');
      button.innerHTML = `<strong>${paper.label}</strong><small>${paper.firstAuthor}, et al.</small><span class="tech-dots">${dots}</span>`;
      button.addEventListener('click', () => selectPaper(paper));
      button.addEventListener('mouseenter', event => showHover(paper, event));
      button.addEventListener('mousemove', moveHover);
      button.addEventListener('mouseleave', hideHover);
      button.addEventListener('focus', () => selectPaper(paper, false));
      column.appendChild(button);
    });
    timeline.appendChild(column);
  });

  function selectPaper(paper, persist = true) {
    if (persist) {
      document.querySelectorAll('.paper').forEach(button => button.setAttribute('aria-pressed', 'false'));
      document.getElementById(`paper-${paper.id}`).setAttribute('aria-pressed', 'true');
    }
    const relations = lineages.filter(item => item.from === paper || item.to === paper).map(item => item.note);
    const doi = paper.doi ? `<a class="doi" href="https://doi.org/${paper.doi}" target="_blank" rel="noopener">Open DOI record ↗</a>` : '';
    details.className = `details ${category(paper)}`;
    const techniques = (paper.techniques || []).map(name => `<span>${techniqueDot(name)}${name}</span>`).join('');
    details.innerHTML = `<h3>${paper.firstAuthor}, et al. (${paper.year})</h3><p>${paper.title}</p><p class="meta">${paper.venue || 'Venue not recorded in the source dataset'}</p>${doi}<div class="detail-techniques">${techniques}</div>${relations.length ? `<ul class="relations">${relations.map(note => `<li>${note}</li>`).join('')}</ul>` : ''}`;
  }

  function techniqueDot(name) {
    const style = techniqueStyle.get(name) || { fill: 'filled', color: 't1' };
    return `<i class="tech-dot ${style.fill} ${style.color}" aria-hidden="true"></i>`;
  }

  function showHover(paper, event) {
    const relations = lineages.filter(item => item.from === paper || item.to === paper).map(item => item.note);
    hoverTip.innerHTML = `<strong>${paper.firstAuthor}, et al. (${paper.year})</strong><p>${paper.title}</p><p class="meta">${paper.venue || 'Venue not recorded'}</p><p class="tip-techniques">Techniques: ${(paper.techniques || []).join('; ')}</p>${relations.length ? `<p class="meta">${relations.join('<br>')}</p>` : ''}`;
    hoverTip.hidden = false;
    moveHover(event);
  }

  function moveHover(event) {
    if (hoverTip.hidden) return;
    const gap = 14;
    const width = hoverTip.offsetWidth;
    const height = hoverTip.offsetHeight;
    hoverTip.style.left = `${Math.max(8, Math.min(window.innerWidth - width - 8, event.clientX + gap))}px`;
    hoverTip.style.top = `${Math.max(8, Math.min(window.innerHeight - height - 8, event.clientY + gap))}px`;
  }

  function hideHover() { hoverTip.hidden = true; }

  function drawConnections() {
    svg.querySelectorAll('.edge').forEach(node => node.remove());
    const canvasRect = timeline.getBoundingClientRect();
    svg.setAttribute('width', timeline.scrollWidth);
    svg.setAttribute('height', timeline.scrollHeight);
    lineages.forEach(item => {
      const a = document.getElementById(`paper-${item.from.id}`).getBoundingClientRect();
      const b = document.getElementById(`paper-${item.to.id}`).getBoundingClientRect();
      const x1 = (item.route === 'left-left' ? a.left : a.right) - canvasRect.left;
      const y1 = a.top - canvasRect.top + a.height / 2;
      const x2 = (item.route === 'right-right' ? b.right : b.left) - canvasRect.left;
      const y2 = b.top - canvasRect.top + b.height / 2;
      let d;
      if (item.route === 'right-right') {
        const bend = Math.max(x1, x2) + 28;
        d = `M${x1},${y1} C${bend},${y1} ${bend},${y2} ${x2},${y2}`;
      } else if (item.route === 'left-left') {
        const bend = Math.min(x1, x2) - 28;
        d = `M${x1},${y1} C${bend},${y1} ${bend},${y2} ${x2},${y2}`;
      } else {
        const bend = Math.max(24, (x2 - x1) * .45);
        d = `M${x1},${y1} C${x1 + bend},${y1} ${x2 - bend},${y2} ${x2},${y2}`;
      }
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('class', `edge ${item.type}`);
      path.setAttribute('d', d);
      svg.appendChild(path);
    });
  }

  new ResizeObserver(drawConnections).observe(timeline);
  requestAnimationFrame(drawConnections);
})();
