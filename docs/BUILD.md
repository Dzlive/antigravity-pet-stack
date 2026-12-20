# 从源码构建

完整仓库需要 Node.js 22 或更高版本、npm、Python 3.9 或更高版本和 Bash。构建、静态检查、单版重建与打包均使用标准库。无需 API 密钥、客户端或额外的 npm 依赖。

## 完整仓库

在含有 `package.json` 的仓库根目录执行以下命令。它只在本机构建，不发布，也不安装插件。

```sh
npm run release
(cd out && shasum -a 256 -c SHA256SUMS.txt)
```

| 命令 | 输出和检查 |
| --- | --- |
| `npm run build` | 在 `dist/开场版/` 与 `dist/开场和宠物版/` 各生成插件、预览、安装说明、脚本和对应源码 |
| `npm test` | 检查上一步的脚本语法、本地文档链接、版本和功能边界。分别在临时目录重建两版，逐个文件核对内容 |
| `python3 tools/package.py` | 按文件清单打包，检查常见密钥、个人路径和运行时代码中的网址，回读 ZIP 并生成 SHA-256 清单 |
| `npm run release` | 依次运行以上三步。在 `out/` 生成两个 macOS ZIP 和 `SHA256SUMS.txt` |

额外文件或符号链接会使打包失败。请在干净的目录重新构建。程序不会清空旧产物，更新版本时只取当前清单列出的两个 ZIP。压缩库版本可能影响 ZIP 字节，下载时请使用同批次校验文件。

## 单个安装包

若手上只有发行 ZIP，在解压后的 `source/` 中运行 `node build.cjs`。构建脚本读取 `EDITION`，在 `source/dist/` 中生成与原包一致的单个版本。完整仓库另含测试、发布脚本和文档插图。

## 可选浏览器测试

先构建两个版本。需要本机 Chrome 和 playwright-core。以下第一条命令会从 npm 安装测试依赖。测试本身使用离线预览和空白表单，不连接真实聊天窗口。

```sh
npm install --no-save --no-package-lock playwright-core@1.62.1
npm run smoke
```

也可将两份 ZIP 解压到同一空目录，再运行 `node tests/smoke.cjs "该目录的路径"`。检查 Esc 跳过、双击不重播、队形调整、保留原草稿和不自动发送。模拟测试不能覆盖宿主升级带来的界面变化。安装验证见[安装说明](INSTALL.md)。

## 更新版本

1. 更新 `package.json`、[首页](../README.md)、[更新记录](../CHANGELOG.md)和 `docs/RELEASE-v版本号.md`，核对附件名。新增第三方素材或交互参考时，一起更新[署名](../CREDITS.md)并核对许可。
2. 在干净的目录中完成构建、校验和预览。检查源文件与实际发行包，确保没有个人数据。仓库的 GitHub Actions 只做构建与校验。
3. 为通过检查的提交建立版本标签。使用同一版本的发布说明和 `out/` 中的两个 ZIP、校验清单。保留每个包内的源码、许可和致谢。
