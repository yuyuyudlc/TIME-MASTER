# TIME-MASTER 时间进程管理大师 — 设计方案

## 背景

在玩非 Steam 游戏（如 Galgame）时，没有游戏时长记录功能。本应用使用 Tauri v2 构建桌面端时间追踪工具，通过监控进程来记录各应用的使用时长。

## 核心设计思路

### 关键决策

| 决策 | 方案 | 理由 |
|---|---|---|
| 进程标识 | `process_name`（如 `notepad.exe`） | PID 每次启动会变，进程名稳定 |
| 时间存储 | 累计秒数（`u64`） | 精度足够，便于计算 |
| 自定义名称 | `process_name → display_name` 映射表 | 进程名不直观，支持用户自定义 |
| 进程录入 | 发现模式 + 手动分组 | 用户打开进程后，需在页面手动选择分组才进行正式记录，避免记录系统垃圾进程 |
| 追踪模式 | 独立记录焦点时长与运行时长 | 焦点时长为主；运行时长默认关闭，用户可手动开启，方便后期拓展进程使用分析 |
| 数据持久化 | SQLite 数据库（Tauri `app_data_dir`） | 结构化存储，便于扩展分析查询 |

---

## 系统架构

```mermaid
graph TB
    subgraph "Rust Backend (src-tauri)"
        TK[定时器 Ticker<br/>每秒触发] --> FW[焦点窗口检测<br/>Windows API]
        TK --> RP[运行进程扫描<br/>sysinfo]
        FW --> TC[时间计算器]
        RP --> TC
        TC --> DS[数据存储<br/>SQLite 数据库]
        DS --> CMD[Tauri Commands]
    end

    subgraph "React Frontend (src)"
        CMD <--> API[API Layer<br/>invoke 调用]
        API --> DASH[仪表盘页面]
        API --> GROUP[分组管理页面]
        API --> DETAIL[进程详情页面]
        API --> SET[设置页面]
    end

    subgraph "系统层"
        WIN[Windows API<br/>GetForegroundWindow] --> FW
        SYS[sysinfo crate] --> RP
    end
```

---

## 数据模型

### 核心数据结构 (Rust)

```rust
/// 进程追踪记录
struct ProcessRecord {
    id: i64,
    process_name: String,         // 进程名, 如 "notepad.exe"
    display_name: Option<String>, // 用户自定义显示名
    icon_path: Option<String>,    // 进程图标路径
    group_id: Option<i64>,        // 所属分组 ID, 为空则视为未分组（在此状态下不正式记录时长）
    track_running_time: bool,     // 是否记录运行模式时长（默认 false）
    total_focus_seconds: u64,     // 焦点累计时间
    total_run_seconds: u64,       // 运行累计时间
    last_seen: String,
    created_at: String,
}

/// 分组
struct Group {
    id: i64,
    name: String,
    color: String,
    icon: Option<String>,
    sort_order: i32,
}

/// 每日时长统计表 (对应 SQLite 表)
struct DailyStat {
    process_name: String,
    date: String,             // "2026-04-13"
    focus_seconds: u64,       // 当日焦点时长
    run_seconds: u64,         // 当日运行时长
}

/// 全局应用数据
struct AppData {
    settings: AppSettings,
}

/// 应用设置
struct AppSettings {
    tick_interval_ms: u64,
    auto_start: bool,
    minimize_to_tray: bool,
}
```

### 数据库设计 (SQLite)

**`processes` 表**
- `id` INTEGER PRIMARY KEY
- `process_name` TEXT UNIQUE
- `display_name` TEXT
- `group_id` INTEGER (外键，分组)
- `track_running_time` BOOLEAN DEFAULT 0
- `icon_path` TEXT
- `last_seen` DATETIME
- `created_at` DATETIME

**`groups` 表**
- `id` INTEGER PRIMARY KEY
- `name` TEXT
- `color` TEXT
- `icon` TEXT
- `sort_order` INTEGER

**`daily_stats` 表 (按日统计)**
- `process_id` INTEGER
- `date` DATE
- `focus_seconds` INTEGER DEFAULT 0
- `run_seconds` INTEGER DEFAULT 0
- PRIMARY KEY (`process_id`, `date`)
```

---

## Rust 后端模块设计

### 文件结构

```
src-tauri/src/
├── main.rs              # 入口
├── lib.rs               # Tauri Builder 注册
├── tracker/
│   ├── mod.rs           # 模块声明
│   ├── focus.rs         # 焦点窗口检测 (Windows API)
│   ├── running.rs       # 运行进程扫描 (sysinfo)
│   └── engine.rs        # 追踪引擎（定时器 + 累加逻辑）
├── models/
│   ├── mod.rs
│   ├── process.rs       # ProcessRecord, TrackingMode
│   ├── group.rs         # Group
│   └── settings.rs      # AppSettings
├── storage/
│   ├── mod.rs
│   ├── db.rs            # SQLite 连接与初始化
│   └── queries.rs       # 数据库查询逻辑
├── commands/
│   ├── mod.rs
│   ├── tracking.rs      # 开始/停止追踪、获取当前状态
│   ├── process.rs       # 进程管理（重命名、设模式、移组）
│   ├── group.rs         # 分组 CRUD
│   └── settings.rs      # 设置读写
└── tray.rs              # 系统托盘（可选，Phase 2）
```

### 关键 Crate 依赖

```toml
[dependencies]
tauri = { version = "2", features = [] }
serde = { version = "1", features = ["derive"] }
rusqlite = { version = "0.31", features = ["bundled"] }
chrono = { version = "0.4", features = ["serde"] }
parking_lot = "0.12"     # 高性能读写锁
dirs = "6"               # 用户数据目录

[target.'cfg(windows)'.dependencies]
windows = { version = "0.58", features = [
    "Win32_UI_WindowsAndMessaging",
    "Win32_Foundation",
    "Win32_System_Threading",
    "Win32_System_ProcessStatus",
] }
sysinfo = "0.35"          # 进程信息
```

### 焦点窗口检测（Windows API）

```rust
// tracker/focus.rs — 核心逻辑伪代码
use windows::Win32::UI::WindowsAndMessaging::GetForegroundWindow;
use windows::Win32::Foundation::HWND;

pub fn get_focused_process_name() -> Option<String> {
    unsafe {
        let hwnd = GetForegroundWindow();
        if hwnd.0.is_null() { return None; }

        // 1. GetWindowThreadProcessId → PID
        // 2. OpenProcess(PID)
        // 3. 通过 sysinfo 或 QueryFullProcessImageNameW 获取进程名
        // 4. 提取文件名部分 (如 "C:\...\malie.exe" → "malie.exe")
    }
}
```

### 追踪引擎

```rust
// tracker/engine.rs — 核心引擎伪代码
pub struct TrackingEngine {
    data: Arc<RwLock<AppData>>,
    is_running: Arc<AtomicBool>,
}

impl TrackingEngine {
    /// 每秒执行一次
    pub fn tick(&self) {
        let now = Local::now();
        let today = now.format("%Y-%m-%d").to_string();
        let active_processes = get_tracked_active_processes(); // 从系统获取需要运行最终追踪的进程
        
        // 1. 焦点记录
        if let Some(focused) = get_focused_process_name() {
            // 仅对已分配分组的进程记录时间
            if is_process_grouped(&focused) {
                self.add_focus_time(&focused, &today);
            } else {
                self.mark_process_discovered(&focused); // 临时登记到发现列表，等待用户手动分组
            }
        }

        // 2. 运行记录 (相互独立)
        for name in active_processes {
            if should_track_running_time(&name) {
                self.add_run_time(&name, &today);
            }
        }
    }
}
```

---

## Tauri Commands (前后端接口)

### 追踪控制

| Command | 参数 | 返回 | 说明 |
|---|---|---|---|
| `start_tracking` | — | `Result<()>` | 启动追踪引擎 |
| `stop_tracking` | — | `Result<()>` | 停止追踪引擎 |
| `get_tracking_status` | — | `TrackingStatus` | 是否在追踪 + 当前焦点进程 |
| `get_current_focus` | — | `Option<String>` | 当前焦点进程名 |

### 进程管理

| Command | 参数 | 返回 | 说明 |
|---|---|---|---|
| `get_all_processes` | — | `Vec<ProcessRecord>` | 获取所有进程记录 |
| `get_process` | `name: String` | `ProcessRecord` | 获取单个进程详情 |
| `set_display_name` | `name, display_name` | `Result<()>` | 设置自定义显示名 |
| `set_tracking_mode` | `name, mode` | `Result<()>` | 切换追踪模式 |
| `set_process_group` | `name, group_id` | `Result<()>` | 设置所属分组 |
| `delete_process` | `name` | `Result<()>` | 删除进程记录 |
| `ignore_process` | `name` | `Result<()>` | 加入忽略列表 |
| `get_daily_stats` | `name, days` | `Vec<DailyStat>` | 获取每日统计 |
| `get_aggregated_stats` | `period` | `AggregatedStats` | 获取按周、月聚合的统计及整体总览数据 |

### 分组管理

| Command | 参数 | 返回 | 说明 |
|---|---|---|---|
| `get_all_groups` | — | `Vec<Group>` | 获取所有分组 |
| `create_group` | `name, color, icon` | `Group` | 创建分组 |
| `update_group` | `id, name, color, icon` | `Result<()>` | 更新分组 |
| `delete_group` | `id` | `Result<()>` | 删除分组 |

### 设置

| Command | 参数 | 返回 | 说明 |
|---|---|---|---|
| `get_settings` | — | `AppSettings` | 获取设置 |
| `update_settings` | `settings` | `Result<()>` | 更新设置 |

### 窗口状态

| Command | 参数 | 返回 | 说明 |
|---|---|---|---|
| `toggle_mini_window` | `minimize` | `Result<()>` | 切换进入/退出悬浮小窗口模式 |

---

## 前端页面设计

### 技术选型

| 技术 | 选择 | 理由 |
|---|---|---|
| 路由 | React Router v7 | 多页面导航 |
| 状态管理 | Zustand | 轻量、适合中小型应用 |
| 图表 | Recharts | React 生态，适合时间统计展示 |
| 图标 | Lucide React | 现代、统一的图标库 |
| 样式 | Vanilla CSS（CSS Variables） | 灵活控制，暗色主题支持 |

### 页面结构

```
src/
├── main.tsx
├── App.tsx                     # 根布局 + 路由
├── styles/
│   ├── index.css               # 全局样式 + CSS Variables
│   ├── components.css          # 通用组件样式
│   └── pages/
│       ├── dashboard.css
│       ├── groups.css
│       ├── process-detail.css
│       └── settings.css
├── components/
│   ├── Sidebar.tsx             # 侧边导航栏
│   ├── ProcessCard.tsx         # 进程卡片（显示名称、时长、分组标签）
│   ├── TimeDisplay.tsx         # 时间格式化显示（xx小时xx分xx秒）
│   ├── GroupBadge.tsx          # 分组标签/徽章
│   ├── TrackingIndicator.tsx  # 追踪状态指示器（脉冲动画）
│   ├── MiniChart.tsx          # 迷你趋势图（最近7天）
│   └── Modal.tsx              # 通用弹窗
├── pages/
│   ├── Dashboard.tsx           # 仪表盘主页
│   ├── GroupView.tsx           # 分组视图
│   ├── ProcessDetail.tsx      # 进程详情页
│   └── Settings.tsx            # 设置页
├── stores/
│   └── useAppStore.ts          # Zustand 全局状态
├── hooks/
│   ├── useTracking.ts          # 追踪状态 Hook
│   └── useProcesses.ts        # 进程数据 Hook
└── utils/
    ├── time.ts                 # 时间格式化工具
    └── api.ts                  # Tauri invoke 封装
```

### 页面详细设计

#### 1. Dashboard（仪表盘）

**布局**：左侧固定侧边栏 + 右侧主内容区

**顶部状态栏**：
- 追踪状态指示灯（绿色脉冲 = 追踪中）
- 当前焦点进程名
- 今日总追踪时长
- 开始/暂停按钮

**主内容区**：
- **全局总览面板**：
  - 展示所有进程累计的总追踪时长，支持按周、按月聚合的时间统计报表和趋势图，让你对整体时间分配一目了然。
- **未分组发现列表区**：
  - 显示最近打开焦点的、但未分配分组的系统/应用进程，用户可在此处点击【选择分组】，分配后系统才正式开始收集统计它的用时。
- **今日 TOP 进程**：按今日焦点时长排序的已分组进程卡片列表
- 每张卡片显示：进程图标 + 显示名（或进程名）+ 今日焦点时长 + 总焦点时长 + 分组标签
  - （*若用户开启了该进程的运行时长记录，利用次级小字体在下方附带显示：运行 12h 30m，既详尽又不喧宾夺主*）
- 点击卡片进入详情页

#### 1.5 迷你小窗口模式（Mini Mode）

当主窗口最小化时（或系统托盘触发），应用化身为悬浮小窗模式，仅极简展示当前顶部状态栏的核心信息：
- 追踪状态指示灯（脉冲效果）
- 当前焦点进程名
- 今日总追踪时长
- 开始/暂停控制按钮
> 此模块架构相互独立，后期可非常容易地支持例如快捷标签操作、番茄钟等更多拓展功能。

#### 2. Group View（分组视图）

- 分组列表（可折叠展开）
- 每个分组显示：分组名 + 图标 + 组内进程数 + 组内总时长
- 展开后显示分组内的进程卡片
- 支持创建、编辑、删除分组
- 支持拖拽进程到分组（Phase 2）

#### 3. Process Detail（进程详情）

- 进程基本信息（名称、显示名编辑、分组选择、追踪模式切换）
- 时间统计
  - 总时长
  - 今日时长
  - 最近7天 / 30天柱状图
  - 日均时长
- 操作按钮：重命名、换组、切换追踪模式、删除记录

#### 4. Settings（设置）

- 追踪间隔设置
- 忽略进程列表管理
- 开机自启开关
- 最小化到托盘开关
- 数据导出（JSON）
- 数据导入
- 关于

---

## UI 风格

- **深色主题为主**，配以霓虹色彩点缀（适合游戏氛围）
- **玻璃拟态**（Glassmorphism）卡片效果
- **流畅过渡动画**
- 配色方案：
  - 背景：`#0a0a0f` → `#1a1a2e`
  - 卡片：`rgba(255,255,255,0.05)` + `backdrop-filter: blur`
  - 主题色：`#7c3aed`（紫色）
  - 强调色：`#06b6d4`（青色）
  - 分组色彩：每组一个标识色

---

## 实施阶段

### Phase 1 — 核心功能（优先实现）
1. Rust 后端：SQLite 数据库整合 + 焦点窗口检测 + 追踪引擎
2. 前端：Dashboard（包含待分组发现列表）+ 进程列表
3. 分组管理核心逻辑（强制：只有分组后的进程才被记录）

### Phase 2 — 长线与分析增强
4. 运行模式独立追踪（支持用户为特定进程开启运行时长收集）
5. 全局总览面板 + 数据聚合体系（每日/周/月统计图表）
6. 自动图标提取
7. 系统托盘与迷你小窗口模式（最小化时展示核心监控状态，并预留拓展区）
8. 设置页面完善

### Phase 3 — 体验优化
9. 数据导入导出
10. 开机自启
11. 更精美的 UI 动画和交互

---

## User Review Required

> [!IMPORTANT]
> **确认 SQLite 方案与分离记录逻辑**
> 按照建议，后端底层存储已改为 `SQLite`，所有新发现的焦点进程必须在前端弹出的“未分组发现列表”中被用户**手动选择分组后，才会正式记录其使用时长**，完美隔离各类系统级进程。

> [!IMPORTANT]
> **运行时间独立开关机制**
> 在数据库中将“焦点时间”和“运行时间”完全独立存储（以便后续拓展纯后台应用分析）。对任何应用，运行时长默认为**不记录**，并在卡片上以不起眼的小字展示，确保不影响你原先的浏览习惯。这样改动应该最贴合你的要求，请确认！

## Open Questions

1. **是否需要"今日总使用时间"的目标/提醒功能？**（如"今天已玩游戏 5 小时" 时弹出系统通知提示）
2. **是否需要进程图标提取？**（从 exe 文件中提取图标展示在 UI 上）— 技术可行但增加复杂度

## Verification Plan

### Automated Tests
- Rust 单元测试：追踪引擎的时间累加逻辑、数据序列化/反序列化
- 前端组件测试：时间格式化函数

### Manual Verification
- 启动应用 → 打开不同窗口 → 验证焦点进程正确识别
- 切换窗口 → 验证时间正确累加到对应进程
- 重启应用 → 验证数据持久化
- 设置自定义名称 → 验证 UI 显示更新
- 创建分组 → 分配进程 → 验证分组视图正确
