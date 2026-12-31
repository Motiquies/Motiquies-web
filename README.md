# Motiquies 官网

> **独立维护 / Independently maintained:** 本仓库继续作为独立项目维护（Motiquies 官网），不属于 Motiquies-OpenSource 单仓。组织内其他仓库的去向见[仓库总览与归档说明](https://github.com/Motiquies/Motiquies-OpenSource/blob/main/docs/LEGACY-REPOSITORIES.md)。  
> This website repository continues to be maintained independently. See the [repository overview](https://github.com/Motiquies/Motiquies-OpenSource/blob/main/docs/LEGACY-REPOSITORIES.md) for related repositories and archives.

[动静交映](https://motiquies.yuchan.moe/) 的中英文静态网站。页面使用 HTML、CSS 和 JavaScript，可在仓库根目录运行 `python -m http.server 8000` 预览。

仓库收录正式导航中的页面、帮助文章和网页素材。[下载页](server-download.html#release)默认使用中国线路，备用下载来自 [GitHub Releases](https://github.com/Motiquies/Motiquies-web/releases)。压缩包和对应的 SHA-256 校验文件应当来自同一版。模组、字体、图标与上游项目的署名和许可见相应页面和素材目录。

## 维护现行内容

- [3.5.1 客户端与更新器构建](https://github.com/Motiquies/Motiquies-OpenSource/tree/main/tools/releases/release-351) · [当前模组](server-mods.html#gameplay) · [按键帮助](server-help.html?article=common-questions#key-guide) · [MineAstr](https://github.com/Motiquies/MineAstr)
- 首页的两个入口 index.html、server.html 与历程页的「目前」段落共用同一套翻译说明。模组页的 MineAstr 卡片与清单也要一起核对。线上选用的模型属于本站配置，不能代表上游插件默认值。
- 版本升级时，下载区展示最新包。在[更新记录](server-download.html#changelog)按时间倒序保留全部公开版本的中英文正文、日期或原始平台标注，以及固定的版本锚点。旧系列使用原生 details 折叠。不要用版本号占位，也不要用当前键位覆盖历史记录。
- 发布前执行 python deploy/site_release.py pack，按命令帮助提供仓库外的输出路径。安装 Playwright 后运行 node tests/direct-download.cjs 和 node tests/current-mods.cjs，测试读取本地页面并拦截外部资源。

[历史 3.4.3 双端重建入口和外部依赖](https://github.com/Motiquies/Motiquies-OpenSource/blob/main/rebuild/stable-3.4.3/README.md) · [客户端、服务端组件与许可](https://github.com/Motiquies/Motiquies-OpenSource/blob/main/modules/README.md) · [标识系统](https://github.com/Motiquies/Motiquies-Sign-System)

`main` 收到提交后，GitHub Actions 将网站发布到现有 Linux 服务器。部署方式及回退命令见[部署说明](deploy/README.md)，更新内容见[变更记录](CHANGELOG.md)。
