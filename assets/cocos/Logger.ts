// 日志记录器  模块单例 (Module Singleton)
class Logger {
    private logs: string[] = [];

    log(message: string) {
        this.logs.push(message);
        console.log(message);
    }
}

// 直接导出一个实例
export const logger = new Logger();