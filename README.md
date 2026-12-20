# 反重力 · 叠叠乐

给 macOS 版 Antigravity 加一段 10 秒的开场。把像素宠物叠在输入框上，就能写出一份可以修改的多模型接力草稿。

**v0.3.0**　·　macOS　·　[GPL-3.0-only](LICENSE)　·　[安装与卸载](docs/INSTALL.md)　·　[更新记录](CHANGELOG.md)　·　[创意来源与致谢](CREDITS.md)

| 五个元素点亮 | 晶片碎成粒子再拼合 | 标志抬升，粒子旋转散开 |
| :---: | :---: | :---: |
| ![周期表中的五张亮卡](docs/periodic.png) | ![五张元素卡环绕银白色四角星](docs/fusion.png) | ![立体标志转入粒子旋涡](docs/spiral.png) |

## 下载哪一版

点击下表中的版本名即可下载。解压后先用 Chrome 打开 `预览.html`，可以离线体验，不用接入账号或安装插件。两个版本共用同一插件目录，一次只装一个。

| 下载 macOS 版 | 包含的功能 |
| --- | --- |
| [**开场版** · ZIP](https://github.com/Dzlive/antigravity-pet-stack/releases/download/v0.3.0/Antigravity-Intro-macOS-v0.3.0.zip) | 周期表、粒子动画和合成音效，输入框保持原样 |
| [**开场和宠物版** · ZIP](https://github.com/Dzlive/antigravity-pet-stack/releases/download/v0.3.0/Antigravity-Intro-Pets-macOS-v0.3.0.zip) | 全部开场内容，加四只像素宠物、拖动排序、叠放和接力草稿 |

[查看 v0.3.0 发布说明](https://github.com/Dzlive/antigravity-pet-stack/releases/tag/v0.3.0) · [下载 SHA-256 校验清单](https://github.com/Dzlive/antigravity-pet-stack/releases/download/v0.3.0/SHA256SUMS.txt)

安装版在客户端聊天窗口就绪后播放，每次完整启动只播一次。右上角可静音，按 Esc 可跳过。第 10 秒即可使用输入框，余音在接下来的 1.2 秒内淡出。双击宠物或切换会话不会重播。

只有源码时，按[构建说明](docs/BUILD.md)运行 `npm run build`，在 `dist/` 里打开预览。

## 让 Claude 先规划，Gemini 再执行

把橙色章鱼拖到紫色猫的头上。松手后会显示 **Claude → Gemini**。

<img src="docs/pets.png" width="660" alt="离线演示，Claude 叠在 Gemini 头顶，Gemini 负责执行">

- **横拖**调整顺序，插入线指示落点。拖动底座可移动整组，单独提起上层可拆组。空位自动向右补齐。
- **竖叠**决定参与者。只读最右一列，从上到下依次接力，最下方负责执行。拖动时按 Esc 取消，点 ↺ 复位。
- **写入接力**在 Gemini 会话的输入框中加入可见说明。先检查草稿，再自己发送。插件不执行模型命令，实际调用取决于你的会话、工具和权限。预览页的「演示接力」只演示顺序。

## 安装前请看

这是独立的社区插件，适配目标为 macOS 上的 Antigravity 2.42.0。安装版需要客户端支持本地插件和调试端口，可能受后续版本或设备策略影响。两个包都不含主题、汉化、模型账户、API 密钥或模型调用程序。

[安装说明](docs/INSTALL.md) · [安全与隐私](SECURITY.md) · [免责声明](DISCLAIMER.md) · [从源码构建](docs/BUILD.md)

## 致谢与许可

感谢 lulu 的 [Claude Web](https://github.com/claudenoshujin/claude-web) 与 RMvdesi 的 [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) 展示输入框宠物叠放的玩法，也感谢 [BACKSPACEGH](https://github.com/BACKSPACEGH/periodic-model-picker) 的周期表选模设计。四只小动物各自的参考及上游署名见 [CREDITS.md](CREDITS.md)。

项目代码采用 [GNU GPL 第 3 版](LICENSE)，仅限该版本。分发基于本项目的修改版时，须按同一许可提供相应源码，保留许可与署名，并标明修改和日期。品牌名称、标识和第三方作品的权利各自独立。
