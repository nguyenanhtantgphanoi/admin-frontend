# Thay đổi: Thêm 2 Fields Lời Chúa vào Lịch Công giáo

## Tóm tắt
Đã thêm 2 fields mới vào trang `/showall-lich` và xử lý lưu trữ khi thêm hoặc cập nhật lịch công giáo:

## 1. UI Fields Thêm Vào

### a) Text Input - URL Lời Chúa
- **ID:** `url_loi_chua`
- **Label:** "URL Lời Chúa"
- **Vị trí:** Ngay dưới URL input (sau field URL thường)
- **Loại:** Input text
- **Mục đích:** Lưu URL đến nguồn Lời Chúa

### b) Switch Button - Hiện Lời Chúa
- **ID:** `hien_loi_chua_trong_lcg`
- **Label:** "Hiện Lời Chúa trong Lịch Công giáo"
- **Loại:** Checkbox (Bootstrap form-switch)
- **Default:** `checked` (true)
- **Mục đích:** Bật/tắt hiển thị Lời Chúa trong lịch

## 2. Database Fields

Hai fields mới được lưu vào collection `lich-cong-giao`:
- `url_loi_chua`: String - URL đến Lời Chúa
- `hien_loi_chua_trong_lcg`: Boolean - Trạng thái hiển thị (mặc định: true)

## 3. Hành vi

### Khi Load Dữ Liệu
- Khi click vào ngày lịch, trang sẽ:
  - Load giá trị `url_loi_chua` vào input
  - Set checkbox `hien_loi_chua_trong_lcg` theo trạng thái đã lưu
  - Mặc định checkbox được checked nếu không có dữ liệu

### Khi Lưu/Cập Nhật
- Click nút "Lưu", hệ thống sẽ:
  - Lấy giá trị từ input `url_loi_chua`
  - Lấy trạng thái checkbox `hien_loi_chua_trong_lcg`
  - Gửi POST request đến `/update-ngay-lich` với 2 fields mới
  - Lưu vào database collection `lich-cong-giao`

## 4. Files Đã Sửa

1. **views/admin/showall-lich-cong-giao.ejs**
   - Thêm HTML input text cho `url_loi_chua`
   - Thêm HTML checkbox switch cho `hien_loi_chua_trong_lcg`
   - Cập nhật JavaScript để lấy/set giá trị 2 fields mới

2. **routes/root.js**
   - Cập nhật route POST `/update-ngay-lich`
   - Thêm 2 parameters mới: `url_loi_chua`, `hien_loi_chua_trong_lcg`
   - Thêm 2 fields vào `update_data` object

## 5. Chi tiết Code Changes

### View (EJS)
```html
<div class="input-group mb-3">
    <button class="input-group-text">URL Lời Chúa</button>
    <input type="text" class="form-control" id="url_loi_chua">                            
</div>
<div class="mb-3">
    <div class="form-check form-switch">
        <input class="form-check-input" type="checkbox" id="hien_loi_chua_trong_lcg" checked>
        <label class="form-check-label" for="hien_loi_chua_trong_lcg">
            <strong>Hiện Lời Chúa trong Lịch Công giáo</strong>
        </label>
    </div>
</div>
```

### JavaScript (Form Submit)
```javascript
to_send.url_loi_chua = $("form input#url_loi_chua").val()
to_send.hien_loi_chua_trong_lcg = $("form input#hien_loi_chua_trong_lcg").is(':checked')
```

### Route (Backend)
```javascript
const {_id, title, url, url_loi_chua, hien_loi_chua_trong_lcg, ...} = request.body

let update_data = {
    title: title,
    url: url,
    url_loi_chua: url_loi_chua,
    hien_loi_chua_trong_lcg: hien_loi_chua_trong_lcg,
    ...
}
```

## 6. Ghi Chú

- ✅ Các thay đổi không ảnh hưởng đến fields hiện có
- ✅ Mặc định checkbox được checked (true) khi tạo mới
- ✅ Khi load dữ liệu cũ, checkbox sẽ được restore theo giá trị đã lưu
- ✅ Code được kiểm tra syntax OK
- ✅ Tương thích với Bootstrap form-switch styling
