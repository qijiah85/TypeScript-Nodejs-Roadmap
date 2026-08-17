// Node.js 异步编程示例

// 1. 回调函数
function fetchData(callback) {
  setTimeout(() => {
    callback(null, { data: 'Hello, Callback!' });
  }, 1000);
}

fetchData((err, result) => {
  if (err) {
    console.error('错误:', err);
    return;
  }
  console.log('回调结果:', result);
});

// 2. Promise
function fetchDataPromise() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const success = true;
      if (success) {
        resolve({ data: 'Hello, Promise!' });
      } else {
        reject(new Error('失败'));
      }
    }, 1000);
  });
}

fetchDataPromise()
  .then((result) => {
    console.log('Promise 结果:', result);
    return fetchDataPromise();
  })
  .then((result) => {
    console.log('链式调用:', result);
  })
  .catch((err) => {
    console.error('Promise 错误:', err);
  });

// 3. async/await
async function fetchDataAsync() {
  try {
    const result = await fetchDataPromise();
    console.log('async/await 结果:', result);

    const anotherResult = await fetchDataPromise();
    console.log('第二个结果:', anotherResult);

    return { combined: [result, anotherResult] };
  } catch (err) {
    console.error('async/await 错误:', err);
    throw err;
  }
}

fetchDataAsync()
  .then((result) => console.log('最终结果:', result))
  .catch((err) => console.error('最终错误:', err));

// 4. Promise.all
const promises = [fetchDataPromise(), fetchDataPromise(), fetchDataPromise()];

Promise.all(promises)
  .then((results) => {
    console.log('Promise.all 结果:', results);
  })
  .catch((err) => {
    console.error('Promise.all 错误:', err);
  });

// 5. Promise.allSettled
Promise.allSettled(promises).then((results) => {
  console.log('Promise.allSettled 结果:', results);
});

// 6. Promise.race
const racePromises = [
  new Promise((resolve) => setTimeout(() => resolve('第一个'), 300)),
  new Promise((resolve) => setTimeout(() => resolve('第二个'), 200)),
  new Promise((resolve) => setTimeout(() => resolve('第三个'), 100)),
];

Promise.race(racePromises).then((result) => {
  console.log('Promise.race 结果:', result);
});

// 7. 异步错误处理
async function asyncErrorHandling() {
  try {
    const result = await new Promise((_, reject) => {
      setTimeout(() => reject(new Error('异步错误')), 500);
    });
    console.log('不会执行:', result);
  } catch (err) {
    console.error('捕获错误:', err.message);
  }
}

asyncErrorHandling();

// 8. 并发控制
async function concurrentRequests(urls) {
  const results = [];
  for (const url of urls) {
    const result = await fetchDataPromise();
    results.push(result);
  }
  return results;
}

concurrentRequests(['url1', 'url2', 'url3']).then((results) =>
  console.log('并发请求结果:', results),
);

// 9. 异步迭代器
async function* asyncGenerator() {
  yield await fetchDataPromise();
  yield await fetchDataPromise();
  yield await fetchDataPromise();
}

async function iterateAsync() {
  for await (const item of asyncGenerator()) {
    console.log('异步迭代:', item);
  }
}

iterateAsync();

// 10. Promise 缓存
const cache = new Map();

function cachedFetch(key) {
  if (cache.has(key)) {
    return cache.get(key);
  }
  const promise = fetchDataPromise();
  cache.set(key, promise);
  return promise;
}

cachedFetch('data1').then((r) => console.log('缓存1:', r));
cachedFetch('data1').then((r) => console.log('缓存2:', r)); // 使用缓存
