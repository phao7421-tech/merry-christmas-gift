# Merry Christmas 3D Gift Website 🎄

Trang web chúc mừng Giáng sinh 3D lấy cảm hứng từ video TikTok của `@dr.gifter306`, gồm:
- **Hộp quà phòng Giáng sinh 3D tương tác** (kéo để xoay 360°, cuộn để zoom):
  - Đế tròn phủ tuyết, hộp kính xanh dương có bông tuyết/sao treo và chữ `merry christmas`
  - Nơ ruy-băng vàng lớn + cây thông nhỏ trên mái, 2 đám mây trắng 3D lơ lửng
  - Dây đèn LED Giáng sinh đủ màu nhấp nháy
  - Phòng ấm cúng bên trong: lò sưởi gạch đỏ lửa bập bùng, 4 chiếc tất Noel, nến, thảm tròn đỏ viền vàng, ghế bành nâu, 2 hộp quà đỏ/vàng, kẹo gậy Giáng sinh bên ngoài
  - Chú gấu bông đội mũ ông già Noel kèm **bong bóng thoại** tự đổi lời chúc (bấm vào gấu hoặc bong bóng để đổi ngay và thả tim!)
- **Modal Lá Thư Giáng Sinh**:
  - Bấm nút **phong bì đỏ có trái tim trắng** bên dưới hộp quà để mở thư
  - Hiệu ứng **gõ chữ máy đánh chữ** tiếng Việt mượt mà kèm con trỏ nhấp nháy trên nền xanh thông tuyết rơi phát sáng
  - Gõ xong thư sẽ có **mưa ảnh Polaroid** gắn băng dính washi rơi xuống
  - Bấm nút **dấu sáp trái tim** dưới chân thư để thả thêm tim & ảnh Polaroid!
- **Hộp nhạc Giáng sinh** (*We Wish You a Merry Christmas*) tạo bằng Web Audio API, không cần file MP3 ngoài, có nút bật/tắt ở góc trên phải.

## Cách mở web
Mở trực tiếp file `index.html` bằng trình duyệt (Chrome, Edge, Safari...).  
*(Cần có Internet lần đầu để tải thư viện Three.js và font chữ Google Fonts).*

## Cách tùy chỉnh nội dung cho người thương
Mở file `config.js` bằng Notepad / VS Code để sửa:
- `bearMessages`: Các câu chúc hiện trên đầu chú gấu bông
- `letterParagraphs`: Nội dung lá thư Giáng sinh
- `cubeGlassText`: Chữ in trên mặt kính bên phải hộp quà
- `polaroids`: Thay ảnh của hai bạn vào thư mục `assets/photos/` và sửa tên file / chú thích / màu băng dính `tapeColor`
- `enableMusic`: Đặt `false` nếu muốn tắt nhạc tự động khi mở thư
