document.addEventListener('DOMContentLoaded', function() {
    const POSTS_KEY = 'site_discuss_posts_v1';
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
            { id: Date.now() + 1, title: 'C++ 编译时报 undefined reference 怎么解决？', tag: 'C/C++', content: '我在使用 g++ 编译多个 cpp 文件时遇到 undefined reference to main，应该检查哪些地方？', likes: 9, comments: [{ author: '用户A', text: '这个问题很典型，可以先拆成更小的步骤排查。', createdAt: Date.now() }], createdAt: Date.now() - 3600000 },
            { id: Date.now() + 2, title: 'Java 内存溢出如何定位？', tag: 'Java', content: '项目运行一段时间后出现 OutOfMemoryError，想了解 GC 日志和堆快照的排查步骤。', likes: 8, comments: [{ author: '用户A', text: '这个问题很典型，可以先拆成更小的步骤排查。', createdAt: Date.now() }], createdAt: Date.now() - 7200000 },
            { id: Date.now() + 3, title: '数据结构题里的双指针怎么理解？', tag: '数据结构', content: '什么时候适合使用双指针？有没有典型题目可以参考？', likes: 7, comments: [{ author: '用户A', text: '这个问题很典型，可以先拆成更小的步骤排查。', createdAt: Date.now() }], createdAt: Date.now() - 10800000 }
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
