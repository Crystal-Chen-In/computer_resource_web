document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('feedbackForm');
    const resultEl = document.getElementById('feedbackResult');
    if (!form || !resultEl) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const message = form.message.value.trim();
        if (!message) {
            resultEl.style.color = '#cc0000';
            resultEl.textContent = '请填写反馈内容。';
            return;
        }
        const feedback = {
            id: Date.now(),
            name: form.name.value.trim(),
            email: form.email.value.trim(),
            category: form.category.value,
            rating: form.rating.value,
            message,
            createdAt: new Date().toISOString()
        };
        const key = 'site_feedbacks_v1';
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        existing.push(feedback);
        localStorage.setItem(key, JSON.stringify(existing));
        resultEl.style.color = '#006600';
        resultEl.textContent = '感谢你的反馈，内容已保存在本地浏览器。';
        form.reset();
    });
});
