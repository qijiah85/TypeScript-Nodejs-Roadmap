// Node.js 模块系统示例

// 1. CommonJS 模块导出
export const greet = (name: string): string => {
  return `Hello, ${name}!`;
};

export const add = (a: number, b: number): number => {
  return a + b;
};

const PI = 3.14159;
export default PI;

// 2. ES Module 导出
export interface User {
  name: string;
  age: number;
}

export function createUser(name: string, age: number): User {
  return { name, age };
}

// 3. 模块导入示例
// import PI, { greet, add, User, createUser } from './modules';

// 使用示例
const user = createUser('张三', 25);
console.log('用户:', user);
console.log('问候:', greet(user.name));
console.log('加法:', add(2, 3));
console.log('PI:', PI);
