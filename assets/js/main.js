(function() {
	'use strict';

	const manifestUrl = './news/index.json';
	const gridEl = document.getElementById('articlesGrid');
	const chipsEl = document.getElementById('categoryChips');

	/**
	 * Format date to Russian locale
	 */
	function formatDate(isoStr) {
		try {
			const d = new Date(isoStr);
			return d.toLocaleDateString('ru-RU', { year: 'numeric', month: 'long', day: 'numeric' });
		} catch (e) {
			return isoStr;
		}
	}

	function createSmallBanner() {
		const a = document.createElement('a');
		a.href = 'https://alfabank.ru/?ref=YOUR_CODE';
		a.target = '_blank';
		a.rel = 'nofollow noopener';
		a.className = 'small-banner';
		a.innerHTML = '<img src="images/ad-small.png" alt="Альфа‑Банк — Кэшбэк до 10% — оформить онлайн">';
		return a;
	}

	function renderCard(article) {
		const link = document.createElement('a');
		link.href = `article.html?id=${encodeURIComponent(article._id)}`;
		link.setAttribute('aria-label', article.title);

		const card = document.createElement('article');
		card.className = 'article-card';

		const body = document.createElement('div');
		body.className = 'article-card__body';

		const cat = document.createElement('div');
		cat.className = 'article-card__category';
		cat.textContent = article.category;

		const h3 = document.createElement('h3');
		h3.className = 'article-card__title';
		h3.textContent = article.title;

		const sub = document.createElement('p');
		sub.className = 'article-card__subtitle';
		sub.textContent = article.subtitle;

		const meta = document.createElement('div');
		meta.className = 'article-card__meta';
		meta.textContent = formatDate(article.date);

		body.appendChild(cat);
		body.appendChild(h3);
		body.appendChild(sub);
		body.appendChild(meta);

		link.appendChild(body);
		card.appendChild(link);
		return card;
	}

	function renderChips(categories) {
		chipsEl.innerHTML = '';
		const allChip = document.createElement('button');
		allChip.type = 'button';
		allChip.className = 'filter-chip';
		allChip.textContent = 'Все';
		allChip.setAttribute('role', 'tab');
		allChip.setAttribute('aria-selected', 'true');
		allChip.dataset.value = '';
		chipsEl.appendChild(allChip);

		categories.forEach(cat => {
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'filter-chip';
			btn.textContent = cat;
			btn.setAttribute('role', 'tab');
			btn.setAttribute('aria-selected', 'false');
			btn.dataset.value = cat;
			chipsEl.appendChild(btn);
		});
	}

	function applyFilter(category, articles, bannerIndex = 4) {
		gridEl.innerHTML = '';
		let rendered = 0;
		articles.forEach((a, idx) => {
			if (category && a.category !== category) return;
			if (rendered === bannerIndex) {
				gridEl.appendChild(createSmallBanner());
			}
			gridEl.appendChild(renderCard(a));
			rendered++;
		});
		if (!rendered) {
			const empty = document.createElement('div');
			empty.style.gridColumn = '1 / -1';
			empty.style.color = '#9aa3ad';
			empty.textContent = 'Нет статей в выбранной категории.';
			gridEl.appendChild(empty);
		}
	}

	function uniqueSortedCategories(articles) {
		return Array.from(new Set(articles.map(a => a.category))).sort((a, b) => a.localeCompare(b, 'ru'));
	}

	async function loadManifest() {
		const res = await fetch(manifestUrl, { cache: 'no-store' });
		if (!res.ok) throw new Error('Не удалось загрузить манифест новостей');
		return res.json();
	}

	async function loadArticle(file) {
		const res = await fetch(`./news/${file}`, { cache: 'no-store' });
		if (!res.ok) throw new Error(`Не удалось загрузить статью ${file}`);
		const json = await res.json();
		json._id = file.replace(/\.json$/i, '');
		return json;
	}

	function wireFilterInteractions(articles) {
		chipsEl.addEventListener('click', (e) => {
			const btn = e.target.closest('button.filter-chip');
			if (!btn) return;
			chipsEl.querySelectorAll('.filter-chip').forEach(b => b.setAttribute('aria-selected', 'false'));
			btn.setAttribute('aria-selected', 'true');
			applyFilter(btn.dataset.value || '', articles);
		});
	}

	(async function init() {
		try {
			const files = await loadManifest();
			const loaded = await Promise.all(files.map(loadArticle));
			const sorted = loaded.sort((a, b) => new Date(b.date) - new Date(a.date));
			renderChips(uniqueSortedCategories(sorted));
			applyFilter('', sorted);
			wireFilterInteractions(sorted);
		} catch (err) {
			console.error(err);
			gridEl.innerHTML = '<div style="grid-column:1/-1;color:#9aa3ad">Ошибка загрузки данных. Попробуйте обновить страницу.</div>';
		}
	})();
})();