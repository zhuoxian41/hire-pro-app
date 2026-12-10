# hire-pro-app

直聘宝 · 微信小程序（uni-app + Vue 2）。

## 视觉体系（2026-12 全端统一）

- **唯一真源 `styles/theme.less`**：71 个设计令牌（颜色/渐变/阴影 29、间距 13、圆角 7、字阶字重 14、交互尺寸与层级 8）。页面只允许引用变量，不再各写一套硬编码。
- **公共组件 `styles/base.less`**（由 `App.vue` 全局引入）：`zb-page` / `zb-hero` / `zb-canvas` / `zb-card` / `zb-btn` / `zb-tag` / `zb-chip` / `zb-field` / `zb-cell` / `zb-empty` / `zb-loading` / `zb-skeleton` / `zb-sheet` / `zb-dock` 等 57 个类名；`styles/interaction.less` 提供 `hover-*` 按压反馈，并尊重系统「减少动态效果」。
- **可用性底座**：底部安全区 `env(safe-area-inset-bottom)`、主操作热区 ≥88rpx、空状态改为 CSS 图形（不依赖 emoji）、列表带三点加载态、筛选栏右侧渐隐。
- **边界**：不引入任何 UI 框架（零新增依赖），不动 `.js` 业务逻辑与接口。8 个页面 + `JobCard` 组件全部统一。
- **改样式后必须重新编译**：本次改的是源码（`pages/`、`pkg-boss/`、`components/`、`styles/`），旧的 `unpackage/dist/dev/mp-weixin/` 产物**不会自动更新**。用 HBuilderX「重新运行」编译一次，再到微信开发者工具看效果。

> 登录页 `pages/login/login.vue` 是全屏渐变品牌页，刻意使用 `.login-page` 而非 `zb-page` 页面骨架。

## 本地运行前置条件

1. **后端 hire-pro 已启动**：默认监听 `8090`，MySQL（已执行 `sql/01_init.sql` ~ `05_config_crud.sql`，且导入 `06_all_cities.sql` 得到城市字典）、Redis `6379` 均可用。
2. 小程序请求地址在 `config/env.js`：默认 `dev` → `http://127.0.0.1:8090`。真机调试时把 `dev` 改成电脑在局域网的 IP（如 `http://192.168.1.10:8090`），手机与电脑需同一 WiFi。
3. 微信 appid 已在 `manifest.json`（mp-weixin.appid）与 `project.config.json` 统一为 `wx24fa2ae1a5a39319`。若你没有该小程序的管理权限，改成你自己的测试号 appid。

## 方式 A：HBuilderX（推荐，改完源码直接编译）

1. 用 HBuilderX 打开本目录（File → 导入 → 从本地目录导入）。
2. 顶部菜单：运行 → 运行到小程序模拟器 → 微信开发者工具。
3. HBuilderX 会编译源码到 `unpackage/dist/dev/mp-weixin/`，并自动拉起微信开发者工具。
4. 首次使用需在 HBuilderX 里安装 less 编译插件（工具 → 插件安装 → 编译 less 为 css）。**本次美化大量使用 Less 变量，没装插件会编译失败。**
5. 改了 `pages/*.vue`、`pkg-boss/**/*.vue`、`components/*.vue`、`styles/*.less` 后保存，HBuilderX 会重新编译；若没自动更新，手动「重新运行」。

## 方式 B：微信开发者工具（直接导入编译产物）

适合没有 HBuilderX、或只想看已编译版本的情况。源码改动需先用 HBuilderX 重新编译才会反映到产物。

1. 打开微信开发者工具 → 导入项目。
2. 目录选择：**项目根目录**（`hire-pro-app`），不是 `unpackage` 子目录——根目录的 `project.config.json` 已配置好 appid。
3. 若工具提示「appid 不一致」，以 `project.config.json` 为准。
4. 详情 → 本地设置 → 勾选 **「不校验合法域名、web-view、TLS 版本以及 HTTPS 证书」**（连本地 8090 必须）。
5. 编译成功后即可在模拟器操作；真机预览需手机与电脑同网段，且 `config/env.js` 的 `dev` 已改为局域网 IP。

> 注意：`unpackage/dist/dev/mp-weixin/` 是编译产物，不要直接编辑；每次源码改动后以 HBuilderX 重新编译为准。全端美化改的是源码，务必先重新编译一次，否则看到的仍是旧界面。

## 常见问题

- **登录后卡在登录页**：已修复（原 `switchTab` 改为 `reLaunch`，因项目未配置 tabBar）。
- **工单列表空白 / 请求失败**：先确认后端 8090 已启动、合法域名校验已关闭、`env.js` 地址正确；看控制台 `request fail` 具体原因。
- **拨号提示需实名**：正常业务拦截（错误码 40001），先在「我的 → 实名认证」完成认证。
- **城市只有默认数据**：执行 `hire-pro/sql/06_all_cities.sql` 导入 361 个城市字典。
- **改了样式没变化**：用 HBuilderX「重新运行」重新编译；确认已安装 less 编译插件。
