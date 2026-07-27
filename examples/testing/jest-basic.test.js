// Jest 基础测试示例

// 测试函数
function add(a, b) {
  return a + b;
}

function multiply(a, b) {
  return a * b;
}

function divide(a, b) {
  if (b === 0) {
    throw new Error('除数不能为0');
  }
  return a / b;
}

function getUser(id) {
  const users = {
    1: { id: 1, name: '张三', age: 25 },
    2: { id: 2, name: '李四', age: 30 }
  };
  return users[id] || null;
}

// 1. 基本测试
test('加法测试', () => {
  expect(add(2, 3)).toBe(5);
  expect(add(-1, 1)).toBe(0);
  expect(add(0, 0)).toBe(0);
});

test('乘法测试', () => {
  expect(multiply(2, 3)).toBe(6);
  expect(multiply(0, 5)).toBe(0);
  expect(multiply(-2, 3)).toBe(-6);
});

// 2. 测试异常
test('除法测试 - 正常情况', () => {
  expect(divide(10, 2)).toBe(5);
});

test('除法测试 - 除数为0', () => {
  expect(() => divide(10, 0)).toThrow('除数不能为0');
});

// 3. 测试对象
test('获取用户测试', () => {
  const user = getUser(1);
  expect(user).toEqual({ id: 1, name: '张三', age: 25 });
  expect(user).toHaveProperty('name', '张三');
});

test('获取不存在的用户', () => {
  expect(getUser(999)).toBeNull();
});

// 4. 异步测试 - Promise
function fetchUser(id) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ id, name: '张三', age: 25 });
    }, 100);
  });
}

test('异步获取用户 - Promise', () => {
  return fetchUser(1).then(user => {
    expect(user).toEqual({ id: 1, name: '张三', age: 25 });
  });
});

// 5. 异步测试 - async/await
test('异步获取用户 - async/await', async () => {
  const user = await fetchUser(1);
  expect(user).toEqual({ id: 1, name: '张三', age: 25 });
});

// 6. Mock 函数
test('Mock 函数测试', () => {
  const mockFn = jest.fn();
  
  mockFn('hello');
  mockFn('world');
  
  expect(mockFn).toHaveBeenCalledTimes(2);
  expect(mockFn).toHaveBeenCalledWith('hello');
  expect(mockFn).toHaveBeenLastCalledWith('world');
});

test('Mock 函数返回值', () => {
  const mockFn = jest.fn()
    .mockReturnValue('first')
    .mockReturnValueOnce('second')
    .mockReturnValueOnce('third');
  
  expect(mockFn()).toBe('second');
  expect(mockFn()).toBe('third');
  expect(mockFn()).toBe('first');
});

// 7. 测试异步 Mock
test('异步 Mock 函数', async () => {
  const mockAsyncFn = jest.fn().mockResolvedValue({ id: 1, name: '张三' });
  
  const result = await mockAsyncFn();
  expect(result).toEqual({ id: 1, name: '张三' });
  expect(mockAsyncFn).toHaveBeenCalled();
});

// 8. 测试数组
test('数组测试', () => {
  const arr = [1, 2, 3, 4, 5];
  
  expect(arr).toHaveLength(5);
  expect(arr).toContain(3);
  expect(arr).toEqual(expect.arrayContaining([1, 2]));
});

// 9. 测试字符串
test('字符串测试', () => {
  const str = 'Hello, World!';
  
  expect(str).toMatch(/World/);
  expect(str).toBe('Hello, World!');
  expect(str).toHaveLength(13);
});

// 10. 测试数字
test('数字测试', () => {
  const num = 42;
  
  expect(num).toBeGreaterThan(40);
  expect(num).toBeLessThan(45);
  expect(num).toBeCloseTo(42.001, 2);
});

// 11. 测试布尔值
test('布尔值测试', () => {
  expect(true).toBeTruthy();
  expect(false).toBeFalsy();
  expect(0).toBeFalsy();
  expect('').toBeFalsy();
  expect(null).toBeFalsy();
  expect(undefined).toBeFalsy();
  expect(1).toBeTruthy();
  expect('hello').toBeTruthy();
});

// 12. beforeEach 和 afterEach
describe('测试套件', () => {
  let arr;
  
  beforeEach(() => {
    arr = [1, 2, 3];
  });
  
  afterEach(() => {
    arr = null;
  });
  
  test('数组初始长度', () => {
    expect(arr).toHaveLength(3);
  });
  
  test('添加元素', () => {
    arr.push(4);
    expect(arr).toHaveLength(4);
  });
});

// 13. beforeAll 和 afterAll
describe('数据库测试', () => {
  beforeAll(() => {
    console.log('连接数据库');
  });
  
  afterAll(() => {
    console.log('断开数据库连接');
  });
  
  test('测试1', () => {
    expect(true).toBe(true);
  });
  
  test('测试2', () => {
    expect(false).toBe(false);
  });
});