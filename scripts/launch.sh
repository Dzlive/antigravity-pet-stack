#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-only
set -eu
app="/Applications/Antigravity.app"
if [[ ! -d "$app" ]];then app="$HOME/Applications/Antigravity.app";fi
if [[ ! -d "$app" ]];then echo '没有找到 Antigravity。';exit 1;fi
if /usr/bin/pgrep -x Antigravity >/dev/null; then
  echo '应用已经在运行。本次只切回窗口，不会强制重启。'
  exec /usr/bin/open -a "$app"
fi
unset ELECTRON_RUN_AS_NODE
exec /usr/bin/open -a "$app" --args --remote-debugging-port=0 --remote-debugging-address=127.0.0.1
