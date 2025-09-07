async function fetchPosts(){
  const res = await fetch('/api/posts');
  const posts = await res.json();
  const container = document.getElementById('posts');
  container.innerHTML = '';
  posts.forEach(p => {
    const el = document.createElement('article');
    el.className = 'bg-white p-6 rounded-lg shadow';
    el.innerHTML = `
      <h3 class="text-lg font-semibold mb-2">${escapeHtml(p.title)}</h3>
      <div class="text-xs text-gray-500 mb-4">By ${escapeHtml(p.author)} • ${escapeHtml(p.date)}</div>
      <div class="prose max-w-none mb-3">${p.content}</div>
    `;
    container.appendChild(el);
  });
}

function escapeHtml(text){
  if(!text) return '';
  return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

document.getElementById('postForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const author = document.getElementById('author').value.trim();
  const content = document.getElementById('content').value.trim();
  if(!title || !author || !content){ alert('Please fill all fields'); return; }

  // Wrap content in paragraph if plain text
  const payload = { title, author, content: '<p>' + escapeHtml(content).replace(/\n/g,'<br/>') + '</p>' };
  const res = await fetch('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if(res.ok){
    document.getElementById('title').value = '';
    document.getElementById('author').value = '';
    document.getElementById('content').value = '';
    fetchPosts();
  } else {
    const err = await res.json();
    alert('Error: ' + (err.error || 'Unable to post'));
  }
});

fetchPosts();