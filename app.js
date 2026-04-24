// ============================
//  VidZap — app.js
// ============================

// ---- PLATFORM TABS ----
const tabs = document.querySelectorAll('.tab');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const platform = tab.dataset.platform;
    document.getElementById('url-input').placeholder =
      platform === 'tiktok'    ? 'Paste link TikTok di sini...' :
      platform === 'instagram' ? 'Paste link Instagram di sini...' :
                                 'Paste link Facebook di sini...';
  });
});

// ---- FORMAT RADIO ----
const formatOptions = document.querySelectorAll('.format-option');
formatOptions.forEach(opt => {
  opt.addEventListener('click', () => {
    formatOptions.forEach(o => o.classList.remove('active'));
    opt.classList.add('active');
  });
});

// ---- PASTE BUTTON ----
document.getElementById('paste-btn').addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    document.getElementById('url-input').value = text;
  } catch {
    document.getElementById('url-input').focus();
  }
});

// ---- DOWNLOAD BUTTON ----
document.getElementById('download-btn').addEventListener('click', handleDownload);
document.getElementById('url-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleDownload();
});

async function handleDownload() {
  const input = document.getElementById('url-input');
  const url = input.value.trim();
  const resultArea = document.getElementById('result-area');
  const btn = document.getElementById('download-btn');

  if (!url) {
    showError('Masukkan link video terlebih dahulu.');
    input.focus();
    return;
  }

  if (!isValidUrl(url)) {
    showError('Link tidak valid. Pastikan kamu memasukkan URL yang benar dari TikTok, Instagram, atau Facebook.');
    return;
  }

  // Show loading state
  btn.classList.add('loading');
  btn.innerHTML = '<span class="spin-icon">⟳</span> Memproses...';
  resultArea.style.display = 'none';

  try {
    const format = document.querySelector('input[name="format"]:checked')?.value || 'mp4';
    const platform = document.querySelector('.tab.active')?.dataset.platform || 'tiktok';

    // Call backend API
    const response = await fetch('/api/download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, format, platform })
    });

    const data = await response.json();

    if (!response.ok || data.error) {
      throw new Error(data.error || 'Gagal memproses video. Coba lagi.');
    }

    showResult(data);
  } catch (err) {
    showError(err.message || 'Terjadi kesalahan. Silakan coba lagi.');
  } finally {
    btn.classList.remove('loading');
    btn.innerHTML = '<span class="btn-text">Download</span><span class="btn-icon">↓</span>';
  }
}

function showResult(data) {
  const resultArea = document.getElementById('result-area');
  resultArea.style.display = 'block';

  const ext = data.format === 'mp3' ? 'MP3 Audio' : data.format === 'photo' ? 'ZIP Foto' : 'MP4 Video';
  const size = data.size ? ` · ${data.size}` : '';

  resultArea.innerHTML = `
    <div class="result-box">
      ${data.thumbnail ? `<img class="result-thumb" src="${esc(data.thumbnail)}" alt="thumbnail" onerror="this.style.display='none'" />` : ''}
      <div class="result-info">
        <div class="result-title">${esc(data.title || 'Video siap didownload')}</div>
        <div class="result-meta">${esc(data.platform || '')} · ${esc(ext)}${esc(size)}</div>
      </div>
      <a class="result-dl-btn" href="${esc(data.download_url)}" download="${esc(data.filename || 'vidzap-video')}" target="_blank" rel="noopener">
        ⬇ Unduh
      </a>
    </div>
  `;
  resultArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showError(msg) {
  const resultArea = document.getElementById('result-area');
  resultArea.style.display = 'block';
  resultArea.innerHTML = `<div class="error-box">⚠️ ${esc(msg)}</div>`;
}

function isValidUrl(str) {
  try {
    const u = new URL(str);
    return ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com',
            'instagram.com', 'www.instagram.com',
            'facebook.com', 'www.facebook.com', 'fb.watch',
            'm.facebook.com'].some(d => u.hostname.includes(d));
  } catch { return false; }
}

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ---- FAQ ACCORDION ----
document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const isOpen = item.classList.contains('open');
    // Close all
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

// ---- SCROLL REVEAL ----
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.tool-card, .why-card, .step, .faq-item').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity .5s ease, transform .5s ease';
  observer.observe(el);
});
