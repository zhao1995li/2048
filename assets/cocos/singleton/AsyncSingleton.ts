// 异步单例
class AsyncSingleton {
    private static instance: AsyncSingleton | null = null;
    // 使用 Promise 作为“锁”，防止并发初始化
    private static initializingPromise: Promise<AsyncSingleton> | null = null;

    private constructor() {}

    public static async getInstance(): Promise<AsyncSingleton> {
        if (!AsyncSingleton.instance) {
            // 如果没有正在进行的初始化，则开始初始化
            if (!AsyncSingleton.initializingPromise) {
                AsyncSingleton.initializingPromise = new Promise((resolve) => {
                    // 模拟异步操作，如读取配置
                    setTimeout(() => {
                        AsyncSingleton.instance = new AsyncSingleton();
                        console.log('异步单例初始化完成');
                        resolve(AsyncSingleton.instance);
                    }, 1000);
                });
            }
            // 等待初始化完成（无论是自己触发的还是别人触发的）
            return AsyncSingleton.initializingPromise;
        }
        return AsyncSingleton.instance;
    }
}

// 使用
(async () => {
    const s1 = await AsyncSingleton.getInstance();
    const s2 = await AsyncSingleton.getInstance();
    console.log(s1 === s2); // true
})();