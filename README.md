# 千禧像素圣诞表白小天地 · Christmas Confession Adventure (MCCA104 A2 Edition)

一个零后端、开箱即用的 **千禧像素网页美学（Y2K / Millennial Pixel Web Aesthetics）** 圣诞祝福与表白互动冒险网站。专为 **MCCA104 *Engaging Media* Assessment 2 (Remediation Project)** 精简打造：移除所有隐藏彩蛋、多结局与版权依赖，保留一条清晰流畅的单线体验流程（首页 → 输入名字 → 翻牌找回 BINGO 线索 → 迷宫四关小游戏 → BINGO 明信片与专属圣诞来信）。

## 核心特色

- **单线流畅体验，零隐藏门槛**：无需攻略即可一次性走完全部流程并读到完整圣诞来信（`home → memories → maze [packing → sea → piano → marketing → santa] → ending`）。
- **千禧复古手账美学**：羊皮纸、酒红丝绒边框、复古弹窗、闪粉 GIF 贴纸、留言板与访客计数器。
- **自定义收件人与署名**：进入收件人确认弹窗时输入名字，标题、信封、雪橇偷名字剧情、迷宫角色与终点来信均实时同步。
- **零后端专属表白链接生成器**：点击导航栏、侧边栏或页脚的「♡ 制作我的表白链接」，支持：
  - **短链编码（默认）**：`?c=<Base64URL-UTF8-JSON>`
  - **明文参数**：`?to=TA的名字&from=你的署名&msg=表白正文&contact=https://...`
- **公版旋律与内置 Web Audio 八音盒**：乐器关采用公版 *Jingle Bells*（1857）简谱，背景音乐全程使用 Web Audio API 实时合成，无外部版权音频文件与 404 请求。
- **通用像素风 BINGO 卡片**：矢量 SVG 卡片替换真实照片，无个人隐私泄露；外部联系方式仅允许 `http://` / `https://`，默认隐藏。

## 链接参数说明

| 参数 | 说明 | 默认值 |
| --- | --- | --- |
| `c` | Base64URL 编码的 JSON 载荷（优先级低于显式参数） | 无 |
| `to` | 收件人名字（最多 24 字） | 弹窗手动输入 |
| `from` | 寄信人署名（最多 24 字） | 送礼物的那个人 |
| `msg` | 终点圣诞来信自定义正文（最多 1800 字，空一行分段） | 通用浪漫圣诞信 |
| `contact` | 来信末尾选填联系链接（仅限 `http/https`） | 默认隐藏 |

## 本地运行

```bash
python3 -m http.server 8765
```

浏览器打开 `http://127.0.0.1:8765/` 即可体验。

## GitHub Pages 部署

推送到公开仓库 `main` 分支（根目录含 `.nojekyll`），在 `Settings → Pages → Build and deployment` 选择 `Deploy from a branch` → `main` / `(root)` 保存即可。
