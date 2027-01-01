# napmap ｜ 成大創意商品設計團隊原型

規劃設計大樓 1F、5F、6F 及榕園。課表為部分公開紀錄，座位、環境、開放時段、評分、權限與插圖為模擬，不能用於實地導航或治安判斷。預設台灣繁中，可切換英文。

## 本機執行

解壓縮後，在含 package.json 的資料夾開終端機。建議 Node.js 22.12 以上及 npm。

```sh
npm ci
npm run dev
```

開啟 http://127.0.0.1:5173 ，若埠號被占用則依終端顯示。Ctrl+C 停止。安裝需連網，Local Demo 不需金鑰或後端。手機實機可在可信任的同一 Wi-Fi 執行 npx vite --host 0.0.0.0，手機開終端的 Network 網址。此時同網路可連開發站，請關閉 AI 後端，展示完停止服務。

## 進入 napmap

每次重開直接顯示 5F 地圖。用樓層按鈕切換 1F、5F、6F 或榕園，點標記開啟空間詳情；點空間星等可查看及撰寫評價。語言與模擬身分在頁首切換，日期、時間及新增空間收在「地圖選項」。外系學生僅見可選地點。按右上角叉號、Esc 或空白背景返回地圖。main.jsx 管理共用狀態及原生 dialog，InteractiveMap 將選取的空間 ID 傳回。沿用 hr1 保留舊回報。

## 課堂展示

1. 切換至 1F，選 5118 教室，查看課表與回報空位 0。一般回報會以最新值覆寫狀況與適合度，保留歷史。安全回報單獨顯示，無通報校方功能。
2. 轉到 5F，切換外系學生，研討室及研究生研究室會隱藏。新增空間會在當前樓層自動選用預留位置，可新增數量受預留位置限制。自填名稱與心得保留原文。
3. 回到創產所身分，點房間標記開啟詳情並查看評價。開始計時後可以關閉對話框，從計時中按鈕返回。重新整理會結束計時。
4. 選榕園，在「地圖選項」將模擬時間從 17:59 改成 18:00，查看提醒。預設依裝置時鐘顯示台灣時間（UTC+8）。手動選星期或時間即進入模擬，按「回到現在」恢復即時顯示，不影響回報時間與倒數。
5. 在同一瀏覽器重新整理確認資料仍在。要重新載入種子資料，可在開發者工具 Application → Local Storage 移除該站 hr1 再重新整理，會清除該站所有原型紀錄。

## 分工與資料契約

- src/main.jsx 管理選取、語言、角色、對話框及共用狀態。src/style.css 的 :root 管理設計變數。各元件與檔名對應。
- 地圖組可替換 src/InteractiveMap.jsx 的 default export，接收 spaces（已依權限與樓層篩選）、selected（ID）、onSelect(id)、floor、h、t(中,英)。人數僅保留於資料與圖釘的無障礙名稱，不再繪製小人。請維持按鈕或鍵盤操作入口。新增空間的座標配置目前在 ReportForm.jsx。
- src/spaces.json 為陣列。id 是穩定且唯一的字串，name 為 [繁中,英文]，floor 為 1、5、6 或 0（榕園），x/y 為從左上角起算的百分比。seats 是總席數，free 是估計空位，temp 為攝氏度，noise 和 privacy 採 0 低、1 中、2 高，score 為 1–5 星。access 為 all 或 icid，open 含起始整點，close 不含結束整點，24 代表當天結束。simulated 固定 true，source 為 demo 或 student，at 為 ISO 8601。
- src/model.js 的 repository.load/save 讀寫 {spaces,reports,sessions}。一般回報是空間快照加 note，安全回報為 {id,safety:true,note,at}，計時為 {id,minutes,at}，計時 at 採 Unix 毫秒。localStorage 限相同瀏覽器、設定檔及來源，無跨裝置同步。角色僅模擬，勿填個資。導入資料庫時將 load 改為非同步初始化，save 拆成新增空間、回報、計時事件，伺服器需驗證身分、權限與欄位，交易更新空位並以空間 ID 關聯事件。
- rank 先限制權限已篩選的候選、空位、環境與完整休息時段，再按評分、噪音、隱私與溫度加權。10 分鐘內優先目前樓層，不計 GPS 或步行時間。

舊版推薦模組跨地點評估接下來 15 分鐘。安靜小睡只列低噪音，涼爽放鬆限 25°C 以下（含），寫作業限可讀書空間；目前不在地圖操作流程中。

## 選配 OpenAI

偏好推薦與 OpenAI 連線保留在舊模組中，目前不由地圖介面呼叫。若未來重新啟用推薦，才需設定 VITE_AUTO_PICKS=true 並重啟 Vite，部署時需重新建置。

若重新掛回推薦 UI，在本目錄建立 .env，設定 OPENAI_API_KEY 與 OPENAI_MODEL（使用帳號支援 Responses API 的模型）。請勿加 VITE_ 前綴、提交或分享 .env。另開終端執行 npm run api，保留 Vite。可能產生費用。

Vite 將 POST /api/recommend 代理到 127.0.0.1:8787 的 server.mjs。JSON 請求含 candidates（id、floor、temp、privacy、noise、score、free）與 p（minutes、env、private、need、floor），不含心得。回應為 {"id":"hr-01"}。金鑰只在 Node 使用。逾時、服務未啟動、無效 ID 或模型失敗均回到本機排序。正式部署需自行配置反向代理、驗證與限流，勿公開此開發伺服器。

## 驗證與協作

安裝 Google Chrome，保持 5173 的 Vite 執行，在另一終端執行 npx playwright test map.spec.js。此測試涵蓋直接開啟地圖、手機寬度及評價。npm run build 產生 dist 靜態檔。建議每項功能各開 Git 分支，保留 package-lock.json，合併前跑兩項驗證。請勿分享 node_modules 或 .env。

## 5F 與 6.5 樓實查

依團隊提供的成大地理資訊系統截圖重畫相對位置。5F 中央開放區的椅子、沙發與使用方式來自學生說明。5152、5153 為研討室，5155、5156、5157 為研究生研究室。6.5 樓研究室沿用校圖 6F 圖層。辦公室與教師研究室僅作識別。使用權限暫以中央區全校可見、其餘限創產所模擬。外系看不到無可選地點的樓層。

gisId、area（平方公尺）、gisCapacity 保留截圖原值。校圖容納數 0 不換算為座位。11 個預設地點一律先以 10 席模擬，初始空位 2–9 席。新增空間預填 10 席、8 空位。舊紀錄僅補空值，保留已有數據。seats、free、at 可為 null，代表尚無總數、空位回報或時間。點「回報狀況」可分開填總數與空位，只有確認沒有空位才填 0。選「寫作業」僅考慮 study 為 true 的場地，優先推薦已有空位回報的地點。環境、評分與時段均為展示值。

實查請記錄房號、日期時間、可使用椅子與沙發席數、當下空位、課程或預約限制及開放對象。團隊共用版本請依 id 更新 src/spaces.json，保留 gisCapacity。舊瀏覽器優先讀同 ID 的本機紀錄，可用全新瀏覽器設定檔檢查更新。

## 115-1 排課與離場提醒

[成大歷年課程查詢](https://course-query.acad.ncku.edu.tw/index.php?c=qry11215&lang=cht) 兩個學期選單均選 11501 → 進階篩選 → 創意所 PA，14 筆中取 9 門相關週課。另查 A9、AN、A7、FZ、F3、P3、E7、F2、AA、A1。P3-064 與 PA-003 同課，僅列一次。未涵蓋所有系所、臨時借用、停課或改教室。不代表即時空教室。5112、5113 未對應到所提供的研討室，採截圖與 PA 課表一致的 5152、5153。

| 房間 | 週課時段（連堂合併）                                           |
| ---- | -------------------------------------------------------------- |
| 5117 | 本次未找到固定週課，仍需向課務組確認                           |
| 5118 | 二 09:00–12:00 創意商品設計、三 09:00–12:00 創意產業體驗（一） |
| 5152 | 一、二、四 09:00–12:00，三、四 14:10–17:10                     |
| 5153 | 三、五 09:00–12:00                                             |

[規設院常見問題第 4 項](https://cpd.ncku.edu.tw/p/412-1021-28393.php?Lang=zh-tw) 說明兩間一樓教室由課務組管理。5118 與先前地圖的辦公室分類不同，依實際排課列為教室。[暑期模組化課程](https://modular-course.web2.ncku.edu.tw/p/412-1100-27226.php?Lang=zh-tw) 列出 5117 的 8/17–21、8/24–28，5118 的 7/13–17、8/31–9/4，均不當作常態週課。

src/classes.json 存 room、title（中文）、titleEn（英文）、code、day（週日 0）、start 與 end（午夜起算分鐘）。換學期時更新此檔與學期文字。src/schedule.js 合併到地點供畫面判斷。展示可選週二 08:39 → 08:40 → 09:00 → 12:00，觀察 5118。從課前 20 分鐘至下課前停止新計時，跨過離場時間的休息長度也排除。倒數以實際經過時間運行。此為循環模擬週，未同步日曆，僅網頁內提醒，無背景推播。2F 舊資料保留在本機，從介面和舊推薦排序排除。

榕園參考[校園遊記照片](https://blog.udn.com/family581110/183744783)與[觀光署資料](https://media.taiwan.net.tw/zh-tw/portal/travel/details/attraction_395000000a_001349)自行繪製。長椅點位、步道和樹冠皆為示意，須現場確認。

## 到場、續留與離場

目前介面以地圖直接選點，偏好推薦流程未列入主要操作。點開地圖標記不改變人數；在詳情按「已到現場」才計入 1 人，已知空位同步扣 1。沒有原始人數時顯示至少 1 人。人數表單為選填，填入的是包含自己的總人數，直接取代估計，不額外加 1。

- 同一瀏覽器僅保留一處在場紀錄。每隔 15 分鐘在地圖提醒，其他對話框開啟時延後。「我還在現場」更新時間，不累加人數。可跳過表單或延後提醒。依實際經過時間計算，與課表模擬鐘分開。未自動退場，忘記離開可能留下過期估計。無跨裝置同步或背景推播。
- 「我已離開」先扣回 1 人，再開選填問卷。評分 1–5 星及體感溫度可分開填，跳過不影響離場。回饋記在詳情與統計，不覆寫攝氏溫度或原有評分。
- src/visit.js 管理人數和提醒間隔，src/Visit.jsx 提供表單。hr1 的 visit 為 {id,confirmed,remind} 或 null，people 為估計人數，seen 為毫秒時間戳。survey 回報含 score 及 feel（1 偏冷、2 舒適、3 偏熱）。415 × 748 測試用模擬時鐘驗證定時提醒。

## 房間推薦

model.js 保留偏好排序邏輯供後續迭代；目前地圖介面不提供推薦表單，直接以樓層標籤與空間標記瀏覽。5F 各室的環境差異為展示設定，學生回報優先。

## 視覺交接

src/studio.css 在 style.css 後載入，集中管理提案色票與各畫面的樣式。深綠與橘色為設計提案，未核對官方識別。首頁插畫為 src/siesta.svg，字標圖形在 main.jsx。室內平面不繪製樹木，Garden 才使用 Tree。previews 內為 415px 寬手機預覽。

PA-006 的 possibleRoom 表示學生提供的待核實地點。5153 週三 08:40–12:00 標為待確認，暫停自動推薦，可現場確認後手動使用。查證後更新 room 並移除 possibleRoom 即恢復一般課表規則。

## 評價與留言

點空間星等讀取完整列表。src/Reviews.jsx 整合一般回報、離場問卷及留言，安全回報獨立顯示。詳情預覽有幫助票數最高的兩筆，同票看時間。星等平均只採有評分的項目，包含標示為模擬的範例；沒有評分時顯示空間預設值。留言不改寫空位或推薦模型。hr1.reports 存新評價，hr1.likes 依留言識別碼記錄本機是否投票，重按可取消。6.5F、Open Space、榕園樹蔭附示範留言與票數。發佈靜態版仍不跨裝置分享。

繁中入口標題使用粉圓 Huninn 400 的本機字元子集，授權見 public/fonts/Huninn-OFL.txt。修改標題時可更新字元子集。打包靜態站時請包含 dist/fonts。


## 匿名統計與學期報告

- 使用者在首次設定第 4 步或選單「分享匿名統計」選擇是否分享，無預設值。未同意時不記錄；改為不分享會刪除本機紀錄。
- src/usage.js 的 count() 將紀錄存入 localStorage 的 napmap-usage：{share, entries}。欄位為 kind、at（台灣日期與小時）及 space、campus、minutes、score、feel、missing。不含姓名、頭像、學院、定位或文字。
- kind：search（missing 表示沒有空間符合的需求）、view、arrive、leave、timer、feedback、safety、idea。
- src/Report.jsx 以 summarise() 從紀錄計算報告。src/sampleUsage.js 產生固定的模擬紀錄，不與真實紀錄混合。
- 目前沒有上傳。接上資料庫時，在 count() 寫入後傳送同一筆紀錄，並更新 ShareChoice 的說明文字。「小於 5 筆不顯示」需在資料庫端執行；若只隱藏一格，仍可由總數推算，須一併處理。
- 紀錄以次數計算，無法得知不同人數。

## 3D 校園地圖 / 3D campus map

- `src/CampusMap.jsx` 仍負責圖釘、GPS、推薦與面板；`src/map3d/Stage.jsx` 在其下方顯示 three.js 模型。兩者共用 `src/map3d/projection.js` 的固定斜角正投影，因此永遠對齊。
- `campusGeo.json`: footprints, storeys, roads, paths, trees and entrances from OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0; keep the credit on the map). Coordinates are map units, converted with `toMap` in `campus.js`.
- `campusScene.js` builds the campus, `gardenScene.js` builds Rongyuan from the layout in `gardenPlan.js`, `kit.js` holds shared materials, trees, benches and people.
- `landmarks.js` links places to footprints and holds the height rule. Storeys missing in OpenStreetMap are guessed there by building type. `roofs.js` sets the height each pin stands at: update it together with a building's storeys.
- `layout.js` keeps pins and names apart. Detail fades in while zooming: see `view()` in `campusScene.js`.
- Without WebGL the flat map and the drawn garden are shown instead.
- Tests: `npx playwright test map3d.spec.js` with the dev server running.
- Search: `src/MapSearch.jsx`. Names, abbreviations and English names are in `src/campusNames.js`; English names marked `*` there are our own translation and need checking. `map3d/finder.js` finds the footprint.
- Animals: `map3d/strollers.js` moves up to five decorative animals (`animals.js`) along the campus paths. `walkways.js` leaves out every point that is near or hidden by a building, tree or water. They stand for nobody and use no occupancy or location data. They keep away from pins, names and buttons, stop when the page is hidden, and stand still when the phone asks for less motion.
- Floor plans use line symbols for restrooms and stairs: `PlanIcon` in `InteractiveMap.jsx`.
- Weather: `src/weather.js` asks Open-Meteo (free for non-commercial use, no key, CC BY 4.0: keep the credit) for the campus every 15 minutes. `limits` holds when wind and heat are shown. `src/Weather.jsx` draws rain, wind and heat on the campus map and in the garden only. Demo weather: map options on any floor plan.
