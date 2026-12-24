/**
 * CẤU HÌNH QUÀ TẶNG GIÁNG SINH (Bạn có thể tự chỉnh sửa dễ dàng tại đây!)
 */
window.CHRISTMAS_CONFIG = {
  // Tiêu đề tab trình duyệt
  pageTitle: "Merry Christmas 🎄 Quà tặng đặc biệt dành cho em",

  // Chữ in trên mặt kính bên phải của hộp quà 3D
  cubeGlassText: "merry\nchristmas",

  // Các câu chúc lần lượt hiện trong bong bóng thoại trên đầu chú gấu bông
  bearMessages: [
    "Merry Christmas!",
    "Giáng Sinh an lành & hạnh phúc!",
    "Mọi điều ước điều tốt nhất sẽ đến với chị!"
  ],

  // Thời gian tự đổi câu chúc của gấu bông (mili giây)
  bearMessageIntervalMs: 3200,

  // Tiêu đề trên đầu lá thư
  letterHeader: "MERRY CHRISTMAS",

  // Nội dung lá thư (tự động gõ từng chữ với hiệu ứng máy đánh chữ)
  letterParagraphs: [
    "Thân gửi chị của em,",
    "Noel lại đến rồi, chúc chị gái của em một mùa Giáng sinh thật ấm áp và ngọt ngào. Mong mọi điều bình yên, may mắn sẽ đến với chị. Dù ngoài kia có lạnh đến đâu, em vẫn mong mình sẽ là một chút ấm áp trong trái tim chị. Yêu chị! 💗"
  ],

  // Tốc độ gõ chữ (ms mỗi ký tự - số nhỏ gõ nhanh hơn)
  typingSpeedMs: 42,

  // Danh sách ảnh Polaroid rơi xuống sau khi gõ xong thư.
  // Bạn có thể thay ảnh của hai bạn vào thư mục assets/photos/ rồi đổi đường dẫn bên dưới.
  polaroids: [
    {
      src: "assets/photos/polaroid-1.jpg",
      caption: "Ấm áp bên nhau",
      tapeColor: "#f03e3e"
    },
    {
      src: "assets/photos/polaroid-2.jpg",
      caption: "Giáng sinh ngọt ngào",
      tapeColor: "#fcc419"
    },
    {
      src: "assets/photos/polaroid-3.jpg",
      caption: "Gấu nhỏ chúc Noel",
      tapeColor: "#40c057"
    },
    {
      src: "assets/photos/polaroid-4.jpg",
      caption: "Mùa đông lung linh",
      tapeColor: "#fa5252"
    }
  ],

  // Bật nhạc hộp nhạc Giáng sinh tự động khi mở thư (có nút bật/tắt góc trên phải)
  enableMusic: true
};
