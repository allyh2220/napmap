// Names for the campus search, beyond the resting places in campus.js.
// Each line: the footprint's name in map3d/campusGeo.json, an English name, and
// other names people may type. Chinese names, abbreviations and most English
// names come from OpenStreetMap; English names marked * are our translation
// and should be checked against the signs on campus.
const list = `
雲平大樓|Yun-Ping Building*|行政大樓 Administration
歷史系館|History Building*|舊文學院大樓 歷史系 文學院
中文系館|Chinese Literature Building*|中文系 國文系
台文講堂|Taiwanese Literature Hall*|台文系 臺灣文學系 Taiwanese Literature
都市計劃系館|Urban Planning Building*|都計系 都市計畫學系
建築系館|Architecture Building*|建築系
建築科技大樓|Architecture Technology Building*|建築系
工業設計系館|Industrial Design Building*|大成館 工設系 Da-Cheng Hall
工業設計系二館|Industrial Design Building II*|工設二館 工設系
藝研所|Institute of Art Studies*|禮賢樓 藝術研究所
成大創意基地|NCKU C-Hub|C-Hub CHub
唯農大樓|Wei-Nung Building*|
歷史文物館|NCKU Museum Historical Gallery*|
成功廳|Cheng-Kung Hall*|國際會議廳 Conference Hall
軍訓大樓|Military Training Building*|
中正堂|Chung-Cheng Hall*|
綜合大樓|Complex Building*|光電系 Photonics
綜合二館|Complex Building II*|物理二館 物理系 Physics
資訊大樓|Information Building*|計網中心 計算機與網路中心 Computer Center
理化實驗大樓|Physics and Chemistry Laboratory Building*|理化大樓
地球科學系館|Earth Sciences Building*|地科系
數學系館|Mathematics Building*|數學系
化學系|Chemistry Building*|化學系館
物理系一館|Physics Building I*|物理系
格致堂|Ge-Chih Hall*|
國立成功大學博物館|NCKU Museum|成大博物館 National Cheng Kung University Museum
新園|Hsin-Yuan*|
測量系館|Geomatics Building|測量及空間資訊學系 Department of Geomatics
測量系教室|Geomatics Classrooms*|測量系
材料系|Materials Science Building (old)*|材料系舊館
材料科學及工程學系大樓|Materials Science and Engineering Building*|材料系 材料新館 MSE
環工系|Environmental Engineering Building*|環境工程學系
水利系|Hydraulic Engineering Building*|水利及海洋工程學系
水利系新館|Hydraulic Engineering Building (new)*|水利系
大地工程館|Geotechnical Building*|
資源工程系館|Resources Engineering Building*|資源系
資源系|Resources Engineering Building (new)*|資源系新館
工程科學系舊館|Engineering Science Building (old)*|工科系 工程科學系館
工程科學系新館|Engineering Science Building (new)*|工科系新館 工科系
資訊工程系大樓|Computer Science Building (new)*|資訊新館 資工系新館 CSIE
化學工程系館|Chemical Engineering Building|化工系 ChE
奇美大樓/電機工程系|Chimei Building (Electrical Engineering II)|奇美樓 電機系 EE
啟端館|Electrical Engineering Building III*|電機三館 電機系 EE
照坤精密儀器大樓|Henry and Julia Ma Precision Instruments Building|儀器大樓
工學院及系統系館|College of Engineering / Systems and Naval Mechatronic Engineering|工學院 系統系
航太系館|Aeronautics and Astronautics Building*|航太系 航空太空工程學系 Aerospace
科技大樓|Science and Technology Building*|微奈米中心 Micro-Nano
成大醫院|NCKU Hospital|國立成功大學醫學院附設醫院 National Cheng Kung University Hospital
門診大樓|Outpatient Building|成大醫院門診 NCKU Hospital Outpatient
醫學院|College of Medicine Building*|Medical College
醫護大樓|Medical and Nursing Building*|
統一健康大樓|Uni-President Health Building*|
護理系|Nursing Building*|護理學系
治療系|Physical and Occupational Therapy Building*|物理治療系 職能治療系 PT OT
牙醫系|Dentistry Building*|生命科學系 Life Sciences
生醫卓群大樓|Center of Biomedical Excellency & Synergy|醫學院第二研究大樓
生物醫學工程及醫學檢驗生物技術學系館|Biomedical Engineering and Medical Laboratory Science|醫技系 醫工系 BME
綠色魔法學校|Magic School of Green Technology|孫運璿綠建築研究大樓
台灣半導體研究中心台南基地|Taiwan Semiconductor Research Institute (Tainan)|TSRI
考古學研究所|Institute of Archaeology|考古所
成功創新中心|NCKU Innovation Center (Macronix Building)|旺宏館 Macronix
芸青軒學生活動中心|Yun-Ching Student Center*|芸青軒 學生活動中心
勝利健康休閑中心|Sheng-Li Health and Leisure Center*|健身房 Gym
成大新建游泳池暨球類場館|Swimming Pool and Ball Sports Hall*|游泳池 Pool
體育室|Physical Education Office*|
蘇雪林故居|Su Hsueh-Lin's Former Residence*|
靖波門|Ching-Po Gate*|小西門 Little West Gate
近海水文中心|Coastal Ocean Monitoring Center*|
成大會館|NCKU Guest House*|Zenda Suites
太子學舍|Prince Student Housing*|宿舍 Dorm
光復第一宿舍|Kuang-Fu Dorm 1*|光復一舍 宿舍 Dormitory
光復第二宿舍|Kuang-Fu Dorm 2*|光復二舍 宿舍 Dormitory
光復第三宿舍|Kuang-Fu Dorm 3*|光復三舍 宿舍 Dormitory
勝一舍|Sheng-Li Dorm 1*|勝利一舍 宿舍 Dormitory
勝二舍|Sheng-Li Dorm 2*|勝利二舍 宿舍 Dormitory
勝三舍|Sheng-Li Dorm 3*|勝利三舍 宿舍 Dormitory
勝四舍|Sheng-Li Dorm 4*|勝利四舍 宿舍 Dormitory
勝六舍北棟,勝六舍南棟|Sheng-Li Dorm 6*|勝利六舍 勝六舍 宿舍 Dormitory
勝八舍北棟,勝八舍南棟|Sheng-Li Dorm 8*|勝利八舍 勝八舍 宿舍 Dormitory
勝九舍|Sheng-Li Dorm 9*|勝利九舍 宿舍 Dormitory
學生敬業第一宿舍|Ching-Yeh Student Dorm No.1|敬業一舍 宿舍 Dormitory
敬業第二宿舍|Ching-Yeh Dorm 2*|敬業二舍 宿舍 Dormitory
敬業三舍北棟,敬業三舍南棟|Ching-Yeh Dorm 3*|敬業三舍 宿舍 Dormitory
東寧學生宿舍|Tung-Ning Student Dorm*|宿舍 Dormitory
雨豆樹公園|Rain Tree Park*|
南榕廣場|Nan-Rong Square*|Banyan Square
自強公園|Tzu-Chiang Park*|
成大公園|NCKU Park*|
自強壘球場|Tzu-Chiang Softball Field*|棒球 Baseball
自強網球場|Tzu-Chiang Tennis Courts*|Tennis
自強籃球場|Tzu-Chiang Basketball Courts*|Basketball
自強排球場|Tzu-Chiang Volleyball Court*|Volleyball
光復網球高場|Kuang-Fu Tennis Courts*|Tennis
光復籃球低場|Kuang-Fu Basketball Court (lower)*|Basketball
光復籃球高場|Kuang-Fu Basketball Court (upper)*|Basketball
光復排球低場|Kuang-Fu Volleyball Court (lower)*|Volleyball
光復排球高場|Kuang-Fu Volleyball Court (upper)*|Volleyball
`;
const shown = {
  "勝六舍北棟,勝六舍南棟": "勝六舍",
  "勝八舍北棟,勝八舍南棟": "勝八舍",
  "敬業三舍北棟,敬業三舍南棟": "敬業三舍",
  "奇美大樓/電機工程系": "奇美大樓（電機系）",
  工學院及系統系館: "工學院／系統系館",
  資源系: "資源系新館",
  生物醫學工程及醫學檢驗生物技術學系館: "醫工系／醫技系館",
};
export const landmarksByName = list
  .trim()
  .split("\n")
  .map((line) => {
    const [key, en, also] = line.split("|");
    return {
      id: "geo:" + key,
      parts: key.split(","),
      name: [shown[key] || key, en.replace("*", "")],
      also: [key, also],
    };
  });
// Other names for the resting places in campus.js.
export const alsoKnown = {
  pd: "規設院 規劃與設計學院 創產所 創意產業設計研究所 ICID College of Planning and Design",
  garden: "Rongyuan Rong Yuan Banyan Park 榕樹 公園",
  library: "總圖 成大總圖 NCKU Library",
  knowledge: "K館 K-Hall K Building 24H",
  future: "舊總圖 舊K館 Old Library",
  activity: "第一學生活動中心 一活 Student Center",
  lake: "湖 Chengkung Lake Pond",
  "kf-sports": "光復操場 田徑場 Track Stadium",
  "tc-sports": "橄欖球場 自強操場 Rugby Field",
  arts: "文學院 College of Liberal Arts Humanities",
  science: "理學院 College of Sciences",
  civil: "土木系 CE",
  mechanical: "機械系 ME",
  computer: "資工系 CSIE CS",
  electrical: "電機系 EE",
  management: "College of Management Business 企管系",
  medicine: "College of Medicine Medical",
  social: "社科院 College of Social Sciences",
  bio: "生科院 生技大樓 Biotechnology Life Science",
};
