// Node.js 事件循环示例（TypeScript）
// 运行：npx tsx examples/node-advanced/event-loop.ts

console.log('1. 同步代码开始');

// setTimeout - timers 阶段（宏任务）
setTimeout(() => {
  console.log('2. setTimeout (宏任务)');
}, 0);

// setImmediate - check 阶段（宏任务）
setImmediate(() => {
  console.log('3. setImmediate (宏任务)');
});

// Promise.then - 微任务
Promise.resolve().then(() => {
  console.log('4. Promise.resolve (微任务)');
});

// process.nextTick - 优先级高于 Promise 的微任务
process.nextTick(() => {
  console.log('5. process.nextTick (微任务)');
});

setTimeout(() => {
  console.log('6. 第二个 setTimeout');

  Promise.resolve().then(() => {
    console.log('7. setTimeout 内的 Promise (微任务)');
  });

  process.nextTick(() => {
    console.log('8. setTimeout 内的 nextTick (微任务)');
  });

  setImmediate(() => {
    console.log('9. setTimeout 内的 setImmediate');
  });
}, 0);

console.log('10. 同步代码结束');

// 典型输出顺序：1 -> 10 -> 5 -> 4 -> 2 -> 6 -> 8 -> 7 -> 3 -> 9
//
// 事件循环阶段：
//   timers -> pending callbacks -> idle/prepare -> poll -> check -> close callbacks
// 微任务队列（每个阶段结束后清空）：
//   process.nextTick > Promise.then/catch/finally > queueMicrotask
