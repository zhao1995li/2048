import { EventName, EventMap } from "./enum/EventEnum";
type EventCallback<T> = (data: T) => void;

export class EventManager  {
    /** 单例实例 */
    private static _instance: EventManager;
    
    /** 获取单例实例 */
    public static get instance(): EventManager {
        if (!this._instance) {
            this._instance = new EventManager();
        }
        return this._instance;
    }
    
  // 存储所有事件回调
  private eventMap: Partial<Record<EventName, EventCallback<any>[]>> = {};

  /**
   * 订阅事件
   * @param event 事件名
   * @param callback 回调函数
   */
  on<K extends EventName>(event: K, callback: EventCallback<EventMap[K]>): void {
    if (!this.eventMap[event]) {
      this.eventMap[event] = [];
    }
    this.eventMap[event]!.push(callback);
  }

  /**
   * 取消订阅
   * @param event 事件名
   * @param callback 回调函数
   */
  off<K extends EventName>(event: K, callback: EventCallback<EventMap[K]>): void {
    const cbs = this.eventMap[event];
    if (!cbs) return;
    this.eventMap[event] = cbs.filter(cb => cb !== callback);
  }

  /**
   * 触发事件
   * @param event 事件名
   * @param data 事件参数
   */
  emit<K extends EventName>(event: K, data: EventMap[K]): void {
    this.eventMap[event]?.forEach(cb => cb(data));
  }

  /**
   * 清空某个事件所有订阅
   */
  clearEvent(event: EventName): void {
    delete this.eventMap[event];
  }

  /**
   * 清空所有事件
   */
  clearAll(): void {
    this.eventMap = {};
  }
}


