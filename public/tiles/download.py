#!/usr/bin/env python3
"""游戏地图瓦片下载脚本"""

import os
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

# 配置参数
BASE_URL = "https://image.gamersky.com/webimg13/db/game_map/yihuan/10"
X_RANGE = [508, 509, 510, 511]
Y_RANGE = [508, 509, 510, 511]
OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))

def download_tile(x, y):
    """下载单个瓦片"""
    filename = f"{x}_{y}.webp"
    url = f"{BASE_URL}/{x}_{y}.webp"
    filepath = os.path.join(OUTPUT_DIR, filename)

    try:
        urllib.request.urlretrieve(url, filepath)
        print(f"Downloaded: {filename}")
        return True
    except Exception as e:
        print(f"Failed to download {filename}: {e}")
        return False

def main():
    # 生成所有坐标组合
    coords = [(x, y) for x in X_RANGE for y in Y_RANGE]

    print(f"Starting download of {len(coords)} tiles...")
    print(f"Output directory: {OUTPUT_DIR}")

    # 使用线程池并行下载
    with ThreadPoolExecutor(max_workers=5) as executor:
        futures = {executor.submit(download_tile, x, y): (x, y) for x, y in coords}
        for future in as_completed(futures):
            coords = futures[future]
            future.result()  # 获取结果以触发异常

    print("Download complete!")

if __name__ == "__main__":
    main()