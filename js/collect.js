document.addEventListener('DOMContentLoaded', function() {
    const listEl = document.getElementById('collectionList');
    if (!listEl) return;

    const bookmarks = JSON.parse(localStorage.getItem('site_discuss_bookmarks_v1') || '[]').map(String);
    const sources = [
        {
            key: 'site_discuss_posts_v1',
            label: '学习问题交流',
            url: './discuss_question.html',
            posts: JSON.parse(localStorage.getItem('site_discuss_posts_v1') || '[]')
        },
        {
            key: 'site_experience_posts_v1',
            label: '工作经验分享',
            url: './discuss_experience.html',
            posts: JSON.parse(localStorage.getItem('site_experience_posts_v1') || '[]')
        }
    ];

    const collected = [];
    sources.forEach(source => {
        source.posts.forEach(post => {
            const scopedKey = `${source.key}:${post.id}`;
            const legacyKey = String(post.id);
            if (bookmarks.includes(scopedKey) || bookmarks.includes(legacyKey)) {
                collected.push({ ...post, source });
            }
        });
    });

    if (!collected.length) {
        listEl.innerHTML = '<p class="card-desc">暂无收藏内容。你可以在讨论区打开帖子并点击收藏。</p>';
        return;
    }

    listEl.innerHTML = '';
    collected.forEach(post => {
        const item = document.createElement('div');
        const href = `${post.source.url}?postId=${encodeURIComponent(post.id)}`;
        item.className = 'card';
        item.innerHTML = `<div class="card-info">
            <h4 class="card-name"><a href="${href}">${escapeHtml(post.title)}</a></h4>
            <p class="card-desc">${escapeHtml(post.content)}</p>
            <p class="card-crowd">来源：${escapeHtml(post.source.label)} · 分类：${escapeHtml(post.tag)} · 收藏时间保存在本地浏览器</p>
        </div>`;
        listEl.appendChild(item);
    });

    function escapeHtml(str) {
        return String(str || '').replace(/[&<>"']/g, m => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[m]));
    }
});
