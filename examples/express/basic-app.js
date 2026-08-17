// Express 基础应用示例

const express = require('express');
const app = express();
const port = 3000;

// 中间件: 解析 JSON 数据
app.use(express.json());

// 中间件: 解析 URL 编码数据
app.use(express.urlencoded({ extended: true }));

// 中间件: 日志记录
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// 路由: 首页
app.get('/', (req, res) => {
  res.send('Hello, Express!');
});

// 路由: 用户列表
const users = [
  { id: 1, name: '张三', age: 25 },
  { id: 2, name: '李四', age: 30 },
  { id: 3, name: '王五', age: 35 },
];

app.get('/api/users', (req, res) => {
  res.json(users);
});

// 路由: 获取单个用户
app.get('/api/users/:id', (req, res) => {
  const user = users.find((u) => u.id === parseInt(req.params.id));
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ error: '用户不存在' });
  }
});

// 路由: 创建用户
app.post('/api/users', (req, res) => {
  const newUser = {
    id: Date.now(),
    name: req.body.name,
    age: req.body.age,
  };
  users.push(newUser);
  res.status(201).json(newUser);
});

// 路由: 更新用户
app.put('/api/users/:id', (req, res) => {
  const index = users.findIndex((u) => u.id === parseInt(req.params.id));
  if (index !== -1) {
    users[index] = { ...users[index], ...req.body };
    res.json(users[index]);
  } else {
    res.status(404).json({ error: '用户不存在' });
  }
});

// 路由: 删除用户
app.delete('/api/users/:id', (req, res) => {
  const index = users.findIndex((u) => u.id === parseInt(req.params.id));
  if (index !== -1) {
    const deletedUser = users.splice(index, 1)[0];
    res.json(deletedUser);
  } else {
    res.status(404).json({ error: '用户不存在' });
  }
});

// 路由: 查询参数
app.get('/api/search', (req, res) => {
  const { q, limit = 10 } = req.query;
  res.json({ query: q, limit: parseInt(limit) });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '服务器内部错误' });
});

// 404 处理
app.use((req, res) => {
  res.status(404).json({ error: '页面不存在' });
});

// 启动服务器
app.listen(port, () => {
  console.log(`Express 服务器运行在 http://localhost:${port}`);
});

// 测试命令:
// curl http://localhost:3000/
// curl http://localhost:3000/api/users
// curl http://localhost:3000/api/users/1
// curl -X POST -H "Content-Type: application/json" -d '{"name":"赵六","age":40}' http://localhost:3000/api/users
// curl -X PUT -H "Content-Type: application/json" -d '{"name":"赵六更新","age":41}' http://localhost:3000/api/users/1
// curl -X DELETE http://localhost:3000/api/users/1
// curl "http://localhost:3000/api/search?q=test&limit=5"
