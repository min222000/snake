# 🐍 Snake Game 專案規格書 (Specification)

## 1. 專案概述
- **專案名稱**：`Snake Game`
- **文件位置**：
  - `index.html`
  - `main.js`
  - `style.css`
  - `specification.md`
- **遊戲類型**：經典貪食蛇
- **主要功能**：開始、暫停、移動、吃食物、撞身體結束、邊緣傳送

---

## 🎮 遊戲玩法與行為

### 2. 遊戲啟動與控制
- **按鈕**
  - `#startBtn`：啟動（或重新開始）遊戲
  - `#pauseBtn`：暫停 / 繼續
  - `#restartBtn`：遊戲結束後重新開始（Modal）
- **鍵盤方向鍵**：
  - `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`
  - 不能直接反向（防止180度掉頭死亡）
  - 只有 `gameState === 'running'` 時有效

### 3. 遊戲場景
- **格子大小**：`GRID_SIZE = 30`（30x30）
- **Board CSS**：`#gameBoard` 600x600px，使用 CSS Grid (30列 x 30行)
- **每個格子 DOM 元素**：`.cell`，含 `data-x` 與 `data-y` 屬性

### 4. 初始狀態
- **蛇身**：3 格
  - `[{x:2,y:0}, {x:1,y:0}, {x:0,y:0}]`
  - 第一個節點為頭部
- **初始方向**：右 `direction = {x:1,y:0}`
- **初始速度**：`200ms` 一次遊戲迴圈
- **得分**：`score = 0`
- **食物位置**：`randomFood()` 隨機產生，**避免重疊在蛇身上**
- **遊戲狀態**：`gameState = 'ready' | 'running' | 'paused' | 'gameover'`

### 5. 遊戲邏輯
- **gameLoop()**：
  1. if `!isRunning` return
  2. `moveSnake()` 計算新蛇頭
  3. 檢查 `isCollision(newHead)`
  4. `snake.unshift(newHead)`
  5. 判斷 `handleFood()`
  6. `draw()` 重新渲染
  
- **update() → gameLoop()**：
  1. `newHead = moveSnake()`
  2. 檢查 `isCollision(newHead)`：
     - 觸發碰撞: `gameOver()`
     - 停止遊戲、overlay 顯示、localStorage 高分
  3. 新頭入 `snake.unshift(newHead)`
  4. 若 `handleFood(newHead)` 回 false：`snake.pop()`（不成長）

- **moveSnake()**：
  1. `direction = nextDirection`
  2. 計算頭：`head + direction`
  3. `wrapPosition()`：邊界傳送（不死亡）

- **handleFood(head)**：
  - 當位置與 `food` 相同：
    - `score++`
    - 更新畫面 `#score`
    - 重新 `food = randomFood()`
    - 加速 `speed = Math.max(10, speed-2)`
    - 重設 interval 新速度

### 6. 碰撞與邊界
- **isCollision({x,y})**：
  - 檢查是否與任一 `snake` 現有節點重疊（包含自己位置）
  - 若蛇只有 1 格，無自撞
  
- **wrapPosition({x,y})**：
  - `x < 0 => 29`, `x >= 30 => 0`
  - `y < 0 => 29`, `y >= 30 => 0`
  - 沿邊界穿牆效果

---

## 🖼️ 顯示渲染

### 7. UI 組件
- `#gameBoard`：30x30 格子容器
- `#startBtn`, `#pauseBtn`：遊戲控制
- `#score`：當前得分
- `#highScore`：歷史高分（localStorage）
- `#status`：遊戲狀態顯示（Ready / Running / Paused / Game Over）
- `#overlay`：Game Over Modal 覆蓋層
  - `#overlayText`：顯示最終得分
  - `#restartBtn`：重新開始按鈕

### 8. 畫面更新流程
- **draw()**：
  - `clearBoard()`：移除所有 `.snake`, `.food` class
  - `drawFood()`：在 `food` 位置添加 `.food` class
  - `drawSnake()`：對每個蛇身節點添加 `.snake` class
  
- **getCell(x,y)**：
  - 根據 `[data-x][data-y]` 屬性查詢目標 DOM 元素
  
### 9. CSS 樣式
- **色彩方案**（CSS 變數）：
  - `--bg: #000` (背景)
  - `--board-bg: #161616` (棋盤背景)
  - `--primary: #fff` (蛇身、邊框)
  - `--accent: red` (食物)
  - `--cell-border: #222` (格子邊框)
  - `--btn-border: #fff` (按鈕邊框)

- **關鍵元素**：
  - `.cell`: 棋盤上的單一格子
  - `.snake`: 蛇身樣式（白色）
  - `.food`: 食物樣式（紅色）
  - `#overlay.hidden`: 隱藏 overlay
  - `.overlay-content`: Game Over 視窗內容

---

## 🔄 遊戲狀態管理

### 10. gameState 狀態流轉

```
ready -----------> running <---> paused
       startGame()             togglePause()
                     |
                     | (collision)
                     v
                  gameover
                     |
                restartBtn / startBtn
                     v
                ready (loop)
```

- **ready**: 遊戲初始狀態，可點擊 Start
- **running**: 遊戲進行中，蛇在移動
- **paused**: 暫停中，蛇不移動
- **gameover**: 遊戲結束，顯示 overlay，可點 Restart

### 11. 狀態訊息 (setStatus)
| 狀態 | 顯示文字 | 說明 |
|------|---------|------|
| ready | "Ready" | 遊戲準備完成，待開始 |
| running | "Running" | 遊戲進行中 |
| paused | "Paused" | 遊戲暫停 |
| gameover | "Game Over" | 遊戲結束 |

---

## 💾 高分錄存與讀取

### 12. localStorage 機制
- **Key**: `'snake-highscore'`
- **寫入**：在 `gameOver()` 時調用 `saveHighScore()`
  - 比較 `score` 與 `getHighScore()`
  - 若 `score > highScore` 則更新
- **讀取**：遊戲初始化 & 每次重新開始時
  - `getHighScore()` 取得之前最高分
  - `updateHighScore()` 更新 UI

---

## 🎛️ 主要函式與用途

| 函式 | 入參 | 返回 | 說明 |
|-----|------|------|------|
| `initBoard()` | - | void | 生成 30x30 `.cell` DOM 元素 |
| `randomFood()` | - | {x, y} | 產生隨機食物位置（避免蛇身） |
| `wrapPosition(pos)` | {x, y} | {x, y} | 邊界穿牆回傳處理 |
| `isCollision(pos)` | {x, y} | boolean | 自撞判定 |
| `moveSnake()` | - | {x, y} | 根據方向計算新蛇頭 |
| `handleFood(head)` | {x, y} | boolean | 吃食物判定、加速、高分更新 |
| `draw()` | - | void | 清空 + 重新渲染蛇與食物 |
| `gameLoop()` | - | void | 主遊戲迴圈：update + draw |
| `startGame()` | - | void | 初始化所有狀態、啟動遊戲 |
| `togglePause()` | - | void | 暫停/繼續切換 |
| `gameOver()` | - | void | 結束遊戲、顯示 overlay、保存高分 |
| `handleKey(e)` | KeyboardEvent | void | 方向鍵輸入處理 |
| `setStatus(text)` | string | void | 更新 `#status` 顯示 |
| `getHighScore()` | - | number | 從 localStorage 讀取高分 |
| `updateHighScore()` | - | void | 更新 UI 高分顯示 |
| `saveHighScore()` | - | void | 存儲高分至 localStorage |

---

## ⚠️ 已知行為與限制

1. ✅ **食物不重疊蛇身**：`randomFood()` 採 while loop 檢查
2. ✅ **不可180度掉頭**：`handleKey()` 檢查 `newDir.x + direction.x === 0 && newDir.y + direction.y === 0`
3. ✅ **Game Over 無阻塞**：使用 overlay modal 替代 `alert()`
4. ✅ **狀態轉換清晰**：`gameState` 明確管理
5. ✅ **高分持久化**：localStorage 自動保存
6. ✅ **暫停只在運行時生效**：`togglePause()` 檢查 `gameState`
7. ⚠️ **邊界無碰撞死亡**：穿牆設計，不會因越界結束
8. ⚠️ **鍵盤只在 running 生效**：暫停時無法改方向

---

## ✅ 功能清單

### 已實裝
- [x] 基礎遊戲迴圈與渲染
- [x] 蛇的移動與方向控制
- [x] 食物隨機生成（無重疊）
- [x] 吃食物得分與加速
- [x] 自撞遊戲結束
- [x] 邊界穿牆傳送
- [x] 暫停/繼續功能
- [x] Game Over Modal 覆蓋
- [x] localStorage 高分存儲
- [x] 數個狀態展示（Ready, Running, Paused, Game Over）

### 可選擴充（Future）
- [ ] 音效 (吃食物、遊戲結束)
- [ ] 動畫效果 (蛇移動漸變、食物閃爍)
- [ ] 觸控按鈕（上下左右）
- [ ] 手機滑動手勢控制
- [ ] 難度選擇 UI（Easy/Normal/Hard）
- [ ] 排行榜（多個 localStorage 記錄）
- [ ] 遊戲教程 / 說明頁面
- [ ] 黑暗/亮色主題切換
- [ ] 自訂顏色皮膚
- [ ] 障礙物機制

---

## 📋 開發註記

### 版本記錄
| 版本 | 日期 | 更新內容 |
|-----|------|---------|
| v1.0 | 2026-04-01 | 完成基礎遊戲邏輯、UI、高分機制 |

### 已修復的缺陷
1. ~~`alert('Game Over')` 阻塞式~~ → 改用 overlay modal
2. ~~食物生成在蛇身~~ → 實裝避免重疊邏輯
3. ~~暫停時可輸入方向~~ → gameState 狀態檢查
4. ~~無遊戲狀態顯示~~ → 加入 `#status` 與 `gameState`
5. ~~無重新開始功能~~ → `#restartBtn` + `startGame()`

### 開發環境
- 無依賴的純 HTML5 / CSS3 / JavaScript (ES6+)
- 支援所有現代瀏覽器（Chrome, Firefox, Safari, Edge）
- localStorage API 用於高分存儲

---

## 🚀 使用說明

### 開始遊戲
1. 打開 `index.html` 於瀏覽器
2. 點擊 **Start** 按鈕
3. 用 **方向鍵** 控制蛇移動
4. 吃到紅色食物得分，蛇加速
5. 撞到自己 → Game Over
6. 點 **Restart** 重新開始

### 暫停
- 點 **Pause** - 暫停遊戲
- 再點 **Pause** - 繼續遊戲

### 高分
- 你的高分會自動保存於瀏覽器
- 重新打開頁面仍會顯示之前的高分

---

## 🔗 檔案結構

```
Snake-114/
├── index.html           (HTML 結構 + UI 元素)
├── main.js              (JavaScript 遊戲邏輯)
├── style.css            (CSS 樣式 + 動畫)
└── specification.md     (本規格書)
```

---

## 📝 備註

此規格書反映遊戲當前的**穩定版本 v1.0 狀態**。
如有新增功能或重大修改，將更新此文檔。

**最後更新**：2026-04-01
