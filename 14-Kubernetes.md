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

## 9. 常见错误

### 9.1 Pod 处于 Pending 状态

```bash
# 查看 Pod 详情
kubectl describe pod my-app

# 常见原因：资源不足
# 解决方案：增加节点资源或调整资源请求
```

### 9.2 Pod 处于 CrashLoopBackOff 状态

```bash
# 查看 Pod 日志
kubectl logs my-app --previous

# 常见原因：应用启动失败
# 解决方案：检查应用配置和依赖
```

### 9.3 Service 无法访问

```bash
# 查看 Service 详情
kubectl describe service my-app-service

# 检查 Pod 是否就绪
kubectl get pods -o wide

# 检查网络策略
kubectl get networkpolicies
```

---

## 10. 面试题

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