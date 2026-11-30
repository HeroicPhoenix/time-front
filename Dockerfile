# syntax=docker/dockerfile:1

# ================================
# 第一阶段：构建 Vue 项目
# ================================
FROM crpi-v2fmzydhnzmlpzjc.cn-shanghai.personal.cr.aliyuncs.com/machenkai/node:24.14-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --registry=https://registry.npmmirror.com/

COPY . .
RUN npm run build


# ================================
# 第二阶段：Nginx 静态服务
# ================================
FROM crpi-v2fmzydhnzmlpzjc.cn-shanghai.personal.cr.aliyuncs.com/machenkai/nginx:1.28.2-alpine

RUN rm -rf /usr/share/nginx/html/*
COPY --from=builder /app/dist /usr/share/nginx/html

# 运行时配置，可通过 docker run -e 或 docker-compose environment 覆盖。
ENV ICP_FOOTER_VISIBLE=true \
    ICP_TEXT= \
    ICP_URL=https://beian.miit.gov.cn/ \
    PSB_FOOTER_VISIBLE=true \
    PSB_TEXT= \
    PSB_URL=https://beian.mps.gov.cn/#/query/webSearch

# 生成 Nginx 配置：支持 Vue Router history 路由、静态资源缓存及健康检查。
RUN printf '%s\n' \
'#!/bin/sh' \
'set -eu' \
'' \
'cat > /etc/nginx/conf.d/default.conf <<"EOF"' \
'server {' \
'    listen 80;' \
'    server_name _;' \
'' \
'    root /usr/share/nginx/html;' \
'    index index.html;' \
'    charset utf-8;' \
'' \
'    location = /health {' \
'        access_log off;' \
'        default_type text/plain;' \
'        return 200 "ok\n";' \
'    }' \
'' \
'    location = /config.js {' \
'        add_header Cache-Control "no-store, no-cache, must-revalidate" always;' \
'        add_header Pragma "no-cache" always;' \
'        expires -1;' \
'        try_files $uri =404;' \
'    }' \
'' \
'    location /assets/ {' \
'        access_log off;' \
'        expires 30d;' \
'        add_header Cache-Control "public, immutable";' \
'        try_files $uri =404;' \
'    }' \
'' \
'    location / {' \
'        try_files $uri $uri/ /index.html;' \
'    }' \
'}' \
'EOF' \
> /docker-entrypoint.d/30-generate-nginx-conf.sh \
    && chmod +x /docker-entrypoint.d/30-generate-nginx-conf.sh

# 每次容器启动时生成前端运行时配置，修改备案号不需要重新构建镜像。
RUN printf '%s\n' \
'#!/bin/sh' \
'set -eu' \
'' \
'escape_js() {' \
'  printf "%s" "$1" | sed "s/\\\\/\\\\\\\\/g; s/\"/\\\\\"/g"' \
'}' \
'' \
'ICP_FOOTER_VISIBLE_JS=$(escape_js "${ICP_FOOTER_VISIBLE:-true}")' \
'ICP_TEXT_JS=$(escape_js "${ICP_TEXT:-}")' \
'ICP_URL_JS=$(escape_js "${ICP_URL:-https://beian.miit.gov.cn/}")' \
'PSB_FOOTER_VISIBLE_JS=$(escape_js "${PSB_FOOTER_VISIBLE:-true}")' \
'PSB_TEXT_JS=$(escape_js "${PSB_TEXT:-}")' \
'PSB_URL_JS=$(escape_js "${PSB_URL:-https://beian.mps.gov.cn/#/query/webSearch}")' \
'' \
'cat > /usr/share/nginx/html/config.js <<EOF' \
'window.__APP_CONFIG__ = {' \
'  ICP_FOOTER_VISIBLE: "${ICP_FOOTER_VISIBLE_JS}",' \
'  ICP_TEXT: "${ICP_TEXT_JS}",' \
'  ICP_URL: "${ICP_URL_JS}",' \
'  PSB_FOOTER_VISIBLE: "${PSB_FOOTER_VISIBLE_JS}",' \
'  PSB_TEXT: "${PSB_TEXT_JS}",' \
'  PSB_URL: "${PSB_URL_JS}"' \
'};' \
'EOF' \
> /docker-entrypoint.d/40-generate-runtime-config.sh \
    && chmod +x /docker-entrypoint.d/40-generate-runtime-config.sh

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/health >/dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]
