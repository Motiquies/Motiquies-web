# Motiquies 官网

> **独立维护 / Independently maintained:** 本仓库继续作为独立项目维护（Motiquies 官网），不属于 Motiquies-OpenSource 单仓。组织内其他仓库的去向见[仓库总览与归档说明](https://github.com/Motiquies/Motiquies-OpenSource/blob/main/docs/LEGACY-REPOSITORIES.md)。  
> This website repository continues to be maintained independently. See the [repository overview](https://github.com/Motiquies/Motiquies-OpenSource/blob/main/docs/LEGACY-REPOSITORIES.md) for related repositories and archives.

[动静交映](https://motiquies.yuchan.moe/) 的中英文静态网站。页面使用 HTML、CSS 和 JavaScript，可在仓库根目录运行 `python -m http.server 8000` 预览。

仓库收录正式导航中的页面、帮助文章和网页素材。客户端 ZIP 与 SHA-256 校验文件可从官网的 `/downloads/` 和 [GitHub Releases](https://github.com/Motiquies/Motiquies-web/releases) 下载。模组、字体、图标与上游项目的署名和许可见相应页面和素材目录。

[3.4.1 双端重建入口和外部依赖](https://github.com/Motiquies/Motiquies-OpenSource/blob/main/rebuild/stable-3.4.1/README.md) · [客户端、服务端组件与许可](https://github.com/Motiquies/Motiquies-OpenSource/blob/main/modules/README.md) · [标识系统](https://github.com/Motiquies/Motiquies-Sign-System)

`main` 收到提交后，GitHub Actions 将网站发布到现有 Linux 服务器。部署方式及回退命令见[部署说明](deploy/README.md)，更新内容见[变更记录](CHANGELOG.md)。
