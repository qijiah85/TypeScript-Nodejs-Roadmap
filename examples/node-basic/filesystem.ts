// Node.js 文件系统模块示例

import * as fs from 'fs';
import * as path from 'path';

const filePath = path.join(__dirname, 'example.txt');

// 1. 同步写入文件
try {
  fs.writeFileSync(filePath, 'Hello, Node.js!');
  console.log('文件写入成功（同步）');
} catch (err) {
  console.error('文件写入失败:', err);
}

// 2. 异步写入文件
fs.writeFile(filePath, 'Hello, Node.js Async!', (err) => {
  if (err) {
    console.error('异步写入失败:', err);
    return;
  }
  console.log('文件写入成功（异步）');
});

// 3. 同步读取文件
try {
  const content = fs.readFileSync(filePath, 'utf-8');
  console.log('文件内容（同步）:', content);
} catch (err) {
  console.error('文件读取失败:', err);
}

// 4. 异步读取文件
fs.readFile(filePath, 'utf-8', (err, content) => {
  if (err) {
    console.error('异步读取失败:', err);
    return;
  }
  console.log('文件内容（异步）:', content);
});

// 5. 使用 Promise API
async function fileOperations() {
  try {
    // 写入文件
    await fs.promises.writeFile(filePath, 'Hello, Node.js Promise!');
    console.log('文件写入成功（Promise）');

    // 读取文件
    const content = await fs.promises.readFile(filePath, 'utf-8');
    console.log('文件内容（Promise）:', content);

    // 获取文件信息
    const stats = await fs.promises.stat(filePath);
    console.log('文件大小:', stats.size, '字节');
    console.log('创建时间:', stats.birthtime);
  } catch (err) {
    console.error('Promise 操作失败:', err);
  }
}

fileOperations();

// 6. 创建目录
const dirPath = path.join(__dirname, 'newDir');
if (!fs.existsSync(dirPath)) {
  fs.mkdirSync(dirPath, { recursive: true });
  console.log('目录创建成功');
}

// 7. 列出目录内容
fs.readdir(__dirname, (err, files) => {
  if (err) {
    console.error('目录读取失败:', err);
    return;
  }
  console.log('目录内容:', files);
});

// 8. 删除文件
setTimeout(() => {
  fs.unlink(filePath, (err) => {
    if (err) {
      console.error('文件删除失败:', err);
      return;
    }
    console.log('文件删除成功');
  });
}, 2000);

// 9. 文件流读取
const readStream = fs.createReadStream(filePath, { encoding: 'utf-8' });
readStream.on('data', (chunk) => {
  console.log('读取数据块:', chunk);
});
readStream.on('end', () => {
  console.log('文件读取完毕');
});
readStream.on('error', (err) => {
  console.error('流读取错误:', err);
});

// 10. 文件流写入
const writeStream = fs.createWriteStream(
  path.join(__dirname, 'stream-example.txt'),
);
writeStream.write('第一行\n');
writeStream.write('第二行\n');
writeStream.write('第三行\n');
writeStream.end(() => {
  console.log('流写入完毕');
});
