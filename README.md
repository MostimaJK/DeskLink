# DeskLink

Windows 局域网设备发现与远程桌面客户端，采用 Electron 和 React。

## 双机测试

两台 Windows x64 电脑均安装并启动 QuickDesk，在 QuickDesk 设置中启用 stdio MCP。下载本仓库 Releases 中的 DeskLink Setup 安装包，在两台电脑上运行 DeskLink。附近设备通过 UDP 45689 广播发现。Windows 防火墙需要允许 DeskLink 使用专用网络。选择设备并输入对端访问码，或使用九位设备 ID 手动连接。

QuickDesk 负责原生远控窗口与信令。公网断开时建立新会话尚未实现。分辨率和帧率在原生会话的悬浮菜单调节，实际效果取决于被控端显示配置、编码性能和链路。

## 开发

安装 Node.js 后运行 npm ci 和 npm start。可用 QUICKDESK_DIR 指定 QuickDesk 安装目录。运行 npm run build:win 生成 Windows x64 安装包与更新清单。软件更新页从本仓库公开 Releases 检查版本，下载后由用户确认重启。发布更新时递增 package.json 和锁文件中的版本，并将安装包、blockmap 和 latest.yml 一起发布到对应版本的正式 Release。
