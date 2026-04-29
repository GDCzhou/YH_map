#!/bin/bash

# 游戏地图瓦片下载脚本
# 游戏名: yihuan
# 缩放级别: 10
# 下载范围: X: 508-511, Y: 508-511

BASE_URL="https://image.gamersky.com/webimg13/db/game_map/yihuan/10"
X_RANGE=(508 509 510 511)
Y_RANGE=(508 509 510 511)

for x in "${X_RANGE[@]}"; do
  for y in "${Y_RANGE[@]}"; do
    filename="${x}_${y}.webp"
    url="${BASE_URL}/${x}_${y}.webp"
    echo "Downloading: $filename"
    curl -L -o "$filename" "$url"
  done
done

echo "Download complete!"