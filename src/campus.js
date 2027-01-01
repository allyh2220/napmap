// Simplified NCKU campus map. Units are map units; see toMap for GPS.
export const campuses = [
  {id: "KF", name: ["光復校區", "Kuang-Fu"], label: [285, 556], poly: [[260, 407], [467, 437], [450, 700], [206, 668]]},
  {id: "CK", name: ["成功校區", "Cheng-Kung"], label: [562, 694], poly: [[475, 435], [671, 452], [652, 720], [455, 702]]},
  {id: "SL", name: ["勝利校區", "Sheng-Li"], label: [530, 836], poly: [[455, 712], [557, 720], [556, 799], [590, 802], [592, 860], [628, 857], [629, 916], [587, 914], [572, 930], [572, 948], [534, 945], [540, 866], [486, 865], [444, 847]]},
  {id: "TC", name: ["自強校區", "Tzu-Chiang"], label: [712, 792], poly: [[684, 451], [791, 460], [773, 727], [771, 735], [766, 830], [655, 823], [660, 726], [663, 716]]},
  {id: "CH", name: ["成杏校區", "Cheng-Hsing"], label: [580, 410], poly: [[484, 299], [680, 333], [672, 434], [477, 418]]},
  {id: "LH", name: ["力行校區", "Li-Hsing"], label: [425, 394], poly: [[282, 266], [476, 297], [468, 418], [262, 391]]},
  {id: "CY", name: ["敬業校區", "Ching-Yeh"], label: [742, 396], poly: [[690, 333], [800, 352], [790, 442], [685, 428]]},
  {id: "TN", name: ["東寧校區", "Tung-Ning"], label: [719, 856], poly: [[680, 862], [758, 872], [749, 992], [694, 972]]},
];
// Places on the map. faculty: only for these faculties; without it, everyone
// can go. floor: the app has a floor plan and rooms for it. The others carry
// sample conditions until they are surveyed.
export const places = [
  { id: "pd", faculty: ["design"], floor: 5, name: ["規劃設計大樓", "Planning & Design"], x: 254, y: 462 },
  { id: "garden", kind: "outdoor", floor: 0, name: ["榕園", "Banyan Garden"], x: 346, y: 487 },
  { id: "library", kind: "study", name: ["總圖書館", "Main Library"], x: 545, y: 490, seats: 90, free: 34, temp: 24, noise: 0, privacy: 0, open: 8, close: 22 },
  { id: "knowledge", kind: "study", name: ["新K館 KnowLEDGE", "KnowLEDGE"], x: 700, y: 345, seats: 80, free: 21, temp: 23, noise: 0, privacy: 1, open: 0, close: 24 },
  { id: "future", kind: "study", name: ["未來館", "Future Venue"], x: 521, y: 750, seats: 60, free: 18, temp: 24, noise: 0, privacy: 1, open: 8, close: 22 },
  { id: "activity", kind: "social", name: ["學生活動中心", "Activity Center"], x: 334, y: 604, seats: 60, free: 26, temp: 26, noise: 2, privacy: 0, open: 8, close: 22 },
  { id: "lake", kind: "outdoor", name: ["成功湖", "Cheng-Kung Lake"], x: 402, y: 535, seats: 16, free: 9, temp: 28, noise: 1, privacy: 0, open: 6, close: 22 },
  { id: "kf-sports", kind: "sports", name: ["光復運動場", "Kuang-Fu Sports Field"], x: 246, y: 622, seats: 40, free: 31, temp: 29, noise: 2, privacy: 0, open: 6, close: 22 },
  { id: "tc-sports", kind: "sports", name: ["自強運動場", "Tzu-Chiang Sports Field"], x: 728, y: 535, seats: 40, free: 29, temp: 29, noise: 1, privacy: 0, open: 6, close: 22 },
  { id: "arts", faculty: ["arts"], name: ["修齊大樓", "Hsiu-Chi Building"], x: 429, y: 452, seats: 40, free: 17, temp: 26, noise: 1, privacy: 1, open: 8, close: 22 },
  { id: "science", faculty: ["science"], name: ["理學教學大樓", "Science Building"], x: 493, y: 455, seats: 50, free: 22, temp: 26, noise: 1, privacy: 1, open: 8, close: 22 },
  { id: "civil", faculty: ["engineering"], name: ["土木工程系館", "Civil Engineering"], x: 619, y: 530, seats: 36, free: 12, temp: 24, noise: 1, privacy: 1, open: 8, close: 22 },
  { id: "mechanical", faculty: ["engineering"], name: ["機械工程系館", "Mechanical Engineering"], x: 754, y: 645, seats: 36, free: 15, temp: 25, noise: 1, privacy: 1, open: 8, close: 22 },
  { id: "computer", faculty: ["eecs"], name: ["資訊工程系館", "Computer Science"], x: 604, y: 650, seats: 40, free: 11, temp: 23, noise: 0, privacy: 1, open: 8, close: 22 },
  { id: "electrical", faculty: ["eecs"], name: ["電機工程系館", "Electrical Engineering"], x: 692, y: 682, seats: 44, free: 19, temp: 24, noise: 1, privacy: 1, open: 8, close: 22 },
  { id: "management", faculty: ["management"], name: ["管理學院", "Management"], x: 429, y: 606, seats: 48, free: 20, temp: 24, noise: 1, privacy: 1, open: 8, close: 22 },
  { id: "medicine", faculty: ["medicine"], name: ["醫學院", "Medicine"], x: 546, y: 361, seats: 56, free: 23, temp: 23, noise: 0, privacy: 1, open: 8, close: 22 },
  { id: "social", faculty: ["social"], name: ["社會科學院", "Social Sciences"], x: 340, y: 362, seats: 40, free: 16, temp: 26, noise: 1, privacy: 1, open: 8, close: 22 },
  { id: "bio", faculty: ["bio"], name: ["生物科技大樓", "Bioscience"], x: 410, y: 322, seats: 36, free: 14, temp: 24, noise: 0, privacy: 1, open: 8, close: 22 },
];
// GPS to map units, fitted to the gate coordinates on the official NCKU map.
const scale = 60174,
  origin = { lat: 22.999, lng: 120.219, x: 496.2, y: 545.9 };
const squeeze = Math.cos((23 * Math.PI) / 180);
export const toMap = (lat, lng) => ({
  x: origin.x + (lng - origin.lng) * squeeze * scale,
  y: origin.y - (lat - origin.lat) * scale,
});
export const inside = ({ x, y }) => x > 190 && x < 815 && y > 250 && y < 1010;
// The campus a point lies in, if any.
export const campusAt = ({ x, y }) =>
  campuses.find(({ poly }) => {
    let within = false;
    poly.forEach(([x1, y1], i) => {
      const [x2, y2] = poly[(i || poly.length) - 1];
      if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1)
        within = !within;
    });
    return within;
  });
// Straight-line distance; one degree of latitude is about 111,300 m.
export const metres = (a, b) =>
  (Math.hypot(a.x - b.x, a.y - b.y) / scale) * 111300;
