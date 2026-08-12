(() => {
  const timeline = document.getElementById('timeline');
  const svg = document.getElementById('connections');
  const details = document.getElementById('details');
  const papers = window.WORKS.map((paper, id) => ({ ...paper, id }));

  const edgePattern = /mobile|edge|embedded|iot|sensor|vision|acoustic|wearable|hearing|segmentation|human activity|always-on|ultra-low|low-power|tinyvers|srnpu|ecnn|hmd|autonomous vehicle/i;
  const category = paper => edgePattern.test(`${paper.label} ${paper.title}`) ? 'edge' : 'hpc';
  const years = [...new Set(papers.map(paper => paper.year))].sort();

  const lineageSpecs = [
    ['Cambricon ISA', 'Cambricon-X', 'Cambricon family: general ISA → sparse specialization', 'direct', true],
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
  const lineages = lineageSpecs.map(([from, to, note, type, sameRight]) => ({ from: find(from), to: find(to), note, type, sameRight })).filter(item => item.from && item.to);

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
      button.innerHTML = `<strong>${paper.label}</strong><small>${paper.firstAuthor}, et al.</small>`;
      button.addEventListener('click', () => selectPaper(paper));
      button.addEventListener('mouseenter', () => selectPaper(paper, false));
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
    details.innerHTML = `<h3>${paper.firstAuthor}, et al. (${paper.year})</h3><p>${paper.title}</p><p class="meta">${paper.venue || 'Venue not recorded in the source dataset'}</p>${doi}${relations.length ? `<ul class="relations">${relations.map(note => `<li>${note}</li>`).join('')}</ul>` : ''}`;
  }

  function drawConnections() {
    svg.querySelectorAll('.edge').forEach(node => node.remove());
    const canvasRect = timeline.getBoundingClientRect();
    svg.setAttribute('width', timeline.scrollWidth);
    svg.setAttribute('height', timeline.scrollHeight);
    lineages.forEach(item => {
      const a = document.getElementById(`paper-${item.from.id}`).getBoundingClientRect();
      const b = document.getElementById(`paper-${item.to.id}`).getBoundingClientRect();
      const x1 = a.right - canvasRect.left;
      const y1 = a.top - canvasRect.top + a.height / 2;
      const x2 = (item.sameRight ? b.right : b.left) - canvasRect.left;
      const y2 = b.top - canvasRect.top + b.height / 2;
      let d;
      if (item.sameRight) {
        const bend = Math.max(x1, x2) + 28;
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

