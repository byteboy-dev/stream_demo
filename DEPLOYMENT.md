# Stream Demo 完整部署指南

> 本文档提供详细的生产环境部署步骤，适用于已有 Python 后端 + React 前端 + WhatsApp 机器人的服务器环境。

## 📋 目录

- [环境要求](#环境要求)
- [部署架构](#部署架构)
- [详细部署步骤](#详细部署步骤)
- [多域名配置](#多域名配置)
- [HTTPS 配置](#https-配置)
- [常见问题排查](#常见问题排查)
- [监控与维护](#监控与维护)
- [回滚方案](#回滚方案)

---

## 🔧 环境要求

### 服务器环境
- **操作系统**: Ubuntu 20.04+ / Debian 11+ / CentOS 8+
- **Node.js**: v18.0.0 或更高版本
- **Python**: 3.8+ (已安装)
- **Nginx**: 1.18+ (已安装)
- **内存**: 至少 1GB 可用内存
- **磁盘**: 至少 2GB 可用空间

### 必需软件
```bash
# 检查 Node.js 版本
node -v  # 应该 >= v18.0.0

# 检查 Python 版本
python3 --version  # 应该 >= 3.8

# 检查 Nginx
nginx -v

# 检查 PM2（如果未安装，后续步骤会安装）
pm2 -v
```

---

## 🏗️ 部署架构

```
Internet
    ↓
[域名 DNS 解析]
    ↓
[Nginx 反向代理 :80/:443]
    ↓
    ├─→ stream.example.com → Next.js App (:3005)
    ├─→ example.com → React Native 前端
    └─→ api.example.com → Python 后端
```


### 端口分配
- **3005**: Next.js Stream Demo (本项目)
- **现有端口**: Python 后端、React 前端 (保持不变)
- **80/443**: Nginx 监听端口

---

## 📦 详细部署步骤

### 步骤 1: 服务器环境准备

#### 1.1 更新系统包
```bash
# Ubuntu/Debian
sudo apt update && sudo apt upgrade -y

# CentOS/RHEL
sudo yum update -y
```

#### 1.2 安装/更新 Node.js
```bash
# 检查当前版本
node -v

# 如果版本低于 v18，安装最新 LTS 版本
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs

# CentOS/RHEL
curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -
sudo yum install -y nodejs

# 验证安装
node -v
npm -v
```

#### 1.3 安装 PM2 进程管理器
```bash
# 全局安装 PM2
sudo npm install -g pm2

# 验证安装
pm2 -v

# 查看当前运行的进程
pm2 list
```

#### 1.4 安装 Python 依赖 (使用虚拟环境)

由于新版 Ubuntu 限制了全局 pip 安装，请务必使用虚拟环境：

```bash
# 安装 venv 模块
sudo apt update
sudo apt install python3-venv python3-dev -y

# 创建虚拟环境
cd /var/www/camera
python3 -m venv .venv

# 激活虚拟环境
source .venv/bin/activate

# 安装依赖
pip install curl-cffi

# 验证安装
python3 -c "import curl_cffi; print('curl-cffi installed successfully')"
```


---

### 步骤 2: 上传项目到服务器

#### 2.1 在本地打包项目
```bash
# 在项目根目录执行
# 排除不需要的文件
tar -czf stream_demo.tar.gz \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  --exclude=.venv \
  --exclude=*.log \
  .

# 查看压缩包大小
ls -lh stream_demo.tar.gz
```

#### 2.2 上传到服务器
```bash
# 使用 SCP 上传（替换为你的服务器信息）
scp stream_demo.tar.gz user@your-server-ip:/tmp/

# 或使用 rsync（更快，支持断点续传）
rsync -avz --progress stream_demo.tar.gz user@your-server-ip:/tmp/
```

#### 2.3 在服务器上解压
```bash
# SSH 登录服务器
ssh user@your-server-ip

# 创建项目目录（建议与其他项目同级）
sudo mkdir -p /var/www/camera
sudo chown $USER:$USER /var/www/camera

# 解压项目
cd /var/www/camera
tar -xzf /tmp/stream_demo.tar.gz

# 清理临时文件
rm /tmp/stream_demo.tar.gz

# 验证文件
ls -la
```


---

### 步骤 3: 构建项目

#### 3.1 安装依赖
```bash
cd /var/www/camera

# 安装生产依赖
npm install --production

# 如果需要开发依赖（用于构建）
npm install

# 验证依赖安装
npm list --depth=0
```

#### 3.2 构建生产版本
```bash
# 执行构建
npm run build

# 构建过程可能需要 1-3 分钟
# 成功后会看到类似输出：
# ✓ Compiled successfully
# ✓ Linting and checking validity of types
# ✓ Collecting page data
# ✓ Generating static pages
```

#### 3.3 验证构建结果
```bash
# 检查 .next 目录
ls -la .next/

# 应该看到以下关键目录：
# - .next/static/     (静态资源)
# - .next/server/     (服务端代码)
# - .next/standalone/ (独立部署文件，如果配置了)

# 测试本地运行
npm start &
sleep 5
curl http://localhost:3000
kill %1
```


---

### 步骤 4: 配置 PM2 进程管理

#### 4.1 创建 PM2 配置文件
```bash
cd /var/www/camera

# 创建 ecosystem.config.js
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'camera-stream',
      script: 'npm',
      args: 'start',
      cwd: '/var/www/camera',
      env: {
        NODE_ENV: 'production',
        PORT: 3005,
        NEXT_PUBLIC_BASE_URL: 'http://127.0.0.1:3005',
        PYTHON_PATH: '/var/www/camera/.venv/bin/python3'
      },
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      min_uptime: '10s',
      max_restarts: 10,
      restart_delay: 4000
    }
  ]
};
EOF
```

#### 4.2 创建日志目录
```bash
mkdir -p logs
chmod 755 logs
```

#### 4.3 启动应用
```bash
# 启动应用
pm2 start ecosystem.config.js

# 查看状态
pm2 status

# 查看实时日志
pm2 logs stream-demo

# 查看详细信息
pm2 show stream-demo
```

#### 4.4 配置开机自启
```bash
# 生成启动脚本
pm2 startup

# 执行上面命令输出的 sudo 命令（类似下面这样）
# sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u your-user --hp /home/your-user

# 保存当前 PM2 进程列表
pm2 save

# 验证自启动配置
sudo systemctl status pm2-your-user
```


#### 4.5 验证应用运行
```bash
# 检查端口监听
sudo netstat -tuln | grep 3005
# 或
sudo ss -tuln | grep 3005

# 测试本地访问
curl http://127.0.0.1:3005

# 应该返回 HTML 内容
```

---

## 🌐 多域名配置

### 方案 A: 独立子域名（强烈推荐）

这是最佳方案，可以完全隔离不同服务，便于管理和扩展。

#### A.1 配置 DNS 解析

登录你的域名服务商（阿里云、腾讯云、Cloudflare 等），添加 A 记录：

```
类型: A
主机记录: stream
记录值: 你的服务器公网 IP
TTL: 600 (10分钟)
```

示例：
- 如果你的主域名是 `example.com`
- 新域名将是 `stream.example.com`

#### A.2 等待 DNS 生效
```bash
# 检查 DNS 是否生效（在本地或服务器执行）
nslookup stream.example.com

# 或使用 dig
dig stream.example.com

# 应该返回你的服务器 IP
```


#### A.3 创建 Nginx 配置文件
```bash
# 创建新的站点配置
sudo nano /etc/nginx/sites-available/stream-demo

# 或使用 vim
sudo vim /etc/nginx/sites-available/stream-demo
```

添加以下配置：

```nginx
# HTTP 配置（稍后会自动升级到 HTTPS）
server {
    listen 80;
    listen [::]:80;
    server_name stream.example.com;  # 替换为你的实际域名

    # 日志文件
    access_log /var/log/nginx/stream-demo-access.log;
    error_log /var/log/nginx/stream-demo-error.log;

    # 客户端上传大小限制
    client_max_body_size 10M;

    # Next.js 应用代理
    location / {
        proxy_pass http://127.0.0.1:3005;
        proxy_http_version 1.1;
        
        # WebSocket 支持
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        
        # 请求头转发
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # 缓存控制
        proxy_cache_bypass $http_upgrade;
        
        # 超时设置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Next.js 静态资源优化
    location /_next/static {
        proxy_pass http://127.0.0.1:3005;
        proxy_cache_valid 200 365d;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # 图片资源优化
    location ~* \.(jpg|jpeg|png|gif|ico|svg|webp)$ {
        proxy_pass http://127.0.0.1:3005;
        proxy_cache_valid 200 30d;
        add_header Cache-Control "public, max-age=2592000";
    }
}
```


#### A.4 启用站点配置
```bash
# 创建软链接到 sites-enabled
sudo ln -s /etc/nginx/sites-available/stream-demo /etc/nginx/sites-enabled/

# 测试 Nginx 配置
sudo nginx -t

# 如果显示 "syntax is ok" 和 "test is successful"，则重载配置
sudo systemctl reload nginx

# 或
sudo nginx -s reload
```

#### A.5 验证访问
```bash
# 在服务器上测试
curl -H "Host: stream.example.com" http://127.0.0.1

# 在本地浏览器访问
# http://stream.example.com
```

---

### 方案 B: 子路径部署

如果你想在 `example.com/stream` 访问，需要额外配置。

#### B.1 修改 Next.js 配置

编辑 `next.config.ts`：

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: '/stream',  // 添加这一行
  images: {
    remotePatterns: [
      // ... 保持原有配置
    ],
  },
};

export default nextConfig;
```

#### B.2 重新构建
```bash
cd /var/www/camera
npm run build
pm2 restart stream-demo
```


#### B.3 修改现有 Nginx 配置

在你现有的 `example.com` 配置文件中添加：

```nginx
# 在现有的 server 块中添加
location /stream/ {
    proxy_pass http://127.0.0.1:3005/stream/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_cache_bypass $http_upgrade;
}

location /stream/_next/static {
    proxy_pass http://127.0.0.1:3005/stream/_next/static;
    add_header Cache-Control "public, max-age=31536000, immutable";
}
```

```bash
# 测试并重载
sudo nginx -t
sudo systemctl reload nginx
```

---

## 🔒 HTTPS 配置

使用 Let's Encrypt 免费 SSL 证书（推荐）。

### 安装 Certbot

```bash
# Ubuntu/Debian
sudo apt install certbot python3-certbot-nginx -y

# CentOS/RHEL
sudo yum install certbot python3-certbot-nginx -y

# 验证安装
certbot --version
```

### 自动配置 HTTPS

```bash
# 为独立域名配置（方案 A）
sudo certbot --nginx -d stream.example.com

# 如果有多个域名
sudo certbot --nginx -d stream.example.com -d www.stream.example.com

# Certbot 会询问：
# 1. 输入邮箱（用于证书到期提醒）
# 2. 同意服务条款
# 3. 是否重定向 HTTP 到 HTTPS（选择 2: Redirect）
```


### 测试自动续期

```bash
# 测试续期（不会真正续期）
sudo certbot renew --dry-run

# 如果成功，Certbot 会自动在 cron 或 systemd timer 中添加续期任务
# 查看续期定时任务
sudo systemctl list-timers | grep certbot
```

### 验证 HTTPS

```bash
# 测试 HTTPS 访问
curl -I https://stream.example.com

# 应该返回 200 OK 和 SSL 证书信息

# 在浏览器访问
# https://stream.example.com
```

---

## 🔍 常见问题排查

### 问题 1: 端口被占用

**症状**: PM2 启动失败，提示端口已被占用

```bash
# 检查端口占用
sudo lsof -i :3005
# 或
sudo netstat -tuln | grep 3005

# 如果被占用，查看是什么进程
sudo lsof -i :3005 | grep LISTEN

# 解决方案 1: 停止占用进程
sudo kill -9 <PID>

# 解决方案 2: 修改端口
# 编辑 ecosystem.config.js，将 PORT 改为其他值（如 3006）
nano ecosystem.config.js
pm2 restart stream-demo
```

---

### 问题 2: PM2 启动失败

**症状**: `pm2 start` 后状态显示 `errored` 或 `stopped`

```bash
# 查看详细错误日志
pm2 logs stream-demo --lines 100

# 常见原因及解决方案：

# 原因 1: Node.js 版本过低
node -v  # 需要 >= 18
# 解决: 升级 Node.js（参考步骤 1.2）

# 原因 2: 依赖未安装
cd /var/www/camera
npm install

# 原因 3: 构建失败
npm run build

# 原因 4: 权限问题
sudo chown -R $USER:$USER /var/www/camera
chmod -R 755 /var/www/camera

# 重新启动
pm2 delete stream-demo
pm2 start ecosystem.config.js
```


---

### 问题 3: Nginx 502 Bad Gateway

**症状**: 浏览器访问显示 502 错误

```bash
# 1. 检查 Next.js 应用是否运行
pm2 status
pm2 logs stream-demo

# 2. 检查端口是否正确监听
curl http://127.0.0.1:3005

# 3. 查看 Nginx 错误日志
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/stream-demo-error.log

# 4. 检查 SELinux（CentOS/RHEL）
sudo getenforce
# 如果是 Enforcing，临时关闭测试
sudo setenforce 0
# 或配置 SELinux 允许 Nginx 连接
sudo setsebool -P httpd_can_network_connect 1

# 5. 检查防火墙
sudo ufw status
sudo firewall-cmd --list-all

# 6. 重启服务
pm2 restart stream-demo
sudo systemctl restart nginx
```

---

### 问题 4: Python 脚本无法执行

**症状**: API 调用失败，日志显示 Python 相关错误

```bash
# 1. 检查虚拟环境是否激活或路径是否正确
# 尝试手动运行
source /var/www/stream_demo/.venv/bin/activate
python3 -c "import curl_cffi; print('OK')"

# 2. 如果缺少库，在激活环境后安装
pip install curl-cffi

# 3. 检查 ecosystem.config.js 中的 PYTHON_PATH
# 应该指向虚拟环境中的 python 解释器
# 例如: /var/www/stream_demo/.venv/bin/python3
```

---

### 问题 5: 静态资源 404

**症状**: 页面加载但样式丢失，控制台显示 404 错误

```bash
# 1. 检查 .next 目录
ls -la /var/www/stream_demo/.next/static/

# 2. 如果目录为空或不存在，重新构建
cd /var/www/stream_demo
npm run build

# 3. 检查 Nginx 配置中的 proxy_pass
sudo nginx -t
sudo cat /etc/nginx/sites-available/stream-demo

# 4. 清除浏览器缓存并刷新
# Ctrl+Shift+R (Chrome/Firefox)
```


---

### 问题 6: 域名无法访问

**症状**: 通过 IP 可以访问，但域名无法访问

```bash
# 1. 检查 DNS 解析
nslookup stream.example.com
dig stream.example.com

# 2. 检查 Nginx server_name 配置
sudo grep -r "server_name" /etc/nginx/sites-enabled/

# 3. 检查防火墙端口
sudo ufw status
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# CentOS/RHEL
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload

# 4. 检查云服务器安全组
# 登录云服务商控制台，确保开放 80 和 443 端口

# 5. 测试本地 hosts 文件（临时测试）
# 在本地电脑编辑 /etc/hosts (Mac/Linux) 或 C:\Windows\System32\drivers\etc\hosts (Windows)
# 添加: your-server-ip stream.example.com
```

---

### 问题 7: 与现有服务冲突

**症状**: 部署后其他服务无法访问

```bash
# 1. 检查所有 Nginx 配置
sudo nginx -T | grep server_name

# 2. 检查端口冲突
sudo netstat -tuln | grep -E ':(80|443|3000|3005|8080)'

# 3. 查看所有 PM2 进程
pm2 list

# 4. 检查 Nginx 配置优先级
ls -la /etc/nginx/sites-enabled/

# 5. 确保不同服务使用不同的 server_name 或 location
# 编辑冲突的配置文件
sudo nano /etc/nginx/sites-available/your-config

# 6. 重新加载 Nginx
sudo nginx -t
sudo systemctl reload nginx
```

---

### 问题 8: 内存不足

**症状**: 应用频繁重启，服务器响应慢

```bash
# 1. 检查内存使用
free -h
pm2 monit

# 2. 查看应用内存占用
pm2 show stream-demo

# 3. 降低内存限制或增加服务器内存
# 编辑 ecosystem.config.js
nano ecosystem.config.js
# 修改: max_memory_restart: '512M'  # 降低限制

# 4. 启用 swap（临时方案）
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# 5. 永久启用 swap
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```


---

## 📊 监控与维护

### 日常监控命令

```bash
# 查看应用状态
pm2 status

# 实时监控资源使用
pm2 monit

# 查看实时日志
pm2 logs stream-demo --lines 50

# 查看错误日志
pm2 logs stream-demo --err --lines 50

# 查看 Nginx 访问日志
sudo tail -f /var/log/nginx/stream-demo-access.log

# 查看 Nginx 错误日志
sudo tail -f /var/log/nginx/stream-demo-error.log

# 检查磁盘空间
df -h

# 检查内存使用
free -h

# 检查 CPU 使用
top
# 或
htop
```

### 日志管理

```bash
# 清理 PM2 日志
pm2 flush

# 配置日志轮转（防止日志文件过大）
sudo nano /etc/logrotate.d/stream-demo
```

添加以下内容：

```
/var/www/stream_demo/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    missingok
    create 0644 your-user your-user
}
```

### 性能优化

```bash
# 1. 启用 Nginx Gzip 压缩
sudo nano /etc/nginx/nginx.conf
```

确保包含以下配置：

```nginx
http {
    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript 
               application/json application/javascript application/xml+rss 
               application/rss+xml font/truetype font/opentype 
               application/vnd.ms-fontobject image/svg+xml;
}
```

```bash
# 重载 Nginx
sudo systemctl reload nginx
```


### 定期维护任务

```bash
# 每周执行一次

# 1. 更新系统包
sudo apt update && sudo apt upgrade -y

# 2. 清理旧的日志
pm2 flush
sudo find /var/log/nginx/ -name "*.gz" -mtime +30 -delete

# 3. 检查磁盘空间
df -h

# 4. 检查应用健康状态
curl -I https://stream.example.com

# 5. 备份配置文件（见下方备份方案）
```

---

## 🔄 更新与回滚

### 更新应用

```bash
# 1. 在本地拉取最新代码并测试
git pull origin main
npm install
npm run build
npm run dev  # 本地测试

# 2. 打包新版本
tar -czf stream_demo_v2.tar.gz \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  .

# 3. 上传到服务器
scp stream_demo_v2.tar.gz user@your-server:/tmp/

# 4. 在服务器上备份当前版本
ssh user@your-server
cd /var/www
sudo cp -r stream_demo stream_demo_backup_$(date +%Y%m%d_%H%M%S)

# 5. 解压新版本
cd /var/www/stream_demo
tar -xzf /tmp/stream_demo_v2.tar.gz

# 6. 安装依赖并构建
npm install --production
npm run build

# 7. 重启应用
pm2 restart stream-demo

# 8. 验证更新
pm2 logs stream-demo --lines 50
curl https://stream.example.com

# 9. 如果成功，清理备份
# sudo rm -rf /var/www/stream_demo_backup_*
```

### 快速回滚

```bash
# 如果更新后出现问题，快速回滚

# 1. 停止当前应用
pm2 stop stream-demo

# 2. 恢复备份
cd /var/www
sudo rm -rf stream_demo
sudo cp -r stream_demo_backup_YYYYMMDD_HHMMSS stream_demo
sudo chown -R $USER:$USER stream_demo

# 3. 重启应用
pm2 restart stream-demo

# 4. 验证
curl https://stream.example.com
```


---

## 💾 备份方案

### 自动备份脚本

创建备份脚本：

```bash
sudo nano /usr/local/bin/backup-stream-demo.sh
```

添加以下内容：

```bash
#!/bin/bash

# 配置
PROJECT_DIR="/var/www/stream_demo"
BACKUP_DIR="/var/backups/stream-demo"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=7

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份项目文件（排除 node_modules 和 .next）
tar -czf $BACKUP_DIR/stream_demo_$DATE.tar.gz \
  --exclude=node_modules \
  --exclude=.next \
  -C /var/www stream_demo

# 备份 Nginx 配置
sudo cp /etc/nginx/sites-available/stream-demo \
  $BACKUP_DIR/nginx_config_$DATE.conf

# 备份 PM2 配置
cp $PROJECT_DIR/ecosystem.config.js \
  $BACKUP_DIR/pm2_config_$DATE.js

# 删除旧备份
find $BACKUP_DIR -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete
find $BACKUP_DIR -name "*.conf" -mtime +$RETENTION_DAYS -delete
find $BACKUP_DIR -name "*.js" -mtime +$RETENTION_DAYS -delete

echo "Backup completed: $BACKUP_DIR/stream_demo_$DATE.tar.gz"
```

```bash
# 设置执行权限
sudo chmod +x /usr/local/bin/backup-stream-demo.sh

# 测试备份
sudo /usr/local/bin/backup-stream-demo.sh

# 设置定时任务（每天凌晨 2 点备份）
sudo crontab -e
```

添加：

```
0 2 * * * /usr/local/bin/backup-stream-demo.sh >> /var/log/backup-stream-demo.log 2>&1
```

---

## 📋 部署检查清单

完成部署后，按以下清单逐项验证：

### 环境检查
- [ ] Node.js 版本 >= 18.0.0
- [ ] Python 3 已安装 curl-cffi
- [ ] PM2 已全局安装
- [ ] Nginx 已安装并运行

### 应用检查
- [ ] 项目文件已上传到 `/var/www/stream_demo`
- [ ] 依赖已安装 (`npm install`)
- [ ] 项目已构建 (`npm run build`)
- [ ] `.next` 目录存在且完整

### PM2 检查
- [ ] PM2 进程运行正常 (`pm2 status`)
- [ ] 端口 3005 正常监听 (`netstat -tuln | grep 3005`)
- [ ] 本地可访问 (`curl http://127.0.0.1:3005`)
- [ ] PM2 开机自启已配置 (`pm2 startup` + `pm2 save`)

### Nginx 检查
- [ ] Nginx 配置文件已创建
- [ ] 配置文件已启用（软链接到 sites-enabled）
- [ ] Nginx 配置测试通过 (`sudo nginx -t`)
- [ ] Nginx 已重载配置

### DNS 检查
- [ ] DNS A 记录已添加
- [ ] DNS 解析正常 (`nslookup stream.example.com`)
- [ ] 域名指向正确的服务器 IP

### 访问检查
- [ ] HTTP 访问正常 (`curl http://stream.example.com`)
- [ ] 浏览器可以访问
- [ ] 页面样式正常加载
- [ ] API 接口正常工作

### HTTPS 检查（如果配置）
- [ ] SSL 证书已安装
- [ ] HTTPS 访问正常 (`curl https://stream.example.com`)
- [ ] HTTP 自动重定向到 HTTPS
- [ ] 证书自动续期已配置

### 监控检查
- [ ] PM2 日志正常 (`pm2 logs`)
- [ ] Nginx 日志正常
- [ ] 无错误信息
- [ ] 资源使用正常 (`pm2 monit`)


---

## 🚨 应急处理

### 应用崩溃

```bash
# 1. 查看错误日志
pm2 logs stream-demo --err --lines 100

# 2. 尝试重启
pm2 restart stream-demo

# 3. 如果持续崩溃，停止应用并检查
pm2 stop stream-demo
cd /var/www/stream_demo
npm run build  # 重新构建
pm2 start ecosystem.config.js

# 4. 如果仍然失败，回滚到备份版本
```

### 服务器资源耗尽

```bash
# 1. 查看资源使用
top
free -h
df -h

# 2. 清理日志
pm2 flush
sudo journalctl --vacuum-time=3d

# 3. 清理 npm 缓存
npm cache clean --force

# 4. 清理旧的备份
sudo find /var/backups -mtime +7 -delete

# 5. 重启应用
pm2 restart stream-demo
```

### Nginx 无法启动

```bash
# 1. 检查配置错误
sudo nginx -t

# 2. 查看错误日志
sudo tail -f /var/log/nginx/error.log

# 3. 检查端口占用
sudo lsof -i :80
sudo lsof -i :443

# 4. 重启 Nginx
sudo systemctl restart nginx

# 5. 如果失败，临时禁用新配置
sudo rm /etc/nginx/sites-enabled/stream-demo
sudo systemctl restart nginx
```

---

## 📞 技术支持

### 有用的命令速查

```bash
# PM2 相关
pm2 list                    # 查看所有进程
pm2 restart stream-demo     # 重启应用
pm2 stop stream-demo        # 停止应用
pm2 delete stream-demo      # 删除应用
pm2 logs stream-demo        # 查看日志
pm2 monit                   # 监控面板
pm2 show stream-demo        # 详细信息

# Nginx 相关
sudo nginx -t               # 测试配置
sudo systemctl status nginx # 查看状态
sudo systemctl restart nginx # 重启
sudo systemctl reload nginx # 重载配置

# 系统相关
df -h                       # 磁盘使用
free -h                     # 内存使用
top                         # 进程监控
netstat -tuln              # 端口监听
```

### 日志位置

```
应用日志: /var/www/stream_demo/logs/
PM2 日志: ~/.pm2/logs/
Nginx 访问日志: /var/log/nginx/stream-demo-access.log
Nginx 错误日志: /var/log/nginx/stream-demo-error.log
系统日志: /var/log/syslog (Ubuntu) 或 /var/log/messages (CentOS)
```

---

## 🎯 最佳实践建议

1. **使用独立子域名**（方案 A）而不是子路径，便于管理和扩展
2. **配置 HTTPS**，提升安全性和 SEO
3. **定期备份**，设置自动备份脚本
4. **监控资源使用**，及时发现问题
5. **保留旧版本备份**，便于快速回滚
6. **使用 Git 管理代码**，便于版本控制
7. **配置日志轮转**，防止磁盘空间耗尽
8. **设置告警通知**，可使用 PM2 Plus 或其他监控服务

---

## 📚 相关文档

- [Next.js 部署文档](https://nextjs.org/docs/deployment)
- [PM2 官方文档](https://pm2.keymetrics.io/docs/usage/quick-start/)
- [Nginx 官方文档](https://nginx.org/en/docs/)
- [Let's Encrypt 文档](https://letsencrypt.org/docs/)

---

## ✅ 部署完成

如果你已经完成所有步骤并通过检查清单验证，恭喜你成功部署了 Stream Demo 项目！

现在你可以：
- 通过 `https://stream.example.com` 访问应用
- 使用 `pm2 monit` 监控应用状态
- 查看 `pm2 logs stream-demo` 了解运行情况

如有问题，请参考"常见问题排查"章节或查看日志文件。
