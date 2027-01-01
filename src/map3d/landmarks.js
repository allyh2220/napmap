// Which footprint in campusGeo.json belongs to a place in campus.js.
// building: its name there. area: the kind and name of an outdoor area.
// Medicine has none: its pin stands on the hospital, not on the college.
export const landmarks = {
  pd: { building: "規劃設計大樓" },
  library: { building: "總圖書館" },
  knowledge: { building: "新K館" },
  future: { building: "未來館" },
  activity: { building: "第一學生活動中心" },
  arts: { building: "修齊大樓" },
  science: { building: "理學教學大樓" },
  civil: { building: "土木系" },
  mechanical: { building: "機械工程系館" },
  computer: { building: "資訊工程學系" },
  electrical: { building: "電機工程系館" },
  management: { building: "管理學院" },
  social: { building: "社科院" },
  bio: { building: "生科大樓" },
  garden: { area: "榕園" },
  lake: { area: "成功湖" },
  "kf-sports": { area: "光復操場" },
  "tc-sports": { area: "國立成功大學橄欖球場" },
};
// Storeys come from OpenStreetMap. Where it has none, these are guesses by
// type of building: dormitory, flats, university, other.
const guess = { d: 4, a: 4, u: 3, h: 3, s: 3, c: 1, g: 1, k: 2 };
export const storeys = (b) => b.levels ?? guess[b.use] ?? (b.name ? 2 : 1);
// Heights are compressed (about 70% of real scale), so that towers stay
// recognisable without hiding what is behind them.
export const height = (levels) => 1.6 + levels * 1.3;
