# English Dictionary Chrome Extension

Extension từ điển Anh-Anh với hình ảnh minh họa.

## Tính năng

- Tra cứu nghĩa tiếng Anh bằng cách bôi đen từ và nhấn Shift
- Hiển thị phonetic (phiên âm)
- Hiển thị nghĩa với ví dụ
- Hiển thị hình ảnh minh họa từ Wikipedia hoặc Unsplash

## Cài đặt

1. Mở Chrome và truy cập `chrome://extensions/`
2. Bật **Developer mode** ở góc phải trên cùng
3. Click **Load unpacked**
4. Chọn thư mục `extenstion-eng-eng`

## Cách sử dụng

1. Bôi đen (highlight) một từ tiếng Anh bất kỳ trên trang web
2. Nhấn phím **Shift** để tra cứu
3. Tooltip sẽ hiển thị nghĩa và hình ảnh minh họa

## Cài đặt Unsplash API (Tùy chọn)

Để có hình ảnh chất lượng cao hơn từ Unsplash:

1. Đăng ký tài khoản tại https://unsplash.com/developers
2. Tạo một ứng dụng mới để lấy Access Key
3. Click vào icon extension trên Chrome
4. Nhập Access Key và click "Lưu cài đặt"

Nếu không cài đặt Unsplash API, extension sẽ tự động lấy hình ảnh từ Wikipedia (nếu có).

## Cấu trúc file

```
extenstion-eng-eng/
├── manifest.json      # Cấu hình extension
├── content.js         # Script xử lý sự kiện
├── styles.css         # Styles cho tooltip
├── popup.html         # Giao diện cài đặt
├── popup.js           # Script cho popup
├── images/
│   └── icon.svg      # Icon
└── README.md          # File này
```

## API sử dụng

- **Free Dictionary API**: https://dictionaryapi.dev/ (Miễn phí)
- **Wikipedia API**: https://en.wikipedia.org/ (Miễn phí)
- **Unsplash API**: https://unsplash.com/ (Tùy chọn, cần API key)
