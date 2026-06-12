# TIME-MASTER

`TIME-MASTER` 是一个基于 `Tauri v2 + React + TypeScript + Rust + SQLite` 的桌面时间追踪工具，用来记录你在不同桌面进程上的使用时长。

当前实现重点是本地桌面追踪：自动识别当前焦点窗口、按秒累积专注时长、为进程分组、查看每日统计，并通过系统托盘和悬浮窗保持常驻。数据默认保存在本机，不依赖在线服务。

## 功能概览

当前仓库已经实现的能力：

- 自动追踪当前焦点进程的专注时长
- 可选记录某个进程的后台运行时长
- 手动添加要追踪的进程
- 进程分组管理
- Dashboard 总览页
- 进程详情页与最近每日记录
- 周维度统计图表
- 应用设置持久化
- 系统托盘常驻
- 主窗口关闭后切换为悬浮小窗
- 使用 SQLite 本地保存追踪数据

## 技术栈

- 前端：`React 19`、`TypeScript`、`Vite`、`React Router 7`、`Zustand`、`Recharts`
- 桌面容器：`Tauri v2`
- 后端：`Rust`
- 数据库：`SQLite`，通过 `rusqlite` 访问
- 系统进程扫描：`sysinfo`
- Windows 焦点窗口识别：`windows` crate / Win32 API

## 平台说明

这个项目目前主要面向 `Windows`。

原因：

- 焦点窗口识别依赖 Win32 API
- 进程追踪逻辑已对 Windows 做了实现
- 在非 Windows 平台上，焦点窗口获取会走降级分支，无法得到完整追踪能力

如果只是前端开发，依然可以在 Tauri 开发环境里启动 UI；但如果要验证“真实进程追踪”，建议直接在 Windows 上运行。

## 开发环境

建议准备以下环境：

- `Node.js` 18+
- `pnpm`
- `Rust` stable toolchain
- Windows 下的 Tauri 构建依赖

如果本机还没有安装 Tauri 所需环境，可以参考官方文档安装 WebView2、MSVC Build Tools 等基础依赖。

## 快速开始

安装前端依赖：

```bash
pnpm install
```

启动 Tauri 桌面开发环境：

```bash
pnpm tauri dev
```

如果你只想单独调前端：

```bash
pnpm dev
```

常用命令：

```bash
pnpm dev
pnpm build
pnpm tauri dev
pnpm tauri build
```

## 使用方式

推荐的基本流程：

1. 启动应用后，追踪引擎会开始工作。
2. 在 Dashboard 中手动添加想追踪的进程。
3. 为进程设置显示名、所属分组，以及是否记录运行时长。
4. 正常使用应用或游戏时，系统会按当前焦点窗口累积专注时长。
5. 关闭主窗口后，应用会隐藏到托盘，并显示悬浮窗用于快速查看状态。

当前实现是“手动加入追踪列表”模式，不是自动把系统里所有进程都纳入统计。

## 数据存储

应用启动时会在 Tauri 的 `app_data_dir` 中创建数据库文件：

- 数据库文件名：`app.db`

当前数据库包含这些核心表：

- `groups`：进程分组
- `processes`：被追踪的进程及累计时长
- `daily_records`：按天聚合的统计记录
- `settings`：应用设置

数据库初始化时会启用：

- `WAL` 模式
- `foreign_keys`
- `busy_timeout`

## 项目结构

```text
TIME-MASTER/
├─ src/                     # React 前端
│  ├─ components/           # 通用组件
│  ├─ pages/                # Dashboard / Groups / Detail / Settings / Floating
│  ├─ stores/               # Zustand 状态管理
│  ├─ types/                # 前后端共享数据结构映射
│  └─ utils/                # invoke 封装、时间格式化、主题工具
├─ src-tauri/               # Tauri / Rust 后端
│  ├─ src/
│  │  ├─ commands/          # Tauri commands
│  │  ├─ db/                # SQLite schema 与 repository
│  │  ├─ tracker/           # 焦点检测、进程扫描、追踪引擎
│  │  ├─ models.rs          # 后端数据模型
│  │  └─ lib.rs             # Tauri 应用入口
│  └─ tauri.conf.json       # 窗口与打包配置
├─ public/
├─ package.json
└─ implementation_plan.md   # 设计与规划文档
```

## 前后端通信

前端通过 `src/utils/api.ts` 调用 Tauri commands，当前主要接口包括：

- 追踪控制：`start_tracking`、`stop_tracking`、`get_tracking_status`
- 进程管理：`get_all_processes`、`add_tracked_process`、`update_process`、`delete_process`
- 运行中进程扫描：`get_running_processes`
- 统计查询：`get_daily_records`、`get_all_daily_records`
- 分组管理：`get_all_groups`、`create_group`、`update_group`、`delete_group`
- 设置管理：`get_settings`、`update_settings`

## 当前实现细节

一些对接手开发比较重要的行为约定：

- 追踪引擎按 `tickIntervalMs` 周期运行，默认 `1000ms`
- 焦点时长只会累积到“已加入追踪列表”的进程
- 运行时长只会累积到“开启了运行模式”的进程
- 主窗口关闭时不是退出应用，而是隐藏到托盘
- 隐藏主窗口时会显示 `floating` 悬浮窗
- 设置项会持久化，并在下次启动时恢复窗口大小和主题模式

## 已知限制

- 目前真实可用的平台主要是 `Windows`
- 自动开机启动开关目前已有设置项，但是否完整落地还需要继续验证
- 设置页中的“导入/导出数据”按钮目前更像占位入口，未看到完整实现
- 仓库内部分中文注释存在编码问题，但不影响项目主体运行逻辑

## 后续方向

`implementation_plan.md` 里还列了不少可以继续推进的内容，例如：

- 更完整的数据导入导出
- 自动图标提取
- 更强的统计聚合与分析视图
- 更完整的自启动与系统集成能力
- 更细致的 UI/交互优化

## License

仓库当前未声明明确许可证。如需开源发布，建议补充 `LICENSE` 文件并在这里注明。
