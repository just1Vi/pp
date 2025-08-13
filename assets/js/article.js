(function() {
	'use strict';

	const root = document.getElementById('articleRoot');

	function getParam(name) {
		const u = new URL(location.href);
		return u.searchParams.get(name);
	}

	function formatDate(isoStr) {
		try {
			const d = new Date(isoStr);
			return d.toLocaleDateString('ru-RU', { year: 'numeric', month: 'long', day: 'numeric' });
		} catch (e) {
			return isoStr;
		}
	}

	function inlineBanner() {
		const a = document.createElement('a');
		a.href = 'https://alfabank.ru/?ref=YOUR_CODE';
		a.target = '_blank';
		a.rel = 'nofollow noopener';
		a.className = 'article-inline-ad';
		a.innerHTML = '<img src="images/ad-article.png" alt="Альфа‑Банк — Карта с повышенным кэшбэком — оформить">';
		return a;
	}

	async function loadArticleById(id) {
		const res = await fetch(`./news/${id}.json`, { cache: 'no-store' });
		if (!res.ok) throw new Error('Статья не найдена');
		const json = await res.json();
		json._id = id;
		return json;
	}

	function renderArticle(a) {
		const wrap = document.createElement('article');

		const head = document.createElement('div');
		head.className = 'article-head';
		const cat = document.createElement('div'); cat.className = 'article-category'; cat.textContent = a.category;
		const h1 = document.createElement('h1'); h1.className = 'article-title'; h1.textContent = a.title;
		const sub = document.createElement('p'); sub.className = 'article-subtitle'; sub.textContent = a.subtitle;
		const meta = document.createElement('div'); meta.className = 'article-meta'; meta.textContent = formatDate(a.date);
		head.appendChild(cat); head.appendChild(h1); head.appendChild(sub); head.appendChild(meta);

		const content = document.createElement('div');
		content.className = 'article-content';

		a.content.forEach((p, idx) => {
			if (idx === 2) content.appendChild(inlineBanner());
			const el = document.createElement('p');
			el.textContent = p;
			content.appendChild(el);
		});

		wrap.appendChild(head);
		wrap.appendChild(content);
		root.appendChild(wrap);
		document.title = `${a.title} — Правильное питание`;
	}

	(async function init() {
		const id = getParam('id');
		if (!id) {
			root.innerHTML = '<div style="color:#9aa3ad">Не указан идентификатор статьи.</div>';
			return;
		}
		try {
			const a = await loadArticleById(id);
			renderArticle(a);
		} catch (err) {
			console.error(err);
			root.innerHTML = '<div style="color:#9aa3ad">Статья не найдена или не может быть загружена.</div>';
		}
	})();
})();