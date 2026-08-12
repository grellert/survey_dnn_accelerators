(() => {
  const root = document.getElementById('bibliography');
  const years = [...new Set(window.WORKS.map(work => work.year))].sort();
  years.forEach(year => {
    const section = document.createElement('section');
    section.className = 'bibliography-year';
    const works = window.WORKS.filter(work => work.year === year);
    section.innerHTML = `<h2>${year}</h2><ol>${works.map(work => `<li><strong>${work.displayAuthors}.</strong> “${work.title}.” <em>${work.venue}</em>. ${work.doi ? `<a href="https://doi.org/${work.doi}" target="_blank" rel="noopener">DOI ↗</a>` : ''}</li>`).join('')}</ol>`;
    root.appendChild(section);
  });
})();
