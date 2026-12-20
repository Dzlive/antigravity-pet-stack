## 先体验，再安装

解压一个版本，用 Chrome 打开 `预览.html`。预览不联网，不要求登录。若浏览器拦截声音，点「开启声音」。播放中可静音或按 Esc 跳过，预览结束后可单独重播。

**兼容范围**　安装包面向 macOS 的 Antigravity 2.42.0。需要客户端支持插件后台组件及带内置 WebSocket、fetch 的 Node 运行时。未验证 Windows 或 Linux。两版共用插件名，不能同时安装。GitHub 自动提供的 Source code 归档用于开发。要直接安装，请选择带版本和 macOS 字样的 ZIP。

## 安装

1. 首次使用先正常打开一次 Antigravity。保存工作，再用 ⌘Q 完全退出。
2. 在终端输入 `cd `，把解压后的版本文件夹拖进终端，按回车。目录中应能看到 `install.sh`、`launch.sh` 和 `dz-pet-stack`。
3. 查看脚本后运行 `bash install.sh`。它将插件复制到 `~/.gemini/config/plugins/dz-pet-stack`。同名目录已存在时停止，不覆盖。也可在 Finder 中按 ⇧⌘G 前往 `~/.gemini/config/plugins/`，手动复制整个 `dz-pet-stack` 文件夹。
4. 已使用 Antigravity Prism 的用户可沿用 Prism 入口。其他用户可在同一目录运行 `bash launch.sh`。它请求开启本地随机调试端口，允许本机进程访问界面。只在可信设备并且政策允许时使用。应用若已打开，脚本只切回窗口。
5. 检查 Antigravity 的插件管理页，按需启用「反重力 · 开场版」或「反重力 · 开场和宠物版」以及对应后台组件。首次启用后完全退出，再从上一步相同入口打开。

## 验证与操作

- 聊天窗口就绪后应出现周期表。完整启动只播放一次，按 Esc 跳过，切换会话和双击宠物都不重播。开场结束时可以立即输入。
- 仅带宠物版会出现 DeepSeek、Codex、Claude、Gemini。横拖可排序，竖叠可接力。把 Claude 放到最右边 Gemini 头上，会显示 Claude → Gemini。
- 当前会话选择 Gemini，调整队形后点「写入接力」。核对输入框内的顺序说明和任务，再自行决定是否发送。未配置其他模型时仍可排队和生成草稿，插件不会安装或调用这些模型。
- 没出现开场时，确认已经完全退出并从支持本地调试的入口重启，检查插件是否启用、聊天输入框是否已加载。客户端改版也可能导致失效。请勿提交个人配置、完整日志或调试地址。

## 更新、切换版本或卸载

先在插件管理中停用旧版，完全退出应用，再将 `~/.gemini/config/plugins/dz-pet-stack` 移到插件目录以外备份。换版时重新执行安装步骤。只想卸载则直接从原生入口打开应用即可。需要清除启动记录时，可移走 `~/.gemini/antigravity/plugin_data/dz-pet-stack/last-launch`。

本包不修改官方应用文件，不附带 Prism、汉化、模型凭据或个人工作流。安全说明、免责声明、创意来源和许可分别见发行包中的 `SECURITY.md`、`DISCLAIMER.md`、`CREDITS.md` 和 `LICENSE`。使用 `source/` 可重建对应版本。
