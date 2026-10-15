// Data contoh untuk route /preview.
// Preview hanya sumber data lokal; ucapan/RSVP hanya state browser (isPreview).
// Jangan memakai data ini untuk menggantikan data production pada route dinamis.

export const DEMO: any = {
  isPreview: true,
  invitationBaseUrl: "https://tamunelo.xyz",
  brideGroomLeft: [
    {
      position: "left",
      name_female: "Salsabila Putri Azzahra",
      name_alias: "Salsabila",
      image_female: "/img/bg-11.png",
      father_female: "Herman Wijaya",
      mother_female: "Yuliana",
      front_page: "/img/bg-9.png",
      first_section_image: "/img/bg-12.png",
    },
  ],
  brideGroomRight: [
    {
      position: "right",
      name_male: "Muhammad Rizky Pratama",
      name_alias: "Rizky",
      image_male: "/img/bg-13.png",
      father_male: "Bambang Sutrisno",
      mother_male: "Sri Wahyuni",
    },
  ],
  bridegroom: [],
  event: [
    {
      name: "Resepsi Pernikahan",
      date: "2026-12-12 08:00:00",
      start_event: "08:00",
      end_event: "14:00",
      time_zone: "WIB",
      location: "Gedung TamuNelo",
      address: "Jl. Melati No. 12, Bandung",
      url: "https://maps.google.com/maps?q=Bandung&output=embed",
      description: "https://maps.google.com/?q=Bandung",
    },
  ],
  allEvents: [
    {
      name: "Akad Nikah",
      date: "2026-12-12 08:00:00",
      start_event: "08:00",
      end_event: "10:00",
      time_zone: "WIB",
      location: "Masjid Al-Melati",
      address: "Jl. Melati No. 12, Bandung",
      url: "https://maps.google.com/maps?q=Bandung&output=embed",
    },
    {
      name: "Resepsi Pernikahan",
      date: "2026-12-12 11:00:00",
      start_event: "11:00",
      end_event: "14:00",
      time_zone: "WIB",
      location: "Gedung TamuNelo",
      address: "Jl. Melati No. 12, Bandung",
      url: "https://maps.google.com/maps?q=Bandung&output=embed",
    },
  ],
  timeEvent: { start_event: "08:00", end_event: "14:00" },
  frontPage: { front_page: "/img/bg-9.png" },
  backgroundImage: { background_image: "/img/bg-9.png" },
  firstSectionImage: { first_section_image: "/img/bg-12.png" },
  captions: [
    {
      category_type: 1,
      description:
        "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami dan memohon doa restu Bapak/Ibu/Saudara/i.",
    },
    {
      category_type: 2,
      description:
        "Assalamu'alaikum Warahmatullahi Wabarakatuh. Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Kami mengundang Bapak/Ibu/Saudara/i untuk hadir memberikan doa restu kepada kedua mempelai.",
    },
    {
      category_type: 3,
      description:
        "Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika Anda ingin memberikan tanda kasih, dapat melalui transfer rekening atau mengirim kado secara langsung.",
    },
    {
      category_type: 4,
      description:
        "Bagi Bapak/Ibu/Saudara/i yang berhalangan hadir, dapat menyaksikan acara pernikahan kami melalui live streaming berikut.",
    },
    {
      category_type: 5,
      description:
        "Beberapa momen bahagia kami sebelum memasuki hari yang dinanti-nanti.",
    },
  ],
  defaultCaption: [],
  fontTitle: { font_title: "Cinzel" },
  fontContent: { font_content: "Quicksand" },
  loveStory: [
    {
      name: "Awal Bertemu",
      date: "Januari 2022",
      caption:
        "Kami dipertemukan pada sebuah kegiatan kampus dan mulai saling mengenal lebih dekat.",
      images: "/img/bg-13.png",
    },
    {
      name: "Lamaran",
      date: "Desember 2024",
      caption:
        "Dengan restu kedua orang tua, kami mengikat janji untuk melangkah ke jenjang yang lebih serius.",
      images: "/img/bg-11.png",
    },
    {
      name: "Menuju Hari Bahagia",
      date: "Oktober 2026",
      caption:
        "Kami memutuskan melanjutkan hubungan ke jenjang pernikahan. Mohon doa restunya.",
      images: "/img/bg-12.png",
    },
  ],
  bankUser: [
    {
      rekening: "1234567890",
      owner_name: "Salsabila Putri Azzahra",
      qr_path: "/img/bank2.png",
      bank: { category: "digital", path_pict: "/img/bank3.png" },
    },
    {
      rekening: "9876543210",
      owner_name: "Muhammad Rizky Pratama",
      bank: { category: "konvensional", path_pict: "/img/bank3.png" },
    },
  ],
  brideGift: {
    address: "Jl. Kenanga No. 5, Bandung",
    receive_name: "Salsabila Putri Azzahra",
  },
  preweddingPhoto: [
    { image: "/img/bg-11.png", image_crop: "/img/bg-11.png", url: "/img/bg-11.png" },
    { image: "/img/bg-12.png", image_crop: "/img/bg-12.png", url: "/img/bg-12.png" },
    { image: "/img/bg-13.png", image_crop: "/img/bg-13.png", url: "/img/bg-13.png" },
    { image: "/img/cth.jpg", image_crop: "/img/cth.jpg", url: "/img/cth.jpg" },
    { image: "/img/bg-14.png", image_crop: "/img/bg-14.png", url: "/img/bg-14.png" },
    { image: "/img/bg-17.png", image_crop: "/img/bg-17.png", url: "/img/bg-17.png" },
  ],
  preweddingGalleryVideo: [
    { url_video: "https://www.youtube.com/embed/ScMzIvxBSi4" },
  ],
  preweddingVideo: [],
  coverVideo: null,
  music: { path_music: "/testMusic.mp3" },
  liveStream: [{ platform: "Youtube", url: "https://www.youtube.com" }],
  socmed: [
    {
      platform: "Instagram",
      position: "left",
      url: "https://instagram.com/tamunelo.xyz",
      username: "@salsabila",
    },
    {
      platform: "Instagram",
      position: "right",
      url: "https://instagram.com/tamunelo.xyz",
      username: "@rizky",
    },
  ],
  isItemNotPaid: [],
};
