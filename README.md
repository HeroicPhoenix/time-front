# Blue Time

## 备案页脚配置

在 `docker-compose.yml` 的 `environment` 中配置：

```yaml
ICP_FOOTER_VISIBLE: "true"
ICP_TEXT: "" # 填写当前网站原有的工信部备案号
ICP_URL: "https://beian.miit.gov.cn/"
PSB_FOOTER_VISIBLE: "true"
PSB_TEXT: "公安备案测试"
PSB_URL: "https://beian.mps.gov.cn/#/query/webSearch"
```

两项独立控制，开关设为 `"false"` 或文字留空即隐藏对应项。公安备案的小警徽与文字共用查询链接，在新窗口打开。图标随前端打包，文字随网站主题变化，手机和平板支持自动换行；全屏时钟模式仍隐藏页脚。

首次启用本次功能需要构建包含新代码的镜像，例如本地执行 `docker compose up -d --build`。已有部署可将上述环境变量合并到现有 Compose，保留自己的镜像地址、端口等设置。

使用新镜像后，仅修改备案配置不需要重新构建前端，执行 `docker compose up -d --force-recreate` 并刷新页面即可。单独 `restart` 不会应用 Compose 中新的环境变量。本地开发使用 `public/config.js`（默认备案文字留空），运行 `npm run dev`。
