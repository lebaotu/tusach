# Tủ sách Tú Lê v0.5.0
Phát triển bởi Lê Bảo Tú · Giáo viên Tin học · © 2026 Lê Bảo Tú.
Ứng dụng tĩnh chạy tại trình duyệt. Không sử dụng API AI, không gửi tài liệu lên máy chủ.
## Chạy bản tĩnh
Giải nén gói ZIP. Thư mục Tu-sach-Tu-Le-v0.5.0 chứa index.html và các tài nguyên cục bộ. Đưa nguyên thư mục lên GitHub Pages hoặc máy chủ HTTP tĩnh. Không cần npm, API key hay server dữ liệu.
Trên MacBook, mở Terminal tại thư mục đã giải nén, chạy:
```
python3 -m http.server 8000
```
Mở http://localhost:8000/ trong trình duyệt. Không cần Internet khi dùng máy chủ nội bộ đã khởi chạy. Nếu Python3 chưa cài, dùng máy chủ web tĩnh tương đương. Không mở trực tiếp qua file:// vì trình duyệt có thể chặn module/worker. PWA/manifest/icon TL/SW đã đóng gói; lần đầu cần mở qua HTTPS/localhost để tạo cache. Lần sau cache cho phép đọc ngoại tuyến nếu còn lưu.
## Sao lưu giữa thiết bị
1. Trên thiết bị cũ: Tủ sách > Sao lưu > Tạo gói sao lưu toàn bộ > Tải gói ZIP vừa tạo. Lưu qua Files/iCloud Drive/Drive.
2. Trên thiết bị mới: mở ứng dụng > Sao lưu > Chọn gói sao lưu ZIP. Gộp thêm giữ sách cùng mã và không ghi đè; Khôi phục toàn bộ cần xác nhận, nên sao lưu thiết bị đích trước.
Dữ liệu cá nhân, file gốc, bìa, tiến độ, ghi chú được lưu bằng IndexedDB tại trình duyệt/origin (ưu tiên lưu .zip thường xuyên). Sách mẫu dựng sẵn; trạng thái riêng và cài đặt dùng localStorage. Không xóa hoặc đổi tên DB v0.3 (tu-sach-tu-le-v1).
Dung lượng phụ thuộc thiết bị/trình duyệt; giới hạn nhập 80 MB/tệp, giải nén EPUB 200 MB, sao lưu tối đa khoảng 320 MB chưa nén (giới hạn an toàn, không phải quota thực; có thể thấp hơn vì RAM/quota). Dung lượng hiển thị ước tính trong Sao lưu. Xóa dữ liệu trình duyệt hoặc đổi domain không tự chuyển dữ liệu.
## Chức năng
- Word DOCX/PDF/EPUB/TXT/MD, chọn nhiều tệp. PDF giữ bản dòng gốc và tự ghép đoạn; nhận diện đầu/cuối trang lặp, tiêu đề/danh sách và hàng bảng cơ bản, giữ ảnh nguyên trang nếu scan ít/không có chữ. Chưa OCR, không đảm bảo tái cấu trúc mọi PDF nhiều cột/công thức. EPUB DRM/mã hóa chưa hỗ trợ.
- Kệ, thẻ, tìm tiêu đề/nội dung, sắp xếp, bìa, logo HNH có thể bật/tắt trên sách cá nhân; sample giữ logo. Đọc cuộn hoặc lật trang, lưu vị trí, tô sáng, ghi chú, đánh dấu, tìm đúng đoạn, độ rộng lề, font, nền sáng/giấy ấm/tối. TTS chỉ giọng Việt cục bộ có sẵn; tùy thiết bị.
- iPhone: vùng an toàn đáy dự phòng 34px + 9px, một thanh Xưởng, một thanh Phòng đọc, tự thu gọn khi cuộn, chạm giữa trang để hiện lại. iPad/desktop có cột mục lục và cột đọc căn giữa.
- Bản tĩnh không gồm dữ liệu thật của bất kỳ người dùng nào, không có tệp thử nghiệm QA, không có thông tin đăng nhập. Font/ thư viện bản quyền theo tệp trong licenses; logo HNH trên sách mẫu đã có yêu cầu của tác giả.
## Kiểm thử nền v0.4
Chromium khung 390×844, 393×852, 820px, máy tính ngang; PDF fixture tiếng Việt ngắt dòng, lặp header/footer, danh sách, bảng; EPUB/Word/TXT nhập theo lô; cuộn tiếp tục đúng đoạn (lệch 2px), lật trang; ghi chú/tìm kiếm; backup 7 sách và 1 ghi chú, phục hồi DB sạch, gộp không tạo trùng, khôi phục toàn bộ; SHA-256 file Word cũ khớp; cache 237 tài nguyên, đọc sách khi máy chủ thử đã dừng. Chưa kiểm chính tệp PDF thầy từng quay video, Safari/iPhone/iPad thật, OCR, giọng Việt thật (trình duyệt thử không có voice cục bộ).

## Bản 0.4.1
- Căn đọc theo chiều cao thực tế hai thanh trên iPad và máy tính, mở đầu mục không bị che. Thông báo chuyển khỏi đầu trang, thêm hoàn tác xóa 5 giây, nút nền Sáng → Giấy ấm → Tối. PDF ghép từ ngắt dòng và đặt tên mục theo tiêu đề nhận diện được; bản gốc vẫn giữ nguyên.
- Không đổi cơ sở dữ liệu hay dữ liệu người dùng. Trước khi chuyển từ Safari sang biểu tượng màn hình chính hoặc đổi hostname sang GitHub Pages, xuất ZIP dữ liệu riêng, lưu ở Drive riêng tư, nhập bằng Gộp thêm rồi kiểm một vị trí đọc/ghi chú. ZIP bản tĩnh này chỉ là mã ứng dụng.
- Kiểm thử riêng v0.4.1: Chromium 1280×800 và 820×1180 mở Word thấy trọn đầu mục; cuộn đoạn 20 rồi tải lại, trở lại đúng đoạn ở cả hai khung; 390×844 lưu/đọc PDF với mục theo chương, thanh đáy cách mép 43px, thông báo dưới nội dung đầu trang. Vòng nền 3 trạng thái, xóa/hoàn tác và hết hạn 5 giây đã thử thực tế trên dữ liệu mẫu. Sau khi dừng máy chủ thử, trang mở lại và đọc Word có bảng. Kiểm thử trên thiết bị thật v0.4.1 vẫn do thầy Tú xác nhận.

## Bản 0.4.2
- Bảng Aa cố định theo nút chỉnh chữ trên iPad/máy tính; giữ sheet iPhone, không sửa dữ liệu sách.
- Sao lưu & Chuyển máy: ZIP có giờ Việt Nam, trạng thái đã xuất gần nhất trên thiết bị và nhắc thay đổi sách/ghi chú. Hỗ trợ chia sẻ tệp qua Web Share khi trình duyệt cho phép; tải ZIP luôn có sẵn. Thời điểm xuất được ghi khi bấm tải (ứng dụng không kiểm chứng được thư mục đã lưu), hoặc khi chia sẻ thành công. Đổi thiết bị/biểu tượng màn hình chính: xuất ZIP trước; Gộp thêm vẫn giữ sách trùng mã hiện có, không phải đồng bộ hai chiều.
- Sổ trích dẫn & Ghi chú lọc theo sách, mở đúng đoạn khi xác định được vị trí, xuất Markdown hoặc sao chép. Giữ IndexedDB `tu-sach-tu-le-v1` và định dạng sao lưu `tule-library/1`.
- Phiên bản bộ nhớ đệm `tu-sach-tu-le-0.4.2`, tài nguyên dùng đường dẫn tương đối; tiêu đề iOS "Tủ sách Tú Lê".

## Bản 0.5.0 – Không gian của bạn

- Năm chủ đề ứng dụng: Di sản (thư viện xanh), Atelier (biên tập), Sumi (tĩnh giản Nhật), Thiên văn (xanh đêm), Lưu ly (kính nhẹ). Nút bảng màu góc phải thay nút nhập trùng lặp; nút nền Sáng / Giấy ấm / Tối hoạt động độc lập. Không thay logo hay nội dung sách.
- Mượt / Nhẹ / Tắt; tôn trọng prefers-reduced-motion. Chuyển động ngắn, ưu tiên opacity/transform; không làm mờ nền đọc. Kính chỉ nhẹ ở vùng điều khiển, không yêu cầu hiệu ứng native của iOS.
- Mỗi 12 giây đổi lời hay trong tủ sách, có tạm dừng và câu tiếp theo. Nguồn cổ điển hiển thị ngay dưới câu, bản dịch diễn ý được ghi rõ; tục ngữ/ca dao lưu truyền được phân biệt với câu suy ngẫm tự soạn. Nội dung có sẵn offline, liên kết nguồn cần mạng.
- Sửa sheet tên tài liệu dài không khoảng trắng; tiêu đề tối đa ba dòng trong menu, không đẩy nút đóng hay nội dung ra ngoài. Thanh đọc còn hai mũi tên SVG có nhãn trợ năng, tiến độ nhỏ gọn; vẫn tự ẩn khi cuộn và có khoảng cuối trang.
- 12 lựa chọn font đọc, bao gồm ba font có sẵn trước đây và chín lựa chọn dùng font cục bộ của thiết bị. Nếu không cài font chỉ định, trình duyệt dùng font dự phòng. Không sao chép/phân phối file font hệ thống.
- Không đổi IndexedDB, schema sao lưu, logo hay dữ liệu người dùng. Chủ đề và mức chuyển động lưu trong tùy chọn, cùng tùy chọn đọc được sao lưu. Cache mới `tu-sach-tu-le-0.5.0`.

### Tham khảo thiết kế (ý tưởng, không sao chép giao diện)

- [Apple HIG – Motion](https://developer.apple.com/design/human-interface-guidelines/motion): phản hồi ngắn, chính xác và giảm chuyển động.
- [Apple – Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/): phân tầng, bo đồng tâm và gợi phản chiếu; bản web chỉ mô phỏng nhẹ bằng CSS.
- [MUJI – triết lý thiết kế](https://www.muji.com/jp/about/en/): tối giản, vật liệu và khoảng trống.
- [Penguin Cover Design Award](https://www.penguin.co.uk/about/work-with-us/cover-design-award/what-the-judges-are-looking-for): ưu tiên khả năng đọc tên sách, màu và chữ thống nhất.
- Nguồn cổ điển: [Luận ngữ](https://ctext.org/analects), [Francis Bacon](https://www.gutenberg.org/ebooks/575), [Marcus Aurelius](https://www.gutenberg.org/ebooks/2680), [Epictetus](https://www.gutenberg.org/ebooks/45109), [Việt Nam phong tục](https://vi.wikisource.org/wiki/Vi%E1%BB%87t_Nam_phong_t%E1%BB%A5c/III.23). Các câu dân gian không có tác giả xác nhận được ghi là lời lưu truyền, không gán tên danh nhân.
