# 第 13 章：Docker

## 🎯 学习目标

- 理解 Docker 容器概念
- 掌握 Dockerfile 编写
- 掌握 Docker Compose 使用
- 理解 Docker 网络和存储
- 掌握 Docker 镜像优化

---

## 1. Docker 简介

### 1.1 什么是 Docker

Docker 是一个开源的容器化平台，允许将应用及其依赖打包成一个轻量级、可移植的容器。

### 1.2 核心概念

- **镜像（Image）**：只读模板，包含应用和依赖
- **容器（Container）**：镜像的运行实例
- **仓库（Repository）**：存储和分享镜像的地方
- **Dockerfile**：定义如何构建镜像的文件

### 1.3 安装

```bash
# Windows / macOS
# 下载 Docker Desktop：https://www.docker.com/products/docker-desktop

# Ubuntu
sudo apt update
sudo apt install docker.io

# 验证安装
docker --version
docker run hello-world
```

---

## 2. Dockerfile

### 2.1 基本结构

```dockerfile
# 使用基础镜像
FROM node:20-alpine

# 设置工作目录
WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm ci --only=production

# 复制源代码
COPY . .

# 暴露端口
EXPOSE 3000

# 启动命令
CMD ["node", "dist/index.js"]
```

### 2.2 常用指令

```dockerfile
# FROM：指定基础镜像
FROM node:20-alpine

# WORKDIR：设置工作目录
WORKDIR /app

# COPY：复制文件
COPY package*.json ./
COPY src/ ./src/

# ADD：复制文件（支持 URL 和自动解压）
ADD https://example.com/file.tar.gz ./
ADD file.tar.gz ./

# RUN：执行命令
RUN npm ci --only=production
RUN apt update && apt install -y curl

# ENV：设置环境变量
ENV NODE_ENV=production
ENV PORT=3000

# EXPOSE：声明暴露的端口
EXPOSE 3000

# CMD：容器启动命令（可被覆盖）
CMD ["node", "dist/index.js"]

# ENTRYPOINT：容器启动命令（不可被覆盖）
ENTRYPOINT ["node"]

# VOLUME：创建挂载点
VOLUME ["/data"]

# USER：指定运行用户
USER node
```

### 2.3 多阶段构建

```dockerfile
# 构建阶段
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# 生产阶段
FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

RUN npm ci --only=production

USER node

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

---

## 3. 构建和运行

### 3.1 构建镜像

```bash
# 构建镜像
docker build -t my-app:latest .

# 指定 Dockerfile 路径
docker build -t my-app:latest -f Dockerfile.prod .

# 构建时传递参数
docker build -t my-app:latest --build-arg NODE_ENV=production .

# 查看构建历史
docker history my-app:latest
```

### 3.2 运行容器

```bash
# 运行容器
docker run -d -p 3000:3000 my-app:latest

# 指定容器名称
docker run -d -p 3000:3000 --name my-container my-app:latest

# 设置环境变量
docker run -d -p 3000:3000 -e NODE_ENV=production -e PORT=3000 my-app:latest

# 挂载卷
docker run -d -p 3000:3000 -v $(pwd)/data:/app/data my-app:latest

# 查看容器日志
docker logs my-container

# 查看容器状态
docker ps

# 进入容器
docker exec -it my-container sh

# 停止容器
docker stop my-container

# 删除容器
docker rm my-container
```

---

## 4. Docker Compose

### 4.1 安装

```bash
# Docker Desktop 已包含 Docker Compose
docker-compose --version
```

### 4.2 基本配置

```yaml
version: '3.8'

services:
  # 应用服务
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - '3000:3000'
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgres://postgres:password@db:5432/mydb
    depends_on:
      - db
      - redis
    networks:
      - app-network

  # 数据库服务
  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=mydb
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - app-network

  # Redis 服务
  redis:
    image: redis:7-alpine
    volumes:
      - redis-data:/data
    networks:
      - app-network

volumes:
  postgres-data:
  redis-data:

networks:
  app-network:
    driver: bridge
```

### 4.3 常用命令

```bash
# 启动服务
docker-compose up -d

# 启动指定服务
docker-compose up -d app

# 查看日志
docker-compose logs

# 查看日志（实时）
docker-compose logs -f

# 停止服务
docker-compose down

# 停止并删除数据卷
docker-compose down -v

# 构建镜像
docker-compose build

# 重启服务
docker-compose restart

# 查看服务状态
docker-compose ps

# 进入容器
docker-compose exec app sh
```

---

## 5. Docker 网络

### 5.1 网络模式

```bash
# 创建网络
docker network create app-network

# 查看网络
docker network ls

# 连接容器到网络
docker network connect app-network my-container

# 断开容器连接
docker network disconnect app-network my-container

# 查看网络详情
docker network inspect app-network
```

### 5.2 网络类型

| 类型        | 说明                     |
| ----------- | ------------------------ |
| **bridge**  | 默认网络，容器间可以通信 |
| **host**    | 共享宿主机网络           |
| **none**    | 无网络                   |
| **overlay** | 跨主机网络（用于 Swarm） |

```bash
# 使用 host 网络
docker run -d --network=host my-app:latest

# 使用 none 网络
docker run -d --network=none my-app:latest
```

---

## 6. Docker 存储

### 6.1 卷（Volume）

```bash
# 创建卷
docker volume create my-volume

# 查看卷
docker volume ls

# 查看卷详情
docker volume inspect my-volume

# 删除卷
docker volume rm my-volume

# 使用卷
docker run -d -v my-volume:/app/data my-app:latest
```

### 6.2 绑定挂载

```bash
# 绑定挂载（开发环境常用）
docker run -d -v $(pwd):/app my-app:latest

# 只读挂载
docker run -d -v $(pwd):/app:ro my-app:latest

# 挂载单个文件
docker run -d -v $(pwd)/.env:/app/.env my-app:latest
```

### 6.3 tmpfs 挂载

```bash
# 使用 tmpfs（临时文件系统，容器停止后数据丢失）
docker run -d --tmpfs /tmp my-app:latest
```

---

## 7. Docker 镜像优化

### 7.1 使用多阶段构建

```dockerfile
# 构建阶段
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# 生产阶段（使用更小的基础镜像）
FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

RUN npm ci --only=production

USER node

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

### 7.2 减少层数

```dockerfile
# 错误：多个 RUN 指令
RUN apt update
RUN apt install -y curl
RUN apt clean

# 正确：合并为一个 RUN 指令
RUN apt update && apt install -y curl && apt clean
```

### 7.3 使用 .dockerignore

```dockerfile
# .dockerignore
node_modules
npm-debug.log
.git
.gitignore
.env
dist
```

### 7.4 使用基础镜像标签

```dockerfile
# 错误：使用 latest 标签
FROM node:latest

# 正确：使用具体版本
FROM node:20-alpine
```

---

## 8. 镜像仓库

### 8.1 Docker Hub

```bash
# 登录 Docker Hub
docker login

# 标记镜像
docker tag my-app:latest username/my-app:latest

# 推送镜像
docker push username/my-app:latest

# 拉取镜像
docker pull username/my-app:latest
```

### 8.2 私有仓库

```bash
# 运行私有仓库
docker run -d -p 5000:5000 --name registry registry:2

# 标记镜像
docker tag my-app:latest localhost:5000/my-app:latest

# 推送镜像
docker push localhost:5000/my-app:latest

# 拉取镜像
docker pull localhost:5000/my-app:latest
```

---

## 9. 最佳实践

### 9.1 Dockerfile 优化建议

| 优化项             | 说明                                                     |
| ------------------ | -------------------------------------------------------- |
| **多阶段构建**     | 使用多个 FROM 指令，最终阶段只包含运行所需文件           |
| **镜像层缓存**     | 变化少的指令（如 npm install）放在前面，利用缓存加速构建 |
| **.dockerignore**  | 排除 node_modules、.git、dist 等无关文件，减小构建上下文 |
| **最小化基础镜像** | 使用 alpine 或 slim 版本，显著减小镜像体积               |

```dockerfile
# 优化后的 Dockerfile 示例
FROM node:20-alpine AS builder
WORKDIR /app

# 先复制依赖文件，利用缓存
COPY package*.json ./
RUN npm ci

# 再复制源码
COPY . .
RUN npm run build

# 生产阶段（仅包含运行时文件）
FROM node:20-alpine
WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
RUN npm ci --only=production && npm cache clean --force

USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

> 💡 **提示**：使用 `npm ci` 而非 `npm install`，可确保构建的可重复性，避免版本不一致问题。

### 9.2 Node.js 容器化最佳实践

| 实践项               | 说明                                                  |
| -------------------- | ----------------------------------------------------- |
| **生产 vs 开发镜像** | 生产镜像使用多阶段构建，开发镜像可包含源码和调试工具  |
| **健康检查**         | 添加 HEALTHCHECK 指令，便于容器编排平台监控和自动重启 |
| **非 root 用户**     | 使用 `USER node` 以非 root 身份运行应用，增强安全性   |

```dockerfile
# 生产镜像
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
RUN npm ci --only=production

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]

# 开发镜像
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["nodemon", "src/index.js"]
```

### 9.3 Docker Compose 生产配置

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - '3000:3000'
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgres://postgres:password@db:5432/mydb
    depends_on:
      - db
      - redis
    networks:
      - app-network
    # 资源限制
    deploy:
      resources:
        limits:
          cpus: '0.50'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
      # 重启策略
      restart_policy:
        condition: on-failure
    # 健康检查
    healthcheck:
      test:
        [
          'CMD',
          'wget',
          '--no-verbose',
          '--tries=1',
          '--spider',
          'http://localhost:3000/health',
        ]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 5s
    # 日志配置
    logging:
      driver: json-file
      options:
        max-size: '10m'
        max-file: '3'
```

### 9.4 镜像安全建议

| 建议项           | 说明                                         |
| ---------------- | -------------------------------------------- |
| **扫描工具**     | 使用 Trivy、Clair 等工具扫描镜像中的已知漏洞 |
| **基础镜像选择** | 使用官方维护的基础镜像，优先选择 alpine 版本 |
| **最小暴露面**   | 仅暴露必要端口，删除不必要的系统工具包       |

```bash
# 使用 Trivy 扫描镜像
trivy image my-app:latest

# 使用 Docker Scout 扫描
docker scout cves my-app:latest

# 使用 Slim 工具精简镜像（去除调试工具和不必要文件）
docker slim my-app:latest
```

> ⚠️ **注意**：定期更新基础镜像以修复安全漏洞，建议每月至少更新一次。生产环境避免使用 `:latest` 标签。

### 9.5 常见 Docker 坑

| 问题                 | 原因                                               | 解决方案                                           |
| -------------------- | -------------------------------------------------- | -------------------------------------------------- |
| **挂载路径无效**     | Windows 路径格式不兼容                             | 使用正斜杠或 `//` 前缀，如 `//c/Users/...`         |
| **权限问题**         | 容器内 root 用户写入的文件，宿主机普通用户无法删除 | 使用 `USER node` 非 root 运行，或设置 UID/GID 映射 |
| **Windows 换行符**   | Windows 下文件使用 CRLF，导致 shell 脚本无法执行   | 在 `.gitattributes` 中设置 `*.sh text eol=lf`      |
| **挂载目录为空**     | 宿主目录为空时 Docker 不会自动创建                 | 先在宿主创建目录，或使用命名卷                     |
| **npm install 失败** | 容器网络问题或 npm 缓存                            | 使用 `npm ci`，配置 npm 镜像源                     |

```dockerfile
# 解决 Windows 换行符问题
FROM node:20-alpine
WORKDIR /app

# 在复制后统一换行符
COPY . .
RUN sed -i 's/\r$//' scripts/entrypoint.sh

# 挂载路径示例
# Linux/macOS:
#   -v $(pwd)/data:/app/data
# Windows PowerShell:
#   -v ${PWD}/data:/app/data
# Windows CMD:
#   -v %cd%/data:/app/data
```

---

## 10. 常见错误

### 10.1 端口冲突

```bash
# 错误：端口被占用
docker: Error response from daemon: driver failed programming external connectivity on endpoint my-container.

# 解决方案：更换端口
docker run -d -p 3001:3000 my-app:latest

# 或查看占用端口的进程
lsof -i :3000
```

### 10.2 权限问题

```bash
# 错误：权限不足
docker: Got permission denied while trying to connect to the Docker daemon socket.

# 解决方案：将用户加入 docker 组
sudo usermod -aG docker $USER
newgrp docker
```

### 10.3 依赖安装失败

```dockerfile
# 错误：npm install 失败
RUN npm install

# 解决方案：使用 npm ci 并仅安装生产依赖
RUN npm ci --only=production
```

---

## 11. 面试题

### Q1: Docker 和虚拟机有什么区别？

**A**:

- Docker 是容器化，共享宿主机内核，更轻量
- 虚拟机是虚拟化，有独立内核，更隔离

### Q2: Dockerfile 中 CMD 和 ENTRYPOINT 有什么区别？

**A**:

- CMD 可以被覆盖，ENTRYPOINT 不可被覆盖
- ENTRYPOINT 定义主命令，CMD 定义默认参数

### Q3: 什么是多阶段构建？

**A**: 多阶段构建允许在一个 Dockerfile 中使用多个 FROM 指令，每个阶段可以复制前一阶段的文件，最终只保留生产需要的文件，减小镜像体积。

### Q4: Docker 网络有哪些类型？

**A**: bridge、host、none、overlay。

---

## 📚 推荐资源

- [Docker 官方文档](https://docs.docker.com/)
- [Dockerfile 最佳实践](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
- [Docker Compose 文档](https://docs.docker.com/compose/)

---

## 🔗 下一章

[14-Kubernetes.md](./14-Kubernetes.md)
