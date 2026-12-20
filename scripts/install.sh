#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-only
# Copies only this plugin, never overwrites any installed edition.
set -eu
cd "$(dirname "$0")"
if [[ "$(uname -s)" != Darwin ]]; then echo '这个插件包供 macOS 使用。其他系统可直接打开预览。'; exit 1; fi
if [[ ! -d /Applications/Antigravity.app && ! -d "$HOME/Applications/Antigravity.app" ]];then
  echo '请先安装 Antigravity。'; exit 1
fi
base="$HOME/.gemini/config/plugins"
dest="$base/dz-pet-stack"
if [[ -e "$dest" || -L "$dest" ]];then
  echo '已安装同名插件。未作更改。切换版本请先按说明移出旧版。'; exit 1
fi
if [[ ! -d "$HOME/.gemini/config" ]];then echo '请先正常打开一次 Antigravity 完成初始化。';exit 1;fi
if /usr/bin/pgrep -x Antigravity >/dev/null;then
  echo '请先保存工作并完全退出 Antigravity，再安装。';exit 1
fi
for file in plugin.json sidecars/pets/{sidecar.json,main.mjs,overlay.js};do
  [[ -f "dz-pet-stack/$file" && ! -L "dz-pet-stack/$file" ]] || { echo '安装包不完整。';exit 1; }
done
umask 077
mkdir -p "$base"
stage="$(mktemp -d "$base/.dz-install-XXXXXXXX")"
trap 'rm -rf -- "$stage"' EXIT
mkdir -p "$stage/sidecars/pets"
for file in plugin.json sidecars/pets/{sidecar.json,main.mjs,overlay.js};do
  cp "dz-pet-stack/$file" "$stage/$file"
done
[[ ! -e "$dest" && ! -L "$dest" ]] || exit 1
mv "$stage" "$dest"
trap - EXIT
echo '插件已复制到 ~/.gemini/config/plugins/dz-pet-stack。请按说明启用并启动。'
