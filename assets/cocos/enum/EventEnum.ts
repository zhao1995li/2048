// 事件名称枚举
export enum EventName {
  // 分数更新
  SCORE_UPDATE = "score_update",
  CREATE_TILE = "create_tile",
  GAME_OVER = "game_over",
}

// 每个事件对应的数据结构
export interface EventMap {
 

 
  [EventName.CREATE_TILE]: {
    value: number;
  };
  [EventName.SCORE_UPDATE]: {
    score: number;
    best: number;
  };
  [EventName.GAME_OVER]: {
   
  };

  
}