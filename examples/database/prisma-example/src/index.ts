// Prisma 使用示例

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 1. 创建用户
  console.log('--- 创建用户 ---');
  const user = await prisma.user.create({
    data: {
      name: '张三',
      email: 'zhangsan@example.com',
    },
  });
  console.log('创建用户:', user);

  // 2. 查询用户
  console.log('\n--- 查询用户 ---');
  const users = await prisma.user.findMany({
    include: { posts: true },
  });
  console.log('所有用户:', users);

  // 3. 创建帖子
  console.log('\n--- 创建帖子 ---');
  const post = await prisma.post.create({
    data: {
      title: 'TypeScript 入门',
      content: 'TypeScript 是 JavaScript 的超集...',
      authorId: user.id,
    },
  });
  console.log('创建帖子:', post);

  // 4. 更新帖子
  console.log('\n--- 更新帖子 ---');
  const updatedPost = await prisma.post.update({
    where: { id: post.id },
    data: { published: true },
  });
  console.log('更新帖子:', updatedPost);

  // 5. 查询帖子（带关联）
  console.log('\n--- 查询帖子（带关联） ---');
  const posts = await prisma.post.findMany({
    where: { published: true },
    include: { author: true },
  });
  console.log('已发布的帖子:', posts);

  // 6. 条件查询
  console.log('\n--- 条件查询 ---');
  const filteredUsers = await prisma.user.findMany({
    where: {
      name: {
        contains: '张',
      },
    },
  });
  console.log('条件查询结果:', filteredUsers);

  // 7. 聚合查询
  console.log('\n--- 聚合查询 ---');
  const stats = await prisma.post.aggregate({
    where: { published: true },
    _count: { id: true },
    _avg: { id: true },
  });
  console.log('聚合统计:', stats);

  // 8. 分页查询
  console.log('\n--- 分页查询 ---');
  const paginatedPosts = await prisma.post.findMany({
    skip: 0,
    take: 10,
    orderBy: { createdAt: 'desc' },
  });
  console.log('分页结果:', paginatedPosts);

  // 9. 删除帖子
  console.log('\n--- 删除帖子 ---');
  const deletedPost = await prisma.post.delete({
    where: { id: post.id },
  });
  console.log('删除帖子:', deletedPost);

  // 10. 事务
  console.log('\n--- 事务 ---');
  const transactionResult = await prisma.$transaction([
    prisma.user.create({
      data: {
        name: '李四',
        email: 'lisi@example.com',
      },
    }),
    prisma.post.create({
      data: {
        title: 'Node.js 入门',
        content: 'Node.js 是一个 JavaScript 运行时...',
        authorId: user.id,
      },
    }),
  ]);
  console.log('事务结果:', transactionResult);
}

main()
  .catch((e) => {
    console.error('错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log('\n数据库连接已关闭');
  });
