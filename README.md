# TIME MASTER

TIME MASTER 是一个本地优先的桌面时间追踪工具，基于 Tauri v2、React、TypeScript、Rust 和 SQLite 构建。它用于记录你在指定桌面进程上的专注时长，也可以按需记录进程后台运行时长，并提供每日、最近 7 天等统计视图。

项目定位是个人工作流追踪：编辑器、浏览器、游戏、设计软件、生产力工具都可以手动加入追踪列表。数据默认只保存在本机。

## 功能特性

- 追踪已添加 Windows 进程的焦点专注时长。
- 可选追踪指定进程的后台运行时长。
- 添加、编辑、分组、删除被追踪进程。
- Dashboard 展示今日总时长、今日最多使用、活跃进程数、进程排行和最近趋势。
- 进程详情页展示每日记录。
- 分组管理支持颜色和图标信息。
- SQLite 本地存储，启用 WAL、外键和 busy timeout。
- 系统托盘常驻，主窗口隐藏后显示悬浮小窗。
- 自定义无边框窗口标题栏。
- Anime Glass 主题：
  - 上传图片作为应用背景；
  - 自动从图片中提取主题色；
  - 可调节模糊、暗度、饱和度、玻璃透明度、辉光和圆角；
  - 主题变量统一作用到按钮、图表、进度条、开关、下拉框和应用内图标。
- 透明背景应用图标，以及跟随主题色变化的应用内 mask 图标。

## 下载

Windows 安装包在 GitHub Releases：

[TIME MASTER v0.1.0](https://github.com/yuyuyudlc/TIME-MASTER/releases/tag/v0.1.0)

可下载文件：

- `time-master_0.1.0_x64-setup.exe`：NSIS 安装包。
- `time-master_0.1.0_x64_en-US.msi`：MSI 安装包。

## 平台支持

TIME MASTER 当前主要面向 Windows。

原因是追踪引擎依赖 Windows 进程和焦点窗口 API。React 前端可以在其他平台开发调试，但真实进程追踪建议在 Windows 上验证。

## 技术栈

- 前端：React 19、TypeScript、Vite、React Router 7、Zustand、Recharts、Lucide React。
- 桌面运行时：Tauri v2。
- 后端：Rust。
- 数据库：SQLite，通过 `rusqlite` 访问。
- 进程扫描：`sysinfo`。
- Windows 集成：通过 `windows` crate 调用 Win32 API 识别焦点窗口。

## 开发

安装依赖：

```bash
pnpm install
```

启动 Tauri 桌面开发环境：

```bash
pnpm tauri dev
```

只启动 Vite 前端：

```bash
pnpm dev
```

构建前端：

```bash
pnpm build
```

构建桌面发布包：

```bash
pnpm tauri build
```

构建产物位置：

```text
src-tauri/target/release/
src-tauri/target/release/bundle/nsis/
src-tauri/target/release/bundle/msi/
```

## 使用方式

1. 启动 TIME MASTER。
2. 在 Dashboard 添加想要追踪的进程。
3. 设置显示名、分组，以及是否记录后台运行时长。
4. 保持追踪器运行。
5. 查看进程排行、每日记录和最近趋势。
6. 关闭主窗口时，应用会隐藏到托盘并显示悬浮小窗。

TIME MASTER 不会自动统计系统里的所有进程。只有手动加入追踪列表的进程才会累积焦点时长。

## Anime Glass 主题

Anime Glass 在设置页配置。

1. 开启 Anime Glass。
2. 上传一张图片。
3. 应用会从图片中提取主题调色板。
4. 调节模糊、暗度、饱和度、玻璃透明度、辉光和圆角。
5. 常规应用设置需要点击保存；Anime Glass 主题偏好会存储在本地主题配置中。

侧边栏和自定义标题栏里的应用图标使用 CSS mask，因此会跟随当前主题色变化。Windows 任务栏、托盘、安装包和 exe 图标是从 `public/app-icon.svg` 生成的静态系统资源。

## 数据存储

TIME MASTER 会在 Tauri 的应用数据目录中创建 SQLite 数据库：

```text
app.db
```

核心表：

- `groups`：进程分组。
- `processes`：被追踪进程和累计时长。
- `daily_records`：按天聚合的进程记录。
- `settings`：应用设置键值表。

默认设置包括：

- 追踪间隔：`1000ms`。
- 关闭主窗口时最小化到托盘：开启。
- 主题模式：跟随系统。
- 默认主窗口大小：`800 x 600`。

## 项目结构

```text
TIME-MASTER/
+-- public/
|   +-- app-icon.svg
|   +-- app-icon-mask.svg
|   +-- themes/
+-- src/
|   +-- components/
|   +-- pages/
|   +-- stores/
|   +-- styles/
|   +-- types/
|   +-- utils/
+-- src-tauri/
|   +-- capabilities/
|   +-- icons/
|   +-- src/
|   |   +-- commands/
|   |   +-- db/
|   |   +-- tracker/
|   |   +-- lib.rs
|   |   +-- models.rs
|   +-- build.rs
|   +-- tauri.conf.json
+-- package.json
+-- README.md
```

## 前后端通信

前端通过 `src/utils/api.ts` 调用 Tauri commands。

主要接口分组：

- 追踪控制：`start_tracking`、`stop_tracking`、`get_tracking_status`。
- 进程管理：`get_all_processes`、`get_process`、`add_tracked_process`、`update_process`、`delete_process`。
- 进程扫描：`get_running_processes`。
- 统计查询：`get_daily_records`、`get_all_daily_records`。
- 分组管理：`get_all_groups`、`create_group`、`update_group`、`delete_group`。
- 设置管理：`get_settings`、`update_settings`。

## 当前限制

- 完整追踪能力目前是 Windows 优先。
- 开机自启已有设置项，但完整 OS 自启动注册仍需要进一步验证。
- 设置页中的导入、导出按钮目前是入口，占位功能尚未完整实现。
- 部分历史源码注释和 UI 文案存在编码遗留问题；README、License 和公开元数据已经整理为干净文本。

## 许可证

MIT。详见 [LICENSE](LICENSE)。
