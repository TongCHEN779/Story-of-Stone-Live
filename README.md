# 石头记 · 一块石头的红楼

以石头的第一人称，按章回探索《红楼梦》的网页小游戏。点选地图上的地点，听、看、读，探索完一回的所有必经事件才能进入下一回，进度自动保存。

```bash
npm install
npm run dev        # 本地开发
npm run validate   # 校验章回数据与原文引用
npm run build      # 构建到 dist/
```

原文来自同级目录 `../Classical-Chinese`，更新原文数据：`npm run extract`。

现状：序章与第 1 回已可玩。设计与路线见 [docs/design.md](docs/design.md)。

## 画面与图片
- 场景图放在 `public/art/<场景id>.webp|jpg|png`，有图的场景直接用图；目前已有 nuwa、peak、town、study、dream、temple、farm 七张 AI 图（提示词见 `public/art/PROMPTS.md`）。
- 还没有图的场景由 `src/scenes.ts` 用代码画成水墨剪影风格（第 2 回用到 yamen、lin、zhitong、inn、mansion）。以后给它们补图，只要把同名文件放进 `public/art/`，就会自动替换。
- 总图是古地图风格（`src/mapart.ts`）。
- 画面卡顿时会自动切到“简化画面”，也可在菜单里手动切换。
