# 第 14 章：Kubernetes

## 🎯 学习目标

- 理解 Kubernetes 核心概念
- 掌握 Pod、Service、Deployment
- 理解配置管理和存储
- 掌握 Helm Chart
- 理解 Kubernetes 网络

---

## 1. Kubernetes 简介

### 1.1 什么是 Kubernetes

Kubernetes（简称 K8s）是一个开源的容器编排平台，用于自动化部署、扩展和管理容器化应用。

### 1.2 核心概念

- **Pod**：最小部署单元，包含一个或多个容器
- **Service**：为 Pod 提供稳定的网络访问
- **Deployment**：声明式管理 Pod 副本
- **ReplicaSet**：确保指定数量的 Pod 运行
- **ConfigMap**：管理配置数据
- **Secret**：管理敏感数据
- **Volume**：管理存储

### 1.3 安装

```bash
# 安装 minikube（本地开发）
curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
sudo install minikube-linux-amd64 /usr/local/bin/minikube

# 启动 minikube
minikube start

# 安装 kubectl
curl -LO https://storage.googleapis.com/kubernetes-release/release/$(curl -s https://storage.googleapis.com/kubernetes-release/release/stable.txt)/bin/linux/amd64/kubectl
chmod +x kubectl
sudo mv kubectl /usr/local/bin/

# 验证安装
kubectl cluster-info
```

---

## 2. Pod

### 2.1 创建 Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: my-app
  labels:
    app: my-app
spec:
  containers:
    - name: my-app
      image: my-app:latest
      ports:
        - containerPort: 3000
      env:
        - name: NODE_ENV
          value: production
      resources:
        requests:
          cpu: '100m'
          memory: '128Mi'
        limits:
          cpu: '200m'
          memory: '256Mi'
```

### 2.2 常用命令

```bash
# 创建 Pod
kubectl apply -f pod.yaml

# 查看 Pod
kubectl get pods

# 查看 Pod 详情
kubectl describe pod my-app

# 查看 Pod 日志
kubectl logs my-app

# 进入 Pod
kubectl exec -it my-app -- sh

# 删除 Pod
kubectl delete pod my-app
```

---

## 3. Deployment

### 3.1 创建 Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
  labels:
    app: my-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: my-app
  template:
    metadata:
      labels:
        app: my-app
    spec:
      containers:
        - name: my-app
          image: my-app:latest
          ports:
            - containerPort: 3000
          env:
            - name: NODE_ENV
              value: production
          resources:
            requests:
              cpu: '100m'
              memory: '128Mi'
            limits:
              cpu: '200m'
              memory: '256Mi'
```

### 3.2 常用命令

```bash
# 创建 Deployment
kubectl apply -f deployment.yaml

# 查看 Deployment
kubectl get deployments

# 查看 ReplicaSet
kubectl get replicasets

# 缩放 Deployment
kubectl scale deployment my-app --replicas=5

# 更新镜像
kubectl set image deployment/my-app my-app=my-app:v2

# 查看更新状态
kubectl rollout status deployment/my-app

# 回滚更新
kubectl rollout undo deployment/my-app

# 查看历史
kubectl rollout history deployment/my-app
```

---

## 4. Service

### 4.1 创建 Service

```yaml
# ClusterIP（默认）
apiVersion: v1
kind: Service
metadata:
  name: my-app-service
spec:
  selector:
    app: my-app
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000

# NodePort
apiVersion: v1
kind: Service
metadata:
  name: my-app-service
spec:
  type: NodePort
  selector:
    app: my-app
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000
      nodePort: 30007

# LoadBalancer
apiVersion: v1
kind: Service
metadata:
  name: my-app-service
spec:
  type: LoadBalancer
  selector:
    app: my-app
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000
```

### 4.2 常用命令

```bash
# 创建 Service
kubectl apply -f service.yaml

# 查看 Service
kubectl get services

# 查看 Service 详情
kubectl describe service my-app-service

# 获取 Service IP
kubectl get service my-app-service -o jsonpath='{.spec.clusterIP}'
```

---

## 5. 配置管理

### 5.1 ConfigMap

```yaml
# 创建 ConfigMap
apiVersion: v1
kind: ConfigMap
metadata:
  name: my-app-config
data:
  NODE_ENV: production
  PORT: '3000'
  DATABASE_HOST: db
```

```yaml
# 在 Pod 中使用 ConfigMap
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
    - name: my-app
      image: my-app:latest
      env:
        - name: NODE_ENV
          valueFrom:
            configMapKeyRef:
              name: my-app-config
              key: NODE_ENV
        - name: PORT
          valueFrom:
            configMapKeyRef:
              name: my-app-config
              key: PORT
```

### 5.2 Secret

```yaml
# 创建 Secret（使用文件）
kubectl create secret generic my-app-secret \
  --from-file=username=./username.txt \
  --from-file=password=./password.txt

# 创建 Secret（使用字面量）
kubectl create secret generic my-app-secret \
  --from-literal=username=admin \
  --from-literal=password=secret

# 在 Pod 中使用 Secret
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
    - name: my-app
      image: my-app:latest
      env:
        - name: DATABASE_USERNAME
          valueFrom:
            secretKeyRef:
              name: my-app-secret
              key: username
        - name: DATABASE_PASSWORD
          valueFrom:
            secretKeyRef:
              name: my-app-secret
              key: password
```

---

## 6. 存储

### 6.1 Volume

```yaml
# 使用 EmptyDir
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
    - name: my-app
      image: my-app:latest
      volumeMounts:
        - name: data
          mountPath: /app/data
  volumes:
    - name: data
      emptyDir: {}

# 使用 HostPath
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
    - name: my-app
      image: my-app:latest
      volumeMounts:
        - name: data
          mountPath: /app/data
  volumes:
    - name: data
      hostPath:
        path: /data/my-app
```

### 6.2 PersistentVolume 和 PersistentVolumeClaim

```yaml
# 创建 PersistentVolume
apiVersion: v1
kind: PersistentVolume
metadata:
  name: my-pv
spec:
  capacity:
    storage: 10Gi
  accessModes:
    - ReadWriteOnce
  hostPath:
    path: /data/my-pv

# 创建 PersistentVolumeClaim
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: my-pvc
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 5Gi

# 在 Pod 中使用 PVC
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
    - name: my-app
      image: my-app:latest
      volumeMounts:
        - name: data
          mountPath: /app/data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: my-pvc
```

---

## 7. Helm

### 7.1 安装 Helm

```bash
# 安装 Helm
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash

# 验证安装
helm version
```

### 7.2 创建 Helm Chart

```bash
# 创建 Chart
helm create my-app-chart

# Chart 结构
my-app-chart/
├── Chart.yaml          # Chart 元数据
├── values.yaml         # 默认配置值
├── templates/          # 模板文件
│   ├── deployment.yaml
│   ├── service.yaml
│   └── tests/
└── charts/             # 依赖的子 Chart
```

### 7.3 模板文件

```yaml
# templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}
    spec:
      containers:
        - name: {{ .Release.Name }}
          image: {{ .Values.image.repository }}:{{ .Values.image.tag }}
          ports:
            - containerPort: {{ .Values.service.port }}
          resources:
            requests:
              cpu: {{ .Values.resources.requests.cpu }}
              memory: {{ .Values.resources.requests.memory }}
```

### 7.4 部署 Helm Chart

```bash
# 安装 Chart
helm install my-app my-app-chart

# 查看已安装的 Chart
helm list

# 更新 Chart
helm upgrade my-app my-app-chart

# 回滚
helm rollback my-app

# 删除 Chart
helm uninstall my-app
```

---

## 8. 网络

### 8.1 Pod 网络

```bash
# 查看 Pod IP
kubectl get pods -o wide

# 测试 Pod 间通信
kubectl exec my-app -- ping other-app

# 查看网络配置
kubectl get nodes -o yaml | grep -A 50 'podCIDR'
```

### 8.2 Ingress

```yaml
# 创建 Ingress
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: my-app-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  rules:
    - host: my-app.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: my-app-service
                port:
                  number: 80
```

---

## 9. 最佳实践

### 9.1 Pod 设计原则

| 原则                 | 说明                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------- |
| **单容器 vs 多容器** | 一个 Pod 通常包含一个主容器；多容器 Pod 适用于需要紧密协作的场景（如 sidecar 日志收集） |
| **资源限制**         | 必须设置 requests 和 limits，避免资源争抢和 "邻居干扰"                                  |
| **健康检查**         | 配置 livenessProbe（存活探针）和 readinessProbe（就绪探针）                             |

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
    - name: my-app
      image: my-app:latest
      ports:
        - containerPort: 3000
      resources:
        requests:
          cpu: '100m'
          memory: '128Mi'
        limits:
          cpu: '500m'
          memory: '512Mi'
      # 存活探针：失败则重启容器
      livenessProbe:
        httpGet:
          path: /health
          port: 3000
        initialDelaySeconds: 10
        periodSeconds: 10
        failureThreshold: 3
      # 就绪探针：失败则从 Service 移除
      readinessProbe:
        httpGet:
          path: /ready
          port: 3000
        initialDelaySeconds: 5
        periodSeconds: 5
        failureThreshold: 3
```

> 💡 **提示**：`requests` 用于调度决策（决定 Pod 放到哪个节点），`limits` 用于限制资源使用上限。合理设置可避免 "邻居干扰" 问题。

### 9.2 Deployment 策略

| 策略           | 说明                               | 适用场景                   |
| -------------- | ---------------------------------- | -------------------------- |
| **滚动更新**   | 逐个替换旧 Pod 为新 Pod，默认策略  | 无停机更新，大多数生产场景 |
| **蓝绿部署**   | 新版本（绿）就绪后切换全部流量     | 需要快速回滚、绝对零停机   |
| **金丝雀发布** | 先发布少量实例，观察后逐步扩大范围 | 风险较高的新版本、A/B 测试 |

```yaml
# 滚动更新配置
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0    # 更新期间至少保持 0 个不可用
      maxSurge: 1          # 最多额外创建 1 个 Pod
  selector:
    matchLabels:
      app: my-app
  template:
    metadata:
      labels:
        app: my-app
    spec:
      containers:
        - name: my-app
          image: my-app:v2
          ports:
            - containerPort: 3000

# 蓝绿部署示例（通过 label 切换）
# 蓝版本
kubectl create deployment my-app-blue --image=my-app:v1
kubectl expose deployment my-app-blue --port=80 --target-port=3000

# 绿版本
kubectl create deployment my-app-green --image=my-app:v2
kubectl expose deployment my-app-green --port=80 --target-port=3000

# 切换流量
kubectl patch service my-app-service -p '{"spec":{"selector":{"version":"green"}}}'

# 金丝雀发布（使用 Istio 或 Nginx Ingress 实现流量分割）
```

### 9.3 配置管理

| 类型          | 用途                          | 特点                              |
| ------------- | ----------------------------- | --------------------------------- |
| **ConfigMap** | 非敏感配置数据                | 明文存储，可随代码版本管理        |
| **Secret**    | 敏感数据（密码、Token、证书） | Base64 编码，建议配合外部密钥管理 |

```yaml
# ConfigMap 示例
apiVersion: v1
kind: ConfigMap
metadata:
  name: my-app-config
data:
  NODE_ENV: production
  PORT: '3000'
  # 可挂载为配置文件
  nginx.conf: |
    server {
      listen 3000;
      location / {
        proxy_pass http://backend;
      }
    }

# Secret 示例
apiVersion: v1
kind: Secret
metadata:
  name: my-app-secret
type: Opaque
data:
  # Base64 编码：echo -n "admin" | base64
  username: YWRtaW4=
  password: c2VjcmV0

# 在 Pod 中使用
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
    - name: my-app
      image: my-app:latest
      env:
        - name: NODE_ENV
          valueFrom:
            configMapKeyRef:
              name: my-app-config
              key: NODE_ENV
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: my-app-secret
              key: password
      # 挂载配置文件
      volumeMounts:
        - name: config
          mountPath: /etc/config
  volumes:
    - name: config
      configMap:
        name: my-app-config
```

> ⚠️ **注意**：Secret 仅做 Base64 编码，并非真正加密。生产环境应使用外部密钥管理服务（如 HashiCorp Vault、AWS Secrets Manager）。

### 9.4 存储选择

| 存储类型        | 特点                            | 适用场景                           |
| --------------- | ------------------------------- | ---------------------------------- |
| **EmptyDir**    | 临时存储，Pod 删除即丢失        | 临时数据、缓存、容器间共享文件     |
| **HostPath**    | 宿主机路径挂载                  | 单节点本地存储（不推荐生产环境）   |
| **PVC**         | 持久化存储，与 Pod 生命周期无关 | 数据库、文件存储等需要持久化的场景 |
| **StatefulSet** | 稳定网络标识和有序部署扩展      | 有状态应用（MySQL、MongoDB 集群）  |

```yaml
# 使用 PVC 的无状态应用
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
    - name: my-app
      image: my-app:latest
      volumeMounts:
        - name: data
          mountPath: /app/data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: my-pvc

# StatefulSet 示例（适合有状态应用）
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: mysql
spec:
  serviceName: mysql
  replicas: 3
  selector:
    matchLabels:
      app: mysql
  template:
    metadata:
      labels:
        app: mysql
    spec:
      containers:
        - name: mysql
          image: mysql:8.0
          ports:
            - containerPort: 3306
          env:
            - name: MYSQL_ROOT_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: mysql-secret
                  key: password
          volumeMounts:
            - name: mysql-data
              mountPath: /var/lib/mysql
  volumeClaimTemplates:
    - metadata:
        name: mysql-data
      spec:
        accessModes: ['ReadWriteOnce']
        resources:
          requests:
            storage: 10Gi
```

### 9.5 网络与安全

```yaml
# NetworkPolicy：限制 Pod 间通信
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-frontend-to-backend
spec:
  podSelector:
    matchLabels:
      app: backend
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: frontend
      ports:
        - protocol: TCP
          port: 3000

# Ingress 配置
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: my-app-ingress
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: 'true'
    nginx.ingress.kubernetes.io/proxy-body-size: '10m'
spec:
  tls:
    - hosts:
        - my-app.example.com
      secretName: my-app-tls
  rules:
    - host: my-app.example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api-service
                port:
                  number: 3000
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-service
                port:
                  number: 80

# RBAC 最小权限
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-reader
rules:
  - apiGroups: ['']
    resources: ['pods']
    verbs: ['get', 'list', 'watch']
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: read-pods
subjects:
  - kind: ServiceAccount
    name: my-app-sa
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io
```

> 🔒 **最佳实践**：遵循最小权限原则，每个服务账号仅授予其所需的最少权限。使用命名空间隔离不同环境（开发、测试、生产）。

---

## 10. 常见错误

### 10.1 Pod 处于 Pending 状态

```bash
# 查看 Pod 详情
kubectl describe pod my-app

# 常见原因：资源不足
# 解决方案：增加节点资源或调整资源请求
```

### 10.2 Pod 处于 CrashLoopBackOff 状态

```bash
# 查看 Pod 日志
kubectl logs my-app --previous

# 常见原因：应用启动失败
# 解决方案：检查应用配置和依赖
```

### 10.3 Service 无法访问

```bash
# 查看 Service 详情
kubectl describe service my-app-service

# 检查 Pod 是否就绪
kubectl get pods -o wide

# 检查网络策略
kubectl get networkpolicies
```

---

## 11. 面试题

### Q1: Kubernetes 的核心组件有哪些？

**A**:

- **控制平面**：API Server、etcd、Scheduler、Controller Manager
- **节点组件**：Kubelet、Kube-proxy、Container Runtime

### Q2: Pod 和容器有什么区别？

**A**: Pod 是最小部署单元，可以包含多个容器，共享网络和存储。

### Q3: Deployment 和 StatefulSet 有什么区别？

**A**: Deployment 用于无状态应用，StatefulSet 用于有状态应用，提供稳定的网络标识和持久化存储。

### Q4: 什么是 Helm？

**A**: Helm 是 Kubernetes 的包管理器，用于打包、发布和管理应用。

---

## 📚 推荐资源

- [Kubernetes 官方文档](https://kubernetes.io/docs/)
- [Kubernetes 入门](https://kubernetes.io/docs/tutorials/kubernetes-basics/)
- [Helm 官方文档](https://helm.sh/docs/)

---

## 🔗 下一章

[15-可观测性.md](./15-可观测性.md)
