window.addEventListener('DOMContentLoaded', function() {
    const mainCategories = document.querySelectorAll('.main-category');

    function getCategoryText(cat) {
        return cat.textContent.replace(/^[▼▶]\s*/, '').trim();
    }

    function setCategoryState(cat, nextElements, expanded) {
        cat.classList.toggle('active', expanded);
        cat.textContent = `${expanded ? '▼' : '▶'} ${getCategoryText(cat)}`;
        nextElements.forEach(el => {
            el.style.display = expanded ? 'block' : 'none';
        });
    }

    mainCategories.forEach(cat => {
        const nextElements = [];
        let nextEl = cat.nextElementSibling;
        while (nextEl && !nextEl.classList.contains('main-category')) {
            nextElements.push(nextEl);
            nextEl = nextEl.nextElementSibling;
        }
        const isActive = cat.classList.contains('active');
        setCategoryState(cat, nextElements, isActive);

        cat.addEventListener('click', function() {
            const isExpanded = nextElements.some(el => el.style.display !== 'none');
            setCategoryState(cat, nextElements, !isExpanded);
        });
    });

    document.querySelectorAll('.sub-content li a').forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (!href || !href.startsWith('#')) return;
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
});
