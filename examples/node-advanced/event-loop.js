// Node.js 事件循环示例

console.log('1. 同步代码开始');

// 2. setTimeout - 宏任务
setTimeout(() => {
  console.log('2. setTimeout (宏任务)');
}, 0);

// 3. setImmediate - 宏任务
setImmediate(() => {
  console.log('3. setImmediate (宏任务)');
});

// 4. Promise.resolve - 微任务
Promise.resolve().then(() => {
  console.log('4. Promise.resolve (微任务)');
});

// 5. process.nextTick - 微任务
process.nextTick(() => {
  console.log('5. process.nextTick (微任务)');
});

// 6. 另一个 setTimeout
setTimeout(() => {
  console.log('6. 第二个 setTimeout');
  
  // 在 setTimeout 内部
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

// 输出顺序:
// 1. 同步代码开始
// 10. 同步代码结束
// 5. process.nextTick (微任务)
// 4. Promise.resolve (微任务)
// 2. setTimeout (宏任务)
// 6. 第二个 setTimeout
// 8. setTimeout 内的 nextTick (微任务)
// 7. setTimeout 内的 Promise (微任务)
// 3. setImmediate (宏任务)
// 9. setTimeout 内的 setImmediate

// 事件循环阶段:
// 1. timers - setTimeout/setInterval
// 2. pending callbacks - I/O 回调
// 3. idle, prepare - 内部使用
// 4. poll - 轮询新的 I/O 事件
// 5. check - setImmediate
// 6. close callbacks - 关闭回调

// 微任务队列 (在每个阶段结束后执行):
// - process.nextTick
// - Promise.then/catch/finally
// - queueMicrotask