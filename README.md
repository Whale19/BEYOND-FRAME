# BEYOND FRAME · 空间海报

**[在线体验五张互动海报](https://whale19.github.io/BEYOND-FRAME/)** · **[下载完整项目包 · 1.02 GiB](https://github.com/Whale19/BEYOND-FRAME/releases/download/v1.0.0/BEYOND-FRAME.zip)** · [版本说明与校验值](https://github.com/Whale19/BEYOND-FRAME/releases/tag/v1.0.0)

用鼠标移动或手指滑动画面，观察近景、人物和背景之间的视差。切换到「原图」可以对照静态构图。

| 作品 | 在线体验 | 网页文件 |
| --- | --- | --- |
| 冰雪星幕 | [进入互动](https://whale19.github.io/BEYOND-FRAME/ice/) | [ice](docs/ice/) |
| 星轨幻影 | [进入互动](https://whale19.github.io/BEYOND-FRAME/orbit/) | [orbit](docs/orbit/) |
| 水墨清音 | [进入互动](https://whale19.github.io/BEYOND-FRAME/ink/) | [ink](docs/ink/) |
| 金伞流光 | [进入互动](https://whale19.github.io/BEYOND-FRAME/gold/) | [gold](docs/gold/) |
| 霓光之城 | [进入互动](https://whale19.github.io/BEYOND-FRAME/neon/) | [neon](docs/neon/) |

## 课程作业

**基于 AI 深度估计的游戏角色海报 2.5D 空间重建与交互式动态呈现**

[提交版视频 · 720p](outputs/课程作业定稿/胡晨宇_2.5D互动海报合集_提交版.mp4) · [演讲稿](outputs/游戏角色海报2_5D空间重建演讲稿.docx)

![五张互动海报的课程作业封面](outputs/课程作业定稿/互动海报合集_封面.jpg)

视频时长 60 秒。课堂演示可以使用 [提交版和封面](outputs/课程作业定稿/) 及 [新站二维码](docs/qr.png)。

**下载课件和高清素材**  
选择发布页的 [BEYOND-FRAME.zip](https://github.com/Whale19/BEYOND-FRAME/releases/download/v1.0.0/BEYOND-FRAME.zip)，解压后可在 `outputs/` 找到开题 PPT，在 `outputs/课程作业定稿/` 找到 1080p 高清成片，在 `sources/` 找到五段 MOV 原始录屏。完整包共 300 个文件，包含主分支之外的 19 个大文件。请在 Assets 中选择同名压缩包，GitHub 自动生成的 Source code 只包含发布时的主分支文件。

## 完整包目录

| 目录 | 内容 |
| --- | --- |
| [docs](docs/) | 在线合集与五张海报的交互页面，GitHub Pages 从这里发布 |
| [outputs](outputs/) | 视频、PPT、演讲稿、图层示意图和离线 HTML（高清版、PPT 和完整离线页面见完整包） |
| [sources](sources/) | 五张原画、两张分层参考图和五段原始录屏（录屏见完整包） |
| [work](work/) | 网页构建、视差处理、分层示意、文档制作、配乐和视频合成代码 |
| [archive](archive/) | 初版及迁移前的文件，所含旧链接和二维码仅作历史记录 |

课件说明研究计划。当前网页使用原画、录屏提取的多视角帧和位移数据呈现交互效果。

## 在本地预览

下载仓库后，在仓库根目录运行以下命令。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

用浏览器打开 [本地合集](http://127.0.0.1:8000/)。网页、交互代码、原图、封面和动态素材都放在 `docs/`，可以独立托管。合集二维码指向上方的在线体验地址。

离线使用时，下载并解压 BEYOND-FRAME.zip，在同一文件夹中保留五个「高清互动版」文件和 `互动海报合集.html`，双击合集打开。

## 制作与检查

使用 Node.js 运行 `node work/gh-check.cjs` 检查五张海报的触摸操作。使用 Python 3 运行 `python3 work/check-public-pages.py` 检查已发布页面和关键资源。

制作脚本保留了不同制作阶段的实现，部分步骤依赖本地字体、FFmpeg、C++ 编译器、Sharp、Canvas 或中间帧。仓库省略了可再生的逐帧缓存和编译产物。预览网页无需安装这些依赖。
