// Node.js HTTP 服务器示例

import * as http from 'http';
import * as url from 'url';

const hostname = '127.0.0.1';
const port = 3000;

// 创建 HTTP 服务器
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url || '', true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // 设置响应头
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');

  // 路由处理
  if (pathname === '/' && method === 'GET') {
    res.statusCode = 200;
    res.end(JSON.stringify({ message: 'Hello, Node.js HTTP Server!' }));
  } else if (pathname === '/api/users' && method === 'GET') {
    // 模拟用户数据
    const users = [
      { id: 1, name: '张三', age: 25 },
      { id: 2, name: '李四', age: 30 },
      { id: 3, name: '王五', age: 35 },
    ];
    res.statusCode = 200;
    res.end(JSON.stringify(users));
  } else if (pathname === '/api/users' && method === 'POST') {
    // 读取请求体
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const user = JSON.parse(body);
        res.statusCode = 201;
        res.end(JSON.stringify({ ...user, id: Date.now() }));
      } catch (err) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
  } else if (pathname?.startsWith('/api/users/') && method === 'GET') {
    // 获取单个用户
    const userId = pathname.split('/')[3];
    res.statusCode = 200;
    res.end(JSON.stringify({ id: parseInt(userId), name: '张三', age: 25 }));
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

// 监听端口
server.listen(port, hostname, () => {
  console.log(`服务器运行在 http://${hostname}:${port}/`);
});

// 测试服务器
// 使用 curl 或浏览器访问:
// curl http://localhost:3000/
// curl http://localhost:3000/api/users
// curl -X POST -H "Content-Type: application/json" -d '{"name":"赵六","age":40}' http://localhost:3000/api/users
// curl http://localhost:3000/api/users/1
