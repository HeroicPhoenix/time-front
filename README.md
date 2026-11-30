# Blue Time

## 备案页脚配置

在 `docker-compose.yml` 的 `environment` 中配置：

```yaml
ICP_FOOTER_VISIBLE: "true"
ICP_TEXT: "" # 填写当前网站原有的工信部备案号
ICP_URL: "https://beian.miit.gov.cn/"
PSB_FOOTER_VISIBLE: "true"
PSB_TEXT: "" # 填写当前网站自己的公安备案号
PSB_URL: "https://beian.mps.gov.cn/#/query/webSearch"
```

两项独立控制，开关设为 `"false"` 或文字留空即隐藏对应项。公安备案的小警徽与文字共用查询链接，在新窗口打开。图标随前端打包，文字随网站主题变化，手机和平板支持自动换行；全屏时钟模式仍隐藏页脚。

首次启用本次功能需要构建包含新代码的镜像，例如本地执行 `docker compose up -d --build`。已有部署可将上述环境变量合并到现有 Compose，保留自己的镜像地址、端口等设置。

使用新镜像后，仅修改备案配置不需要重新构建前端，执行 `docker compose up -d --force-recreate` 并刷新页面即可。单独 `restart` 不会应用 Compose 中新的环境变量。本地开发使用 `public/config.js`（默认备案文字留空），运行 `npm run dev`。

## 镜像源与私有部署配置

Dockerfile 保留原有 ACR 中的 Node.js 24.14-alpine 和 Nginx 1.28.2-alpine 基础镜像，以及原有多阶段构建、npm 镜像源、启动脚本和容器端口。ACR 继续从 GitHub 按该 Dockerfile 构建，无需新增构建参数或更换构建方式。为兼容该流程，Dockerfile 中保留这两个基础镜像仓库地址；地址本身不包含访问凭证，如需拉取认证，应在构建平台配置。

个人备案号、网站部署域名、成品镜像地址和部署参数请放在本地 `compose.private.yml` 中，再通过 Compose 合并使用，例如 `docker compose -f docker-compose.yml -f compose.private.yml up -d`。该文件以及 `.env`、密钥文件已加入 Git 和 Docker 忽略规则，不应提交；认证凭证应由本地或构建平台安全保存。已有服务器继续使用自己的 Compose 配置即可。

## 开源协议

本项目原创代码使用 [Apache License 2.0](LICENSE)。

第三方依赖保留各自的许可证；公安备案标识的来源见 [资源说明](src/assets/psb-badge.source.md)，不作为本项目原创素材重新授权。部署者应填写自己的备案信息。
