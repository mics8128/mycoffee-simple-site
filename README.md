# 買咖啡 MyCoffee 官方網站

https://mycoffeetaiwan.com — Next.js 16（App Router），部署在 Vercel。

## 頁面

| 路徑 | 內容 |
|---|---|
| `/` | 首頁：來店資訊、品牌故事摘要、空間與 15 人包廂、常見問題（FAQPage 結構化資料） |
| `/story` | 完整品牌故事（AboutPage） |
| `/visit` | 交通與來店指南：車站距離、營業時間、早餐時段、座位與包廂、來店 FAQ |
| `/meeting` | 15 人包廂與會議空間：設備、電話與 LINE 詢問方式 |
| `/breakfast` | 平日早餐：供應時間、搭配與預訂取餐 |
| `/coffee` | 咖啡豆、濾掛與季節禮盒（禮盒段落過季要改） |
| `/links` | 社群自介用連結頁：LINE、iCHEF 點餐/訂位、導航、電話、IG/FB/Threads |
| `/privacy` | 隱私權說明：Google Analytics 與 Cookie 用途、Cookie 設定、外部網站（`noindex`，不列入 sitemap、不統計） |
| `/llms.txt` | 給 AI 助理與 AI 搜尋的品牌事實摘要（[llms.txt](https://llmstxt.org)） |
| `/sitemap.xml`、`/robots.txt` | 搜尋引擎索引 |

## 修改資料

店名、地址、電話、營業時間、所有外部連結、品牌故事摘要、FAQ 與 schema.org 資料都在 `src/config/site.ts`，改一處，首頁、連結頁、llms.txt 與結構化資料會一起更新。

圖片規則見 `docs/adr/0001-authentic-imagery-boundary.md`：AI 生成圖只能當情境示意，畫面上必須標註「AI 生成情境示意，非店內實景」。

## 網站分析

在 Vercel 建置前設定本站專用的 `NEXT_PUBLIC_GA_MEASUREMENT_ID`（`G-` 加 10 碼大寫英數），並關閉 GA4 網頁串流的「加強型評估」，避免瀏覽器記錄變更重複計數。移除變數後重新建置即可停用。

只統計 `/`、`/story`、`/visit`、`/meeting`、`/breakfast`、`/coffee`、`/links` 七頁的瀏覽與導流點擊（`src/components/page-views.ts` 的 `publicPages`）。點擊不代表已到店、訂位或成交。每次開啟網站先向本站確認地區，拒絕或無法確認時不載入 Google Analytics。`/privacy` 是給一般訪客的通用說明（用途、瀏覽器管理 Cookie、Google 停用外掛、外部網站適用其政策），不寫技術細節；改分析設定時確認該頁仍然正確。頁尾與 `/links` 連往 `/privacy` 用一般 `<a>`：整頁重新載入，進入隱私頁時不會沿用已載入的 GA；不要改成 Next `<Link>`。之後若在同一頁面用瀏覽器返回到 `/privacy`，`publicPages` 的路徑檢查仍會擋下瀏覽與點擊事件。

在 GA4「報表 → 互動 → 事件」按事件名稱查次數：導航 `directions_click`、蝦皮 `shop_click`、LINE `line_click`、電話 `phone_click`、一般訂位 `reservation_click`、菜單 `menu_click`、早餐預訂 `breakfast_order_click`、外送 `delivery_click`。要在探索報表分辨來源頁與外送平台，可將 `source_page`（站內路徑）和 `destination`（固定目的代號）註冊為事件範圍自訂維度。

## 開發

```bash
bun install
bun run dev      # http://localhost:3000
bun run check    # lint + build + 整合測試
```
