# napmap ｜ 成大校園休憩地圖

[開啟線上展示](https://napmap-ncku-icid.trustworthyclover4.chatgpt.site) · [程式與資料說明](TECHNICAL.md)

這是組員共同開發版。座位與環境是模擬資料，留言存在各自瀏覽器。推送到 GitHub 後不會自動更新展示網址。一般展示不需要 API 金鑰。

## 明天一起做一次

1. 公開專案可直接下載。要推送分支到這個專案，請先接受組長的協作者邀請。安裝 [Node.js LTS](https://nodejs.org/)、[GitHub Desktop](https://desktop.github.com/) 和 [VS Code](https://code.visualstudio.com/)。在 GitHub Desktop 登入接受邀請的帳號。
2. 在 [GitHub 專案](https://github.com/allyh2220/napmap) 按 **Code → Open with GitHub Desktop → Clone**，選電腦上的存放位置。只想試跑也可以選 **Code → Download ZIP** 並解壓縮。要交回修改請用 Clone，ZIP 沒有 Git 歷史。
3. 用 VS Code 開啟有 package.json 的資料夾，從 Terminal → New Terminal 開終端機，依序執行以下兩行。首次安裝需要網路。

```sh
npm ci
npm run dev
```

4. 點終端機顯示的 Local 網址，通常是 http://127.0.0.1:5173/ 。地圖會直接開在 5F；用樓層按鈕切換位置，點房間標記查看空間和評價。語言與身分可在右上角切換，日期、時間等示範控制在「地圖選項」。保持終端機開著，修改檔案並存檔就可在瀏覽器查看。按 Ctrl+C 停止。下次直接執行 npm run dev，依賴版本更新後再跑 npm ci。

## 每個人怎麼交回修改

1. 開工前在 GitHub Desktop 選 main，按 Fetch origin，有 Pull origin 就按。再從 Current Branch → New Branch 建自己的分支，例如 feat/campus-avatar。每人每項工作用不同名稱。
2. 用 VS Code 編輯。可先試改 src/main.jsx 或 src/InteractiveMap.jsx 的一行文字，存檔後確認中英文和手機畫面。完成後在終端機執行 npm run build，確認沒有錯誤。
3. 回 GitHub Desktop 的 Changes，只勾自己的修改。不要提交 .env、金鑰、node_modules 或個人資料。Summary 寫明改動，按 Commit to 你的分支。這一步只存在電腦。
4. 第一次按 Publish branch，之後按 Push origin，這一步才會上傳。在 GitHub 按 Compare & pull request，確認 base 是 main，填修改說明、測試方式及截圖，按 Create pull request。
5. 由一位整合者檢查 Files changed 和畫面，確認後按 Merge pull request → Confirm merge。大家切回 main 再 Fetch / Pull。遇到衝突先和改同一檔案的人確認，不要強制推送。

## 可以怎麼分工

| 工作                 | 入口檔案                                               |
| -------------------- | ------------------------------------------------------ |
| 校園小人與像素地圖   | src/Campus.jsx                                         |
| 地圖入口、配色和版面 | src/main.jsx、src/InteractiveMap.jsx、src/studio.css   |
| 樓層、座位及場地預約 | src/InteractiveMap.jsx、src/spaces.json、src/events.js |
| 評價與留言           | src/Reviews.jsx、src/reviews.css                       |
| 到場打卡與資料同步   | src/visit.js、src/model.js                             |

如果 npm 找不到，安裝 Node.js 後重新開 VS Code。如果找不到 package.json，確認開的是專案根目錄。Windows PowerShell 若擋下 npm.ps1，可改用命令提示字元執行 npm.cmd ci 和 npm.cmd run dev。
