# VNPT E-Invoice XSLT Studio

Công cụ thiết kế trực quan mẫu hóa đơn điện tử chuẩn **NĐ 123/2020/NĐ-CP**, **TT 78/2021/TT-BTC** và **NĐ 70/2025/NĐ-CP**, xuất trực tiếp tệp **XSLT 1.0** tương thích cổng hóa đơn điện tử VNPT (`tt78.vnpt-invoice.com.vn` và `hst.vnpt-invoice.com.vn`).

## Tính năng chính
- **7 loại hóa đơn / chứng từ chuẩn Thuế:** GTGT 1 thuế, GTGT nhiều thuế suất, Bán hàng 1 thuế, Hóa đơn khởi tạo từ Máy tính tiền (GTGT / Bán hàng), Phiếu xuất kho kiêm VCNB & Hàng gửi bán đại lý.
- **4 khổ giấy chuẩn:** A4 Dọc, A5 Ngang, A5 Dọc, Cuộn nhiệt K80 (80mm).
- **Thiết kế thẩm mỹ linh hoạt:** 11 kiểu khung viền (gồm hoa văn Trống đồng, Hoa sen, Cổ điển, VNPT Hiện đại), 6 bộ phối màu thương hiệu, chỉnh màu tiêu đề & nội dung, in đậm tiêu đề Người bán/Người mua, logo, banner đầu trang (Letterhead) và watermark.
- **Kéo-thả bố cục Người bán & Người mua:** đổi thứ tự dòng và ghép 2 mục cùng 1 hàng cân đối, không rớt dòng hay bể trang.
- **VietQR thanh toán (`api.vietqr.io`):** chọn ngân hàng, nhập STK/tên chủ TK, tự gắn số tiền & số hóa đơn động.
- **Trường & cột mở rộng `TTKhac`:** hỗ trợ Số lô / Hạn dùng / Biển số xe / Số hợp đồng / Mã khách hàng, quét tự động từ file `.xml` hóa đơn thật.
- **Phân trang tự động thông minh:** đo chiều cao thực từng dòng, lặp phần đầu mọi trang, tự giãn đầy khung A4/A5, trang cuối luôn gọn trong 1 khung, tương thích font Linux PDF máy chủ HST và dấu tích xanh chữ ký số VNPT.
- **Dấu trạng thái tự động:** tự đóng dấu **HÓA ĐƠN ĐÃ HỦY** và **HÓA ĐƠN NHÁP** (chưa phát hành / chưa ký / lỗi cấp mã CQT).
- **Kho mẫu khách hàng & Bộ duyệt mẫu PDF:** lưu mẫu theo khách hàng ngay trên trình duyệt, xuất PDF duyệt mẫu 3 trạng thái.

## Bảo mật dữ liệu
Ứng dụng chạy **100% trên trình duyệt người dùng** (static HTML/CSS/JS), không lưu hay gửi dữ liệu hóa đơn / XML về máy chủ bên ngoài.
