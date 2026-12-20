# 创意来源与致谢

谢谢让宠物趴在输入框上、让它们可以被拎起来的社区作者。这里按具体设计列出参考，也把前人记录的来源和本项目实际打包的内容分开说明。两个版本共用这份致谢，宠物相关内容仅适用于「开场和宠物版」。

## 输入框上的叠叠乐

- **lulu · [Claude Web](https://github.com/claudenoshujin/claude-web)**。感谢输入框上沿拖动、放到另一只头顶叠起来的交互思路。[作者署名](https://github.com/claudenoshujin/claude-web/blob/main/manifest.json)和[交互说明](https://github.com/claudenoshujin/claude-web/blob/c2b93983787e180441d285430137694cd36c3cfd/clawd-pile.js#L1-L18)都可查阅。
- **RMvdesi · [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism)**。感谢它在 Antigravity 输入框上展示像素伙伴、拖放与堆叠，也感谢它记录了上游作者。其[第三方致谢第 2.4 节](https://github.com/RMvdesi/obsidian-prism/blob/main/THIRD_PARTY_NOTICES.md)明确把叠放灵感追溯到 lulu。本项目在安装了 Prism 的环境中做过兼容性测试，两个发布包均不捆绑 Prism。
- 同一份致谢的第 1.1 和 2.5 节还记录了 [0DNANCY 的 agy-claude-style](https://github.com/0DNANCY/agy-claude-style) 对像素角色系统的贡献，以及 [chimney 的 dsh-TUI](https://github.com/wp3171216237/dsh-TUI) 中 Deepy 蓝鲸与喷水动作的来源。这里保留这条上游线索，便于读者找到相应作品。

**这一版如何用叠放表达分工**　横向拖动决定列顺序，空位自动补齐。只有最右列参与接力，从上往下读，最下方负责执行。排好后，用户可以把顺序写成可审阅的草稿。拖放和草稿逻辑分别见本项目的 `src/main.js` 与 `src/community-route.js`。这个规则由本项目实现，不代表上面各项目的功能。

## 四只宠物的造型参考

| 宠物 | 取舍与来源 |
| --- | --- |
| DeepSeek · 鲸鱼 | 鲸尾、浅色腹部和喷水动作。感谢 [xinxiangshiicheng 的 DSH 鲸鱼娘二创合集](https://github.com/xinxiangshiicheng/deepseek-dsh-whale-fan-collection)整理社区形象。该合集注明仅限非商业用途，本包没有收录其中的图或周边文件。 |
| Codex · 白龙 | 白色龙角与淡紫点缀取意于 [GPT 龙娘 / GPT Dragon Girl](https://github.com/oy-hellohi/codex-dragon-pet)。依照[作者的署名说明](https://github.com/oy-hellohi/codex-dragon-pet/blob/main/ATTRIBUTION.md)，作者署名为 **ouyang070125-cmyk**，仓库现位于 oy-hellohi 名下。[原美术许可](https://github.com/oy-hellohi/codex-dragon-pet/blob/main/ASSET-LICENSE.md)为 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本项目用几何像素绘制侧翼、角和身体，未导入或修改原作精灵图。 |
| Claude · 章鱼 | 橙色方块和摆动的短触手。感谢 **bestxiangest** 的 [Clawd Buddy](https://github.com/bestxiangest/clawd-buddy) 对 Clawd 桌宠的演绎。 |
| Gemini · 猫 | 紫蓝配色、猫耳与尾巴呼应「哈基米」这个昵称。感谢 **Tests4gptplay** 整理的 [Gemini 猫系形象资料](https://github.com/Tests4gptplay/ai-gijinka-art-world/blob/main/characters/gemini.md)，该页追溯了 **ZipZipPipe** 的猫系设计。本包没有收录资料库中的立绘。 |

四只小动物均由本项目 `src/pets.js` 用 Canvas 在 16 × 12 网格上逐块画出。上面所列作者分别贡献了作品、形象演绎或资料整理，本页不据此认定某种动物设定的唯一首创者。

## 启动动画

- 感谢 **BACKSPACEGH** 的 [Periodic Model Picker](https://github.com/BACKSPACEGH/periodic-model-picker)。用周期表联结 H、He、C、Ne、Ar 与模型名称的设计，为开场提供了视觉参考。这里的五个元素是固定动画节点，不读取账户的模型列表。
- 另向 **Shimoxi2008** 的 [Antigravity Periodic Splash](https://github.com/Shimoxi2008/antigravity-periodic-splash) 致意。整理出处时找到了这份相近的 Windows 实现，它也展示了从周期表、四角星到立体拱峰的过程。这里列为相关作品，未将其认定为最初作者或本项目的代码来源。
- 本项目的晶片二次破碎、粒子回收、五次融合逐步抬升和旋涡收尾由 `src/intro.js` 实时绘制，声音由 `src/sound.js` 使用 Web Audio 合成。发行包未引入上述项目的脚本、配图、音频或视频文件。

## 署名更正

若发现遗漏，欢迎通过仓库的「署名与来源」Issue 提供**作品名称、作者希望使用的署名、公开项目链接及对应的设计细节**。涉及未公开资料时，请勿上传私人文件或聊天记录。

本项目代码的许可见 [LICENSE](LICENSE)，第三方作品、品牌及使用边界见[免责声明](DISCLAIMER.md)。
