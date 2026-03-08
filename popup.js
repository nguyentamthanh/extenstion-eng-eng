// Popup script - Xử lý cài đặt

document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('unsplash-key');
  const saveBtn = document.getElementById('save-btn');

  // Load saved API key
  chrome.storage.local.get(['unsplashKey'], (result) => {
    if (result.unsplashKey) {
      input.value = result.unsplashKey;
    }
  });

  // Save API key
  saveBtn.addEventListener('click', () => {
    const key = input.value.trim();

    chrome.storage.local.set({ unsplashKey: key }, () => {
      saveBtn.textContent = 'Đã lưu!';
      saveBtn.style.background = '#10b981';

      setTimeout(() => {
        saveBtn.textContent = 'Lưu cài đặt';
        saveBtn.style.background = '#2563eb';
      }, 1500);
    });
  });
});
