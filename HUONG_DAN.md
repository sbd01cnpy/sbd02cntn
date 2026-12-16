# Hướng dẫn
## Cấu trúc
index.html, css/, js/ (parser.js đọc văn bản, app.js là ứng dụng), data/ (mỗi bài một file JSON), service-worker.js (ngoại tuyến), manifest.json + assets/ (cài như app).

## Đưa lên GitHub
1. Vào github.com, bấm **Sign up**, làm theo hướng dẫn và xác nhận email.
2. Bấm **+** (góc trên phải) > **New repository**. Đặt tên, ví dụ `on-tap`, chọn **Public**, bấm **Create repository**.
3. Giải nén ZIP, mở thư mục quiz-website. Trên trang repository bấm **uploading an existing file**, kéo **toàn bộ bên trong** thư mục vào (index.html phải nằm ở ngoài cùng), bấm **Commit changes**.
4. **Settings** > **Pages** > Source: **Deploy from a branch** > Branch **main**, thư mục **/(root)** > **Save**.
5. Đợi vài phút, tải lại trang Pages, bấm **Visit site**. Link có dạng `https://TÊN.github.io/on-tap/`.

## Thêm bài mới
1. Trên web, mở **Công cụ tạo bộ câu hỏi**, nhập tên, dán nội dung, bấm **Xem trước**, sửa lỗi, bấm **Xuất file**.
2. Trên GitHub mở thư mục **data** > **Add file** > **Upload files** > chọn file > **Commit changes**.
3. Đợi vài phút rồi tải lại web. Không cần sửa manifest khi dùng link github.io và repository Public.
- Nếu dùng tên miền riêng: thêm tên file vào `data/manifest.json`.
- Đừng đổi tên file đã học: tiến độ gắn theo tên file. Sửa nội dung một câu thì riêng câu đó tính là chưa làm.
- Hai bài không được trùng tên file.

## Cập nhật giao diện
Upload đè file mới rồi tải lại web khi có mạng.

## Định dạng dán
`Câu 1.` / `A.` hoặc `A)` / `Đáp án: C` / `Giải thích A:` / `Giải thích chung:` / `Kiến thức trọng tâm:` / `Ghi chú:`.
Nếu Word đánh số tự động mà dán vào bị mất số hoặc chữ A, B, hãy gõ lại các ký hiệu đó.

## Cài lên điện thoại
- Android (Chrome): menu **⋮** > **Thêm vào màn hình chính** / **Cài đặt ứng dụng**.
- iPhone (Safari): nút **Chia sẻ** > **Thêm vào MH chính** > **Thêm**.
Mở web một lần khi có mạng, chờ vài giây để lưu bài dùng ngoại tuyến.

## Sao lưu
Trang chủ: **Xuất tiến độ**, sang máy khác bấm **Nhập tiến độ**. Trên iPhone, Safari và app ở màn hình chính có thể lưu tiến độ riêng, nên chọn một cách để học.
