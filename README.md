# pet-naiwa
摸摸奶蛙源码

**[打开摸摸奶蛙](https://systina12.github.io/pet-naiwa/)**

直接摸、捏、拉、挠奶蛙，或者右下角打开表情谱。拖动空白处转动视角，双击空白处看特写。使用左上角的相机导出照片或动图。

## 运行与部署

这是 V24 的纯静态网页，所有动画、音效和图片导出均在浏览器内运行，不需要后端或构建步骤。

- 本地：打开 `index.html`，或在项目根目录运行 `python3 -m http.server 8080` 后访问 <http://localhost:8080/>。
- 静态主机：将 `index.html`、`frog.svg`、`pond.css` 和同级的全部 `.js` 放进网站根目录，默认文档设为 `index.html`。脚本和资源使用相对路径，部署在子目录时访问地址末尾要带 `/`。

## 声音

大笑片段来自 [NaiWaPixel](https://github.com/KBCWHY/NaiWaPixel/blob/68c62924cc439b82bab259396f1c7e10810503f0/audio/laugh.mp3)，MIT 许可及说明保留在 `voice.js`。公开版的“安迪”和“嘎嘎滴辣”采用合成音效，不包含私用录音。
