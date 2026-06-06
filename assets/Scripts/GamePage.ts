import { _decorator, Component, director, EventTouch, instantiate, Label, Node, Prefab, UITransform, Vec2, Vec3, view } from 'cc';
import { EventMap, EventName} from '../cocos/enum/EventEnum';
import { EventManager } from '../cocos/EventManager';
import { GameManager } from './GameManager';
import { Tile } from './Tile';
import { StartPage } from './StartPage';
import AudioManager from './AudioManager';
import { EndPage } from './EndPage';


const { ccclass, property } = _decorator;

@ccclass('GamePage')
export class GamePage extends Component {

    @property(Label)
    ScoreLabel: Label = null!;  //当前得分
    @property(Label)
    BestLabel: Label = null!;    // 最佳成绩
    @property(Node)
    CellParent: Node = null!;    // 网格父节点
    @property(Prefab)
    CellPrefab: Prefab = null!;   // 网格预制体
    @property(Prefab)
    TilePrefab: Prefab = null!;   // 瓦片预制体
    @property(Node)
    TileParent: Node = null!;     // 瓦片父节点
    @property(Node)
    OpenSound: Node = null!;       // 开�开音效节点
    @property(Node)
    CloseSound: Node = null!;       // 关�开音效节点
    @property(Node)
    EndNode: Node = null!;       // 游戏结束节点
    
    private dirDir: Vec2 = new Vec2(0, 0); // 移动方向
    private canTouch: boolean = true;       // 是否可以触摸
    private cellwidth: number = 0;          // 网格宽度
    private cellheight: number = 0;         // 网格高度
       // 使用箭头函数绑定this，确保on和off使用相同的函数引用
    private onScoreUpdateHandler = (data: EventMap[EventName.SCORE_UPDATE]) => this.onScoreUpdate();
   // private onCreateTileHandler = (data: EventMap[EventName.CREATE_TILE]) => this.CreateTile(data);
    private onGameOverHandler = (data: EventMap[EventName.GAME_OVER]) => this.OpenEndNode();
    start() {
      
       
        GameManager.instance.TilePrefab = this.TilePrefab;
        GameManager.instance.TileParent = this.TileParent;
        GameManager.instance.LoadData();  
        this.InitGrid();
        this.InitEvent();
        this.AddTouchEvent();
        GameManager.instance.GetAllTilesData(); 
        this.canTouch = true; 
        this.onScoreUpdate();
        this.EndNode.active = false;
    }

    InitEvent()
    {
        EventManager.instance.on(EventName.SCORE_UPDATE, this.onScoreUpdateHandler);
      //  EventManager.instance.on(EventName.CREATE_TILE, this.CreateTile.bind(this));
        EventManager.instance.on(EventName.GAME_OVER, this.onGameOverHandler);
    }


    // 初始化网格
    InitGrid() {    
        var colNum = GameManager.instance.colNum;
        var rowNum = GameManager.instance.rowNum;
        var maxWidth = this.node.getComponent(UITransform).width-40;  // 网格最大宽度
        this.cellwidth = maxWidth/(colNum+1);   
        var middlewidth = this.cellwidth/8;
        var parentwidth = this.cellwidth*colNum+middlewidth*(colNum+1);
        this.CellParent.getComponent(UITransform).width = parentwidth;
        this.CellParent.getComponent(UITransform).height = parentwidth;
        GameManager.instance.AllCells = [];
        for (let i = 0; i < rowNum; i++) {
            GameManager.instance.AllTiles[i] = [];
            GameManager.instance.AllCells[i] = [];
            for (let j = 0; j < colNum; j++) {
                let cell = instantiate(this.CellPrefab);
                cell.getComponent(UITransform).setContentSize(this.cellwidth, this.cellwidth);
                cell.parent = this.CellParent;
                var posx =-parentwidth/2+middlewidth*(j+1)+j*this.cellwidth+this.cellwidth/2;
                var posy = parentwidth/2-middlewidth*(i+1)-i*this.cellwidth-this.cellwidth/2;
                console.log(posx+cell.name+posy);
                cell.setPosition(new Vec3(posx, posy, 0));
                GameManager.instance.AllTiles[i][j] = null;
                GameManager.instance.AllCells[i][j] = cell;
            }
        }
    }

 
    
    // CreateTile(data: EventMap[EventName.CREATE_TILE])
    // {
    //     console.log("CreateTile"+data.value);
    //     for(let i = 0; i < data.value; i++)
    //     {
    //         var index = GameManager.instance.GetRandomTileIndex();
    //         if(index==null) continue;

    //         var pos = GameManager.instance.AllCells[index.x][index.y].worldPosition;
    //         console.log(this);
    //         let tile = instantiate(this.TilePrefab);
    //         tile.parent = this.TileParent;
    //         tile.name = "Tile"+index.x+index.y;
    //         tile.getComponent(UITransform).setContentSize(this.cellwidth, this.cellwidth);
    //         tile.setWorldPosition(pos);
    //         var value = GameManager.instance.GetRandomTileValue();
    //         tile.getComponent(Tile).setValue(value);
    //         tile.getComponent(Tile).showAni();
    //         GameManager.instance.AllTiles[index.x][index.y] = tile.getComponent(Tile);
    //     }
    
    // }

    
    AddTouchEvent()
    {
        this.node.on(Node.EventType.TOUCH_START, this.OnTouchStart, this);
        this.node.on(Node.EventType.TOUCH_MOVE, this.OnTouchMove, this);
        this.node.on(Node.EventType.TOUCH_END, this.OnTouchEnd, this);
        this.node.on(Node.EventType.TOUCH_CANCEL, this.OnTouchEnd, this);
    }
    RemoveTouchEvent()
    {
        this.node.off(Node.EventType.TOUCH_START, this.OnTouchStart, this);
        this.node.off(Node.EventType.TOUCH_MOVE, this.OnTouchMove, this);
        this.node.off(Node.EventType.TOUCH_END, this.OnTouchEnd, this);
        this.node.off(Node.EventType.TOUCH_CANCEL, this.OnTouchEnd, this);
    }
    private startTouchPos: Vec2 = new Vec2();
private readonly MIN_SWIPE = 30;
    // 触摸开始
    OnTouchStart(event: EventTouch) {
        if(!this.canTouch) return;
        
        event.getStartLocation(this.startTouchPos);
        this.dirDir = new Vec2(0, 0);
    }
    // 触摸移动
    OnTouchMove(event: EventTouch) {
        // if(!this.canTouch) return;
    
        // var pos = event.getUIDelta();
        // if(pos.x==0&&pos.y==0) return;
        // var absPosX = Math.abs(pos.x);
        // var absPosY = Math.abs(pos.y);
        
        // if(absPosX>=absPosY)
        // {
        //     if(pos.x>0)
        //     {
        //         this.dirDir = new Vec2(1, 0);
        //     }
        //     else 
        //     {
        //         this.dirDir = new Vec2(-1, 0);
        //     }
        // }
        // else
        // {
        //     if(pos.y>0)
        //     {
        //         this.dirDir = new Vec2(0, -1);
        //     }
        //     else 
        //     {
        //         this.dirDir = new Vec2(0, 1);
        //     }
        // }
        // this.canTouch = false;

    }
    // 触摸结束
    OnTouchEnd(event: EventTouch) {
       
        if(!this.canTouch) return;

         let curPos = new Vec2();
        event.getLocation(curPos);

        // 计算滑动距离
        const dx = curPos.x - this.startTouchPos.x;
        const dy = curPos.y - this.startTouchPos.y;
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);

        // 滑动太短，不处理
        if (absX < this.MIN_SWIPE && absY < this.MIN_SWIPE) {
            return;
        }

         if(absX>=absY)
        {
            if(dx>0)
            {
                this.dirDir = new Vec2(1, 0);
            }
            else 
            {
                this.dirDir = new Vec2(-1, 0);
            }
        }
        else
        {
            if(dy>0)
            {
                this.dirDir = new Vec2(0, -1);
            }
            else 
            {
                this.dirDir = new Vec2(0, 1);
            }
        }
        
        this.canTouch = false;
    //    / console.log(this.dirDir);
        GameManager.instance.MoveTile(this.dirDir);

        this.scheduleOnce(()=>{
            this.canTouch = true;
        },0.2);
        //this.dirDir = new Vec2(0, 0);
    }


    onScoreUpdate() {
        this.ScoreLabel.string = GameManager.instance.currScore.toString();
        if(GameManager.instance.currScore > GameManager.instance.bestScore)
        {
            GameManager.instance.bestScore = GameManager.instance.currScore;
        }
        this.BestLabel.string = GameManager.instance.bestScore.toString();
        GameManager.instance.SaveData();
    }

    onDestroy() {
        EventManager.instance.off(EventName.SCORE_UPDATE, this.onScoreUpdateHandler);
    //    EventManager.instance.off(EventName.CREATE_TILE, this.CreateTile.bind(this));
        EventManager.instance.off(EventName.GAME_OVER, this.onGameOverHandler);
        this.RemoveTouchEvent();
    }

    OpenEndNode()
    {
        this.EndNode.active = true;
        this.EndNode.getComponent(EndPage).InitPage();
        AudioManager.instance.PlaySound(AudioManager.instance.AllClips[1]);
    }

    GoHome()
    {
        director.loadScene("StartPage");
    }

    ChangeSound()
    {
        this.OpenSound.active = !this.OpenSound.active;
        this.CloseSound.active = !this.CloseSound.active;
        AudioManager.instance.soundState = this.OpenSound.active?1:0;
        AudioManager.instance.SaveData();
    }

    RestartGame()
    {
       
       GameManager.instance.ResetGame();
        director.loadScene("GamePage");
    }

   
}


