# ⚡ Hệ thống Giám sát Sửa chữa Chiếu sáng Đô thị, Trang trí & Giao thông (v3.0)

Ứng dụng web (PWA) quản lý, giám sát và nghiệm thu công tác sửa chữa, thay thế thiết bị chiếu sáng đô thị, đèn trang trí và tín hiệu giao thông cấp phường.

- **Trang web chính thức (Vercel):** https://suachuachieusang.vercel.app
- **Cơ sở dữ liệu & Lưu ảnh:** Google Sheets + Google Drive + Google Apps Script (`Code.gs`)

---

## Cấu trúc dự án

| Tệp | Vai trò |
| :--- | :--- |
| `index.html` | Giao diện Web App / PWA v3.0 (triển khai trên Vercel, tự kết nối JSON API về Google Apps Script) |
| `manifest.json` | Cấu hình PWA (cài đặt như app điện thoại, tên hiển thị `Chiếu Sáng`) |
| `icon.svg` | Biểu tượng ứng dụng |
| `vercel.json` | Cấu hình tiêu đề bảo mật & Clean URLs trên Vercel |
| `Code.gs` | Mã nguồn Backend Google Apps Script (xác thực SHA-256, phân quyền 3 cấp, lưu ảnh Drive, tự tổng hợp 4 sheet báo cáo) |

---

## Hệ thống Phân quyền 3 cấp (`DM_TaiKhoan`)

1. **🏛️ Giám sát Chủ đầu tư (`OWNER_ADMIN` — Quyền cao nhất):**
   - Nghiệm thu cuối cùng (`Đã duyệt`), duyệt hàng loạt, trả làm lại, từ chối, hiệu chỉnh (ghi Audit Log) và xóa phiếu trùng/sai.
   - Xem & quản lý Đơn giá, Trần khối lượng dự toán (VNĐ).
   - Toàn quyền Tab **Quản trị CĐT**: Tạo/khóa/đặt lại mật khẩu tài khoản 3 cấp, quản lý Tuyến đường/TBA (ẩn mềm khi bàn giao), theo dõi Audit Log.
   - Xuất Excel tổng hợp & In Biên bản Nghiệm thu PDF (3 chữ ký).
2. **🔧 Giám sát Nhà thầu (`CONTRACTOR_SUP`):**
   - Tiền kiểm hiện trường: Xác nhận trình Chủ đầu tư (`Chờ CĐT duyệt`), trả tổ làm lại (`Yêu cầu làm lại`), hiệu chỉnh trước khi trình.
   - Xem Bản đồ GIS, Biểu đồ, Tổng hợp vật tư, Ma trận 250W/150W/125W, Giao việc (không thấy đơn giá VNĐ và không vào được Quản trị).
3. **👷 Đội sửa chữa (`CREW`):**
   - Lập phiếu sửa chữa tại hiện trường (tự đóng dấu Watermark Ngày giờ + Tuyến/Cột + GPS lên ảnh, lưu nháp Offline khi mất sóng, cảnh báo lặp lỗi 90 ngày, cảnh báo lệch công suất).
   - Xem chi tiết đầy đủ các phiếu đã gửi (ảnh Trước/Sau, tiến trình 3 bước, ghi chú giám sát) ở chế độ **chỉ đọc** (không được xóa/duyệt; chỉ bổ sung gửi lại khi bị trả `Yêu cầu làm lại`).

---

## Tài khoản khởi tạo mặc định (nhớ đổi mật khẩu ngay sau khi đăng nhập)
- Chủ đầu tư: `chudautu` / `123456`
- Giám sát Nhà thầu: `nhathau` / `123456`
- Đội sửa chữa:
  - Đinh Ngọc Tuyền: `dinhngoctuyen` / `123456`
  - Lý Kiên: `lykien` / `123456`
  - Nông Minh Thành: `minhthanh` / `123456`
