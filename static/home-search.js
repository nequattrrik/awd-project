(function () {
  const form = document.querySelector('.search-panel');
  const grid = document.querySelector('#programmes-grid');
  const status = document.querySelector('#search-status');

  if (!form || !grid || !status) {
    return;
  }

  const escapeHtml = (value) =>
    value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');

  const renderCards = (programmes) => {
    if (!programmes.length) {
      grid.innerHTML = '<p>No programmes found for your search. Try a different keyword or level.</p>';
      return;
    }

    grid.innerHTML = programmes
      .map((programme) => `
        <article class="card">
          ${programme.image_url ? `<img src="${escapeHtml(programme.image_url)}" alt="${escapeHtml(programme.title)}" class="card-img" />` : ''}
          <h2>${escapeHtml(programme.title)}</h2>
          <p><strong>Level:</strong> ${escapeHtml(programme.level)}</p>
          <p>${escapeHtml((programme.description || '').slice(0, 120))}...</p>
          <a href="/programmes/${programme.id}">View programme</a>
        </article>
      `)
      .join('');
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const q = String(formData.get('q') || '').trim();
    const level = String(formData.get('level') || '').trim();
    const params = new URLSearchParams();

    if (q) params.set('q', q);
    if (level) params.set('level', level);

    const url = `/api/programmes${params.toString() ? `?${params.toString()}` : ''}`;

    try {
      const response = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('Request failed');
      const payload = await response.json();

      renderCards(payload.programmes || []);

      if (q || level) {
        status.textContent = `Showing ${payload.count || 0} result(s) for your current filter.`;
      } else {
        status.textContent = '';
      }

      const newUrl = `/${params.toString() ? `?${params.toString()}` : ''}`;
      window.history.replaceState({}, '', newUrl);
    } catch {
      status.textContent = 'Live search is temporarily unavailable. Showing server-rendered results.';
    }
  });
})();
