// 基础单例类 懒汉模式     泛型类的T不能用于静态
export class BaseSingleton {
    /** 单例实例 */
    private static _instance: BaseSingleton;
    
    /** 获取单例实例 */
    public static get instance(): BaseSingleton {
        if (!this._instance) {
            this._instance = new BaseSingleton();
        }
        return this._instance;
    }

    constructor() {     
    }
}


