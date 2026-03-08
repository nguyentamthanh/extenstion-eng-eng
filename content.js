// Content script - Xử lý sự kiện bôi đen và nhấn Shift

let tooltip = null;
let isLoading = false;

// Tạo tooltip element
function createTooltip() {
  if (tooltip) return tooltip;

  tooltip = document.createElement('div');
  tooltip.id = 'eng-dict-tooltip';
  tooltip.innerHTML = `
    <div class="dict-header">
      <span class="dict-word"></span>
      <button class="dict-close">&times;</button>
    </div>
    <div class="dict-phonetic"></div>
    <div class="dict-image"></div>
    <div class="dict-meanings"></div>
    <div class="dict-loading">Loading...</div>
    <div class="dict-error"></div>
  `;
  document.body.appendChild(tooltip);

  // Đóng tooltip khi click nút close
  tooltip.querySelector('.dict-close').addEventListener('click', (e) => {
    e.stopPropagation();
    hideTooltip();
  });

  // Đóng tooltip khi click ra ngoài
  document.addEventListener('click', (e) => {
    if (tooltip && !tooltip.contains(e.target)) {
      hideTooltip();
    }
  });

  return tooltip;
}

// Hiển thị tooltip tại vị trí con trỏ
function showTooltip(x, y) {
  const tip = createTooltip();
  tip.style.left = `${x + 10}px`;
  tip.style.top = `${y + 10}px`;
  tip.classList.add('active');
}

// Ẩn tooltip
function hideTooltip() {
  if (tooltip) {
    tooltip.classList.remove('active');
  }
}

// Cập nhật nội dung tooltip
function updateTooltipContent(data, imageUrl) {
  const tip = createTooltip();

  // Ẩn loading và error
  tip.querySelector('.dict-loading').style.display = 'none';
  tip.querySelector('.dict-error').style.display = 'none';

  // Cập nhật từ
  const wordEl = tip.querySelector('.dict-word');
  wordEl.textContent = data.word;

  // Cập nhật phonetic
  const phoneticEl = tip.querySelector('.dict-phonetic');
  const phonetic = data.phonetic || (data.phonetics && data.phonetics.find(p => p.text))?.text || '';
  phoneticEl.textContent = phonetic;
  phoneticEl.style.display = phonetic ? 'block' : 'none';

  // Cập nhật hình ảnh
  const imageEl = tip.querySelector('.dict-image');
  if (imageUrl) {
    imageEl.innerHTML = `<img src="${imageUrl}" alt="${data.word}" />`;
    imageEl.style.display = 'block';
  } else {
    imageEl.style.display = 'none';
  }

  // Cập nhật nghĩa
  const meaningsEl = tip.querySelector('.dict-meanings');
  let meaningsHTML = '';

  if (data.meanings && data.meanings.length > 0) {
    data.meanings.forEach(meaning => {
      meaningsHTML += `<div class="dict-part-of-speech">${meaning.partOfSpeech}</div>`;
      meaningsHTML += `<ul class="dict-definitions">`;

      meaning.definitions.slice(0, 3).forEach((def, index) => {
        meaningsHTML += `<li>${def.definition}</li>`;
        if (def.example) {
          meaningsHTML += `<div class="dict-example">"${def.example}"</div>`;
        }
      });

      meaningsHTML += `</ul>`;
    });
  }

  meaningsEl.innerHTML = meaningsHTML;
}

// Hiển thị trạng thái loading
function showLoading() {
  const tip = createTooltip();
  tip.querySelector('.dict-word').textContent = '';
  tip.querySelector('.dict-phonetic').style.display = 'none';
  tip.querySelector('.dict-image').style.display = 'none';
  tip.querySelector('.dict-meanings').innerHTML = '';
  tip.querySelector('.dict-loading').style.display = 'block';
  tip.querySelector('.dict-error').style.display = 'none';
}

// Hiển thị lỗi
function showError(message) {
  const tip = createTooltip();
  tip.querySelector('.dict-loading').style.display = 'none';
  const errorEl = tip.querySelector('.dict-error');
  errorEl.textContent = message;
  errorEl.style.display = 'block';
}

// Gọi API từ điển
async function fetchDefinition(word) {
  const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);

  if (!response.ok) {
    throw new Error('Không tìm thấy từ này');
  }

  const data = await response.json();
  return data[0];
}

// Gọi API Unsplash để lấy hình ảnh
async function fetchImage(word) {
  // Lấy API key từ storage
  let accessKey = null;
  try {
    const result = await new Promise((resolve) => {
      chrome.storage.local.get(['unsplashKey'], (r) => resolve(r));
    });
    accessKey = result.unsplashKey;
  } catch (e) {
    console.log('Could not get storage:', e);
  }

  // Nếu không có API key, thử lấy từ Wikipedia
  if (!accessKey) {
    // Nếu chưa có API key, thử lấy từ Wikipedia
    try {
      const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(word)}`;
      const response = await fetch(wikiUrl);
      if (response.ok) {
        const data = await response.json();
        if (data.thumbnail && data.thumbnail.source) {
          return data.thumbnail.source;
        }
      }
    } catch (e) {
      console.log('Wikipedia image fetch failed');
    }
    return null;
  }

  try {
    const response = await fetch(
      `https://api.unsplash.com/photos/random?query=${encodeURIComponent(word)}&orientation=landscape`,
      {
        headers: {
          'Authorization': `Client-ID ${accessKey}`
        }
      }
    );

    if (response.ok) {
      const data = await response.json();
      return data.urls?.regular || data.urls?.small;
    }
  } catch (e) {
    console.log('Unsplash API error:', e);
  }

  return null;
}

// Xử lý khi người dùng bôi đen từ và nhấn Shift
async function handleSelection(event) {
  // Chỉ xử lý khi nhấn Shift
  if (!event.shiftKey) {
    return;
  }

  const selection = window.getSelection();
  const selectedText = selection.toString().trim();

  // Chỉ xử lý nếu có text được chọn và là một từ đơn
  if (!selectedText || selectedText.includes(' ') || selectedText.includes('\n')) {
    return;
  }

  // Kiểm tra xem có phải là từ tiếng Anh không (chỉ chứa a-z, A-Z)
  if (!/^[a-zA-Z]+$/.test(selectedText)) {
    return;
  }

  // Ngăn chặn sự kiện mặc định
  event.preventDefault();

  if (isLoading) return;
  isLoading = true;

  // Lấy vị trí của selection
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  // Hiển thị tooltip
  showTooltip(rect.left + window.scrollX, rect.top + window.scrollY);
  showLoading();

  try {
    // Gọi API từ điển
    const definitionData = await fetchDefinition(selectedText);

    // Gọi API lấy hình ảnh (chạy song song)
    const imageUrl = await fetchImage(selectedText);

    // Cập nhật nội dung
    updateTooltipContent(definitionData, imageUrl);

  } catch (error) {
    showError(error.message || 'Đã xảy ra lỗi');
  } finally {
    isLoading = false;
  }
}

// Đăng ký event listener
document.addEventListener('keyup', handleSelection);
document.addEventListener('mouseup', handleSelection);

// Ngăn chặn việc mất selection khi nhấn Shift
document.addEventListener('keydown', (e) => {
  if (e.key === 'Shift') {
    const selection = window.getSelection();
    if (selection && selection.toString().trim()) {
      // Giữ nguyên selection
      e.preventDefault();
    }
  }
});
