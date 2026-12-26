# PopWish 祝福盒（原創互動生日賀卡）

線上版：https://kenzie1222624-source.github.io/popwish-card/

把想說的話裝進禮物盒，傳給朋友拆開。首頁只有一顆「寫一張給朋友」按鈕 → 填寫祝福、挑緞帶顏色 → 產生專屬連結 → 朋友打開後往上滑（或點按鈕）拆禮物、吹蠟燭許願，看到原創拼貼風生日賀卡與專屬郵戳，可分享到 LINE。

整站品牌、文案、版面、插畫、信封／禮物盒與音樂都是原創或程式產生，沒有使用外部素材或他人的設計。

## 使用流程

1. 手機或電腦打開上方線上網址
2. 首頁按「寫一張給朋友」，填名字、對象、祝福內容、署名，選緞帶顏色（番茄紅、晴空藍、芥末黃、薄荷綠、粉紅），按「裝進禮物盒」
3. 畫面出現指定緞帶顏色的禮物盒與「拆開祝福」按鈕，可先按右上角「開啟生日音樂」
4. 在禮物盒上往上滑／往上拖，或直接按「拆開祝福」：緞帶與盒蓋彈起、彩紙噴出，接著顯示生日賀卡
5. 賀卡下方可「分享到 LINE」「收藏祝福卡」「再寫一張」

## 賀卡上的互動

1. 吹蠟燭許願：點蛋糕上 5 支蠟燭會冒出小煙、火焰熄滅；全部吹熄後播放星星飛出的許願動畫，並顯示「願望已送達」小紙條
2. 重新點燃：點蛋糕（或再點一次吹熄的蠟燭）可以重新點燃，再許一次願
3. 緞帶主題：表單選的緞帶顏色會跟著網址 `ribbon=` 走，禮物盒、按鈕、紙膠帶、賀卡重點色與郵戳都一起換色
4. 專屬郵戳與編號：依 from、to、msg、sign、ribbon 自動算出復古郵戳（例如「好運 +1」「快樂限定」「壽星專用」）與編號（例如 No. 0427）；同一條連結永遠相同
5. 低調彩蛋：點氣球會彈跳、點笑臉雛菊會眨眼；在頁面空白處輕點會飄出幾片小彩紙或音符
6. 拆禮物手感：往上滑（手機）或往上拖（桌機）禮物盒時，盒蓋會跟著抬起；拉過門檻才拆開，沒拉夠會彈回，直接點一下禮物盒也能拆

## 自訂內容

方法一：首頁按「寫一張給朋友」，填完表單後網址會帶上專屬參數，複製網址分享給朋友即可。

方法二：直接改網址參數：

```text
index.html?from=小安&to=媽咪&msg=第一行%0A第二行%0A第三行&sign=小安&ribbon=mint
```

| 參數 | 說明 | 預設 |
| --- | --- | --- |
| from | 你的名字（標題「○○ 準備了一份生日祝福」） | Kenzie |
| to | 給誰（不用加「給」） | 親愛的朋友 |
| msg | 祝福內容，`%0A` 換行，最多 8 行、220 字 | 預設原創生日祝福 |
| sign | 署名，不填同 from | 同 from |
| ribbon | 緞帶顏色：`tomato`、`sky`、`mustard`、`mint`、`pink` | `tomato`（番茄紅） |

沒有帶任何參數時，首頁只會顯示一顆「寫一張給朋友」按鈕；只帶 `ribbon` 參數也會直接進入拆禮物頁。

預設祝福：

```text
今天先把煩惱放在一旁，
蛋糕切大塊一點，笑聲留久一點。
願你新的一歲，
想去的地方都有路，
想見的人都在身邊。
生日快樂！
```

## 部署與分享

1. 部署在 GitHub Pages：https://github.com/kenzie1222624-source/popwish-card
2. `index.html` 的 `og:url`、`og:image` 已填好完整網址，分享到 LINE 會有 1200×630 預覽圖
3. 若改放到別的網域或 repo，記得同步修改 `index.html` 的 `og:url`、`og:image` 與 `tools/line-flex.json`
4. 按「分享到 LINE」會把目前網址複製到剪貼簿並開啟 LINE 分享，對方點開就能拆禮物
5. LINE 聊天室的大圖卡片是 LINE 官方帳號的 Flex Message，需要自己的官方帳號與 Messaging API Token；沒有的話直接用「分享到 LINE」傳網址，LINE 會依 `og:image` 顯示預覽圖
6. 已附 Flex 模板：`tools/line-flex.json`

## 檔案

| 路徑 | 說明 |
| --- | --- |
| index.html | 頁面、SEO／OG meta、禮物盒 SVG、內嵌的互動賀卡 SVG（ART 標記之間） |
| styles.css | 晴空藍放射光芒、漂浮紙片、禮物盒、緞帶主題色、賀卡互動、郵戳、表單樣式 |
| script.js | 流程、滑動拆禮物與彩紙動畫、蠟燭許願、彩蛋、緞帶切換、郵戳編號、表單、收藏、分享、Web Audio 音樂 |
| assets/card-art.svg | 原創拼貼風生日賀卡圖（800×820，程式產生；同時內嵌到 index.html） |
| assets/og-image.jpg | LINE 分享預覽圖（1200×630，含郵戳與互動標籤） |
| assets/favicon.svg | 網站圖示 |
| assets/Fredoka-Variable.ttf、TitanOne-Regular.ttf | 英文字型（SIL OFL，授權檔在 assets/OFL-*.txt） |
| tools/make_art.py | 重新產生 `assets/card-art.svg` |
| tools/embed_art.py | 把最新的 `assets/card-art.svg` 內嵌回 `index.html` |
| tools/og.html | 重新產生 `assets/og-image.jpg` 的畫面 |
| tools/line-flex.json | LINE Flex Message 模板 |

重新產生賀卡插畫（需 Python）：

```text
python tools/make_art.py
python tools/embed_art.py
```

再用 Playwright 以 1200×630 截圖 `tools/og.html` 即可更新 `assets/og-image.jpg`。

## 原創聲明

1. 賀卡插畫：三層蛋糕、蠟燭、氣球、笑臉雛菊、棋盤格與標題字，全部由 `tools/make_art.py` 以程式繪製的原創 SVG
2. 頁面插畫：禮物盒、緞帶、紙膠帶、郵戳、漂浮紙片、許願星星與小彩紙皆為原創 SVG／CSS／程式
3. 互動設計：滑動拆禮物、吹蠟燭許願、緞帶主題、郵戳編號與氣球／雛菊彩蛋都是本專案原創，沒有使用外部套件
4. 音樂：`script.js` 內的 Web Audio 合成原創 4/4 拍 C 大調輕快小曲（112 BPM、8 小節循環），沒有外部音檔
5. 品牌與文案：PopWish 祝福盒、標題、按鈕文字、預設祝福與郵戳文案皆為原創

## 注意

1. 直接在 `file://` 開啟時無法分享到 LINE，需用部署後的 https 網址
2. 賀卡下方按鈕在 360px 小螢幕可能需要往下滑一點才看得到
3. 賀卡插畫是內嵌 SVG（非圖片），點蠟燭、蛋糕、氣球與雛菊才能互動；`assets/card-art.svg` 是同一份圖的原始檔，供 OG 預覽與重新內嵌使用
