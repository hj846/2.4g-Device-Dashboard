# NEXUS 多品牌设备中心

Windows 桌面设备看板，使用 Electron、node-hid 和 Windows 蓝牙接口读取设备状态。

## 界面与使用

- 当前界面采用 StyleKit「量化线场」：暖白纸面、衬线标题、等宽参数，以及纸白、纯蓝、墨黑线场底色。旧版摄影壁纸入口已隐藏。
- 多设备大卡片横向排列，已连接状态显示绿色圆点，设备卡片显示电池图标。
- 精确匹配产品图库和同型号配色；缺图时使用对应类别的通用图作为采样来源。图片在界面中转换为四档竖线，不直接显示位图。点击主展示区可导入真实图片，按品牌、型号和类型保存在本机，重启后保留。
- 线条与轮廓保持固定，内部光效流动并响应鼠标位置。减少动态效果模式停止自动流光。卡片高度随可用空间调整，默认并排展示三张，更多设备横向浏览。
- 普通窗口固定为 1225 × 768，支持最大化与还原，禁止拖动边框缩放。
- 点击系统托盘 N 图标查看设备电量。关闭主窗口收起到托盘，通过托盘菜单或面板“退出”彻底关闭。

## 设备支持与限制

已实现雷柏 VT3S V2、狼蛛 F75、雷蛇 Basilisk X HyperSpeed、迈从 K87 V3 的对应电量协议，另提供通用 HID 枚举、品牌识别、USB 有线识别和 Windows 蓝牙状态读取。协议按型号适配，不代表整个品牌全部型号均支持电量读取。

赛睿 Arctis Nova 5 的 1038:2232 接收器适配已实现并通过模拟报文验证，尚未实机确认。墨刃 Bold TKL HE 按明确设备名称识别为有线键盘；无法仅凭通用 USB 名称确认品牌。详见 [适配说明](resources/NOVA5-BOLD-SUPPORT.md)。

启动电量查询限制为三轮，之后按设备活动触发并节流；闲置时不连续主动查询。HID 与蓝牙枚举分别执行，后台枚举间隔为 15 秒，设备插拔可触发刷新。无法读取的电量与信号显示未知；有线设备不显示电量与信号。

雷柏信号等级来自实验字段的近远距离标定，不是经过确认的 dBm / RSSI。接收器被系统枚举也不等于外设在线。当前不提供真实 DPI 写入。

## 开发与打包

在 Windows 上使用 Node.js，执行：

```sh
cd desktop-demo
npm ci
npm test
npm start
npm run build:win
```

打包输出：`release/NEXUS-win32-x64/NEXUS.exe`。分发时需保留整个目录，包括 `resources/app.asar.unpacked` 下的原生模块和 PowerShell 脚本。依赖和打包产物不提交到 Git。

界面与集成检查可在 desktop-demo 下运行：

```sh
npx electron check-showcase.cjs
npx electron check-custom-artwork.cjs
npx electron check-tray.cjs
npx electron check-window.cjs
npx electron check-line-field.cjs
```

界面检查使用模拟设备，不代替实机协议验证。设备数据处理测试运行 `npm test`。

## 素材与许可

厂商图片与标识归各自权利方所有。协议来源见 [第三方说明](desktop-demo/THIRD-PARTY-NOTICES.txt)，HarmonyOS Sans 许可见 [字体许可](desktop-demo/assets/fonts/LICENSE.txt)。通用图的生成方式和提示词见 [资源记录](resources/GENERIC-ARTWORK.md)。本机设备采集记录和下载的驱动研究缓存不提交。

## 代码职责与清理约定

- `main.cjs`：窗口、单实例、托盘和设备服务生命周期。
- `app-ipc.cjs`：设备、产品图片与外观 IPC 注册，通过参数注入窗口和服务。
- `base.css`：从 HTML 提取的基础布局；`showcase.css`、`ios.css` 与 `line-field.css` 按顺序覆盖，暂保留兼容关系。
- `build.cjs`：统一打包入口，排除测试、检查脚本和旧模拟后端；支持 `NEXUS_BUILD_OUTPUT`、`NEXUS_ELECTRON_CACHE`。
- `npm run test:ui`：顺序运行六组 Electron 界面与集成检查。

生成的 `resources/ui-*-preview.png` 不纳入版本控制。旧文件移入本机 `.local-archive/`，原始图库仍是资源生成脚本的输入，不作为重复文件删除。

### 设备卡片配色规则

- 固定四档：灰黑、蓝白、黑红、设备配色。第四档内部随产品颜色变化，不新增额外档位。
- 优先采用图库中当前产品变体的颜色名称；多色名称优先采用彩色点缀，再考虑黑白灰。
- 浅色采用低饱和浅底与深色线条；鲜艳颜色采用同色系深底与亮色线条；黑白灰采用冷暖中性色。
- 未知颜色及自定义上传图片采用品牌启发配色；未知品牌采用钛灰。品牌方案属于界面设计选择，并非官方品牌规范。
- 点击产品配色会自动启用第四档，同时更新背景、线条、文字和底板，并保存选择。
- 规则集中于 desktop-demo/card-colors.js；测试要求正文对比度至少 4.5:1、主要线条色至少 3:1（动效中的淡线仍保留原有透明层级）。

答辩介绍与技术边界见 [技术答辩说明](resources/DEFENSE.md)。
