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
- 目前所有场景都用 `src/scenes.ts` 里的代码画成水墨剪影风格，图层会随对话变化（谁出场、灯火、天色等）。
- 以后想给某个场景换成 AI/手绘图：把图放进 `public/art/<场景id>.jpg|webp|png`，并把场景 id 加进 `src/scenes.ts` 的 `ART_SCENES`。图会盖住矢量画，但该场景的分层变化会失效，所以建议等全书成型后再统一替换。已生成的 7 张图（nuwa/peak/town/study/dream/temple/farm）暂存在 `public/art/`，目前未启用。
- 总图是古地图风格（`src/mapart.ts`）。换地点时直接转场，不弹出总图；玩家随时可点“总图”查看已去过的地点。
- 画面卡顿时会自动切到“简化画面”，也可在菜单里手动切换。
