document.addEventListener('DOMContentLoaded', function() {
    const POSTS_KEY = 'site_experience_posts_v1';
    const BOOKMARK_KEY = 'site_discuss_bookmarks_v1';
    const postForm = document.getElementById('postForm');
    const postsEl = document.getElementById('posts');
    const postDetail = document.getElementById('postDetail');

    function loadPosts() { return JSON.parse(localStorage.getItem(POSTS_KEY) || '[]'); }
    function savePosts(list) { localStorage.setItem(POSTS_KEY, JSON.stringify(list)); }
    function loadBookmarks() { return JSON.parse(localStorage.getItem(BOOKMARK_KEY) || '[]'); }
    function saveBookmarks(list) { localStorage.setItem(BOOKMARK_KEY, JSON.stringify(list)); }
    function loadLikedPosts() { return JSON.parse(localStorage.getItem('site_discuss_likes_v1') || '[]'); }
    function saveLikedPosts(list) { localStorage.setItem('site_discuss_likes_v1', JSON.stringify(list)); }
    function likeKey(id) { return `${POSTS_KEY}:${id}`; }
    function bookmarkKey(id) { return `${POSTS_KEY}:${id}`; }

    function ensureSamplePosts() {
        if (loadPosts().length) return;
        savePosts([
            { id: Date.now() + 1, title: '第一次技术面试复盘', tag: '面试经验', content: '建议提前准备项目亮点、复杂问题的排查过程，以及基础知识的口头表达。', likes: 9, comments: [{ author: '用户A', text: '这个问题很典型，可以先拆成更小的步骤排查。', createdAt: Date.now() }], createdAt: Date.now() - 3600000 },
            { id: Date.now() + 2, title: '后端简历如何突出项目价值', tag: '简历优化', content: '不要只写技术栈，要写你解决的问题、优化结果和可量化的数据。', likes: 8, comments: [{ author: '用户A', text: '这个问题很典型，可以先拆成更小的步骤排查。', createdAt: Date.now() }], createdAt: Date.now() - 7200000 },
            { id: Date.now() + 3, title: '从课程学习过渡到项目实践', tag: '项目总结', content: '每学完一个知识点都做一个小项目，比只看视频更容易形成能力。', likes: 7, comments: [{ author: '用户A', text: '这个问题很典型，可以先拆成更小的步骤排查。', createdAt: Date.now() }], createdAt: Date.now() - 10800000 }
        ]);
    }

    function renderPostList() {
        const list = loadPosts().sort((a, b) => b.createdAt - a.createdAt);
        postsEl.innerHTML = '';
        if (!list.length) {
            postsEl.innerHTML = '<li class="post-item">暂无内容，欢迎发布第一条。</li>';
            return;
        }
        list.forEach(p => {
            const li = document.createElement('li');
            li.className = 'post-item';
            li.dataset.id = p.id;
            li.innerHTML = `<div class="post-title">${escapeHtml(p.title)}</div>
                <div class="meta">${escapeHtml(p.tag)} · 发布时间：${new Date(p.createdAt).toLocaleString()} · ${p.likes || 0} 赞 · ${(p.comments || []).length} 评论</div>`;
            li.addEventListener('click', () => showDetail(p.id));
            postsEl.appendChild(li);
        });
    }

    function showDetail(id) {
        const list = loadPosts();
        const p = list.find(x => String(x.id) === String(id));
        if (!p) return;
        const bookmarks = loadBookmarks().map(String);
        const likedPosts = loadLikedPosts();
        const isLiked = likedPosts.includes(likeKey(id));
        const isBookmarked = bookmarks.includes(bookmarkKey(id)) || bookmarks.includes(String(id));
        postDetail.innerHTML = `<div class="post-detail">
            <h3>${escapeHtml(p.title)}</h3>
            <div class="meta">${escapeHtml(p.tag)} · 发布时间：${new Date(p.createdAt).toLocaleString()}</div>
            <div class="content" style="margin-top:12px; white-space:pre-wrap">${escapeHtml(p.content)}</div>
            <div class="post-actions">
                <button class="action-btn like-btn${isLiked ? ' liked' : ''}">${isLiked ? '已点赞' : '点赞'} <span class="like-count">${p.likes || 0}</span></button>
                <button class="action-btn bookmark-btn">${isBookmarked ? '已收藏' : '收藏'}</button>
            </div>
            <div class="comment-area">
                <h4>评论（${(p.comments || []).length}）</h4>
                <ul class="comment-list">${(p.comments || []).map(c => `<li class="comment-item"><strong>${escapeHtml(c.author || '用户')}</strong>：${escapeHtml(c.text)}</li>`).join('')}</ul>
                <div class="comment-form">
                    <textarea id="commentText" rows="3" placeholder="写下你的回复..."></textarea>
                    <button id="commentBtn" class="btn-primary">提交评论</button>
                </div>
            </div>
        </div>`;

        postDetail.querySelector('.like-btn').addEventListener('click', function() {
            const posts = loadPosts();
            const item = posts.find(x => String(x.id) === String(id));
            const liked = loadLikedPosts();
            const key = likeKey(id);
            const idx = liked.indexOf(key);
            if (idx === -1) {
                liked.push(key);
                item.likes = (item.likes || 0) + 1;
            } else {
                liked.splice(idx, 1);
                item.likes = Math.max(0, (item.likes || 0) - 1);
            }
            saveLikedPosts(liked);
            savePosts(posts);
            showDetail(id);
            renderPostList();
        });

        postDetail.querySelector('.bookmark-btn').addEventListener('click', function() {
            const bookmarks = loadBookmarks().map(String);
            const key = bookmarkKey(id);
            const idx = bookmarks.indexOf(key);
            const legacyIdx = bookmarks.indexOf(String(id));
            if (idx === -1 && legacyIdx === -1) bookmarks.push(key);
            else {
                if (idx !== -1) bookmarks.splice(idx, 1);
                if (legacyIdx !== -1) bookmarks.splice(bookmarks.indexOf(String(id)), 1);
            }
            saveBookmarks(bookmarks);
            showDetail(id);
        });

        postDetail.querySelector('#commentBtn').addEventListener('click', function() {
            const text = postDetail.querySelector('#commentText').value.trim();
            if (!text) return alert('请输入回复内容。');
            const posts = loadPosts();
            const item = posts.find(x => String(x.id) === String(id));
            item.comments = item.comments || [];
            item.comments.push({ author: '用户', text, createdAt: Date.now() });
            savePosts(posts);
            showDetail(id);
            renderPostList();
        });
    }

    postForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const title = document.getElementById('postTitle').value.trim();
        const tag = document.getElementById('postTag').value;
        const content = document.getElementById('postContent').value.trim();
        if (!title || !content) return alert('请填写标题和内容。');
        const list = loadPosts();
        const id = Date.now();
        list.push({ id, title, tag, content, likes: 0, comments: [], createdAt: Date.now() });
        savePosts(list);
        postForm.reset();
        renderPostList();
        showDetail(id);
    });

    function escapeHtml(str) {
        return String(str || '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    }

    ensureSamplePosts();
    renderPostList();
    const pid = new URLSearchParams(window.location.search).get('postId');
    if (pid) setTimeout(() => showDetail(pid), 50);
});
