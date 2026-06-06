import { instantiate, Node, Prefab, UITransform, Vec2} from "cc";
import { Tile } from "./Tile";
import { EventManager } from "../cocos/EventManager";
import { EventName } from "../cocos/enum/EventEnum";


export class GameManager {
    /** 单例实例 */
    private static _instance: GameManager;
    
    /** 获取单例实例 */
    public static get instance(): GameManager {
        if (!this._instance) {
            this._instance = new GameManager();
        }
        return this._instance;
    }

    public TilePrefab: Prefab = null;
    public TileParent: Node = null;

    public colNum: number = 4;  // 列数
    public rowNum: number = 4;  // 行数

    public currScore: number = 0;  // 当前得分
    public bestScore: number = 0;  // 最佳得分

    public AllCells:Node[][] = []; // 所有单元格
   
    public AllTiles: (Tile | null)[][] = [];
    
    
    
    SaveData() {
        // 保存数据
        var itemname = "currScore"+GameManager.instance.rowNum;
        localStorage.setItem(itemname, GameManager.instance.currScore.toString());
        itemname = "bestScore"+GameManager.instance.rowNum;
        localStorage.setItem(itemname, GameManager.instance.bestScore.toString());     
    }

    LoadData() {
        // 加载数据
        var itemname = "currScore"+GameManager.instance.rowNum;
        GameManager.instance.currScore = Number(localStorage.getItem(itemname) || "0");
        itemname = "bestScore"+GameManager.instance.rowNum;
        GameManager.instance.bestScore = Number(localStorage.getItem(itemname) || "0");
    }
    //保存
    SaveAllTilesData()
    {
        var tiledatas:number[] = [];
        for(let i=0;i<GameManager.instance.rowNum;i++)
        {
            for(let j=0;j<GameManager.instance.colNum;j++)
            {
                var tile = GameManager.instance.AllTiles[i][j];
                if(tile!=null)
                {
                    tiledatas.push(tile.getComponent(Tile).value);
                }
                else{
                    tiledatas.push(0);
                }
            }
        }
        var itemname = "tiledatas"+GameManager.instance.rowNum;;
        localStorage.setItem(itemname, tiledatas.join(","));
    }
    ClearAllTiles()
    {
        var itemname = "tiledatas"+GameManager.instance.rowNum;;
        localStorage.removeItem(itemname);
    }

    GetAllTilesData()
    {
        var itemname = "tiledatas"+GameManager.instance.rowNum;
        var tiledata = localStorage.getItem(itemname);
        console.log(tiledata);
        if(tiledata==null){
            GameManager.instance.CreateTile2(2);
        }
        else{
            GameManager.instance.AllTiles = [];
            var tiledatas:number[] = tiledata.split(",").map(Number);
            for(let i=0;i<GameManager.instance.rowNum;i++)
            {
                GameManager.instance.AllTiles[i] = [];
                for(let j=0;j<GameManager.instance.colNum;j++)
                {
                    var data = tiledatas[i*GameManager.instance.colNum+j];
                    if(data > 0)
                    {
                        this.CreateTile(i,j,data);
                    }
                    else{
                        GameManager.instance.AllTiles[i][j] = null;
                    }
                 
                }
            }
    
        }
    }
    // 创建瓦片
    CreateTile(rowIndex: number, colIndex: number, value: number)
    {
        console.log("CreateTile"+rowIndex+colIndex);
        var pos = GameManager.instance.AllCells[rowIndex][colIndex].worldPosition;
        let tile = instantiate(this.TilePrefab);
        tile.parent = this.TileParent;
        tile.name = "Tile"+rowIndex+colIndex;
        var cellwidth = GameManager.instance.AllCells[rowIndex][colIndex].getComponent(UITransform).width;
        var cellheight = GameManager.instance.AllCells[rowIndex][colIndex].getComponent(UITransform).height;
        tile.getComponent(UITransform).setContentSize(cellwidth, cellheight);
        tile.setWorldPosition(pos);
        tile.getComponent(Tile).setValue(value);
        tile.getComponent(Tile).showAni();
        GameManager.instance.AllTiles[rowIndex][colIndex] = tile.getComponent(Tile);
    }

    CreateTile2(num: number)
        {
            console.log("CreateTile"+num);
            for(let i = 0; i < num; i++)
            {
                var index = GameManager.instance.GetRandomTileIndex();
                if(index==null) continue;
    
                var pos = GameManager.instance.AllCells[index.x][index.y].worldPosition;
                console.log(this);
                let tile = instantiate(this.TilePrefab);
                tile.parent = this.TileParent;
                tile.name = "Tile"+index.x+index.y;
                var cellwidth = GameManager.instance.AllCells[index.x][index.y].getComponent(UITransform).width;
                var cellheight = GameManager.instance.AllCells[index.x][index.y].getComponent(UITransform).height;
                tile.getComponent(UITransform).setContentSize(cellwidth, cellheight);
                tile.setWorldPosition(pos);
                var value = GameManager.instance.GetRandomTileValue();
                tile.getComponent(Tile).setValue(value);
                tile.getComponent(Tile).showAni();
                GameManager.instance.AllTiles[index.x][index.y] = tile.getComponent(Tile);
            }
        
        }

  
    // 获取随机空单元格
    GetRandomTileIndex()
    {
        var allEmptyCellIndex:Vec2[] = [];
        for(let i=0;i<GameManager.instance.rowNum;i++)
        {
            for(let j=0;j<GameManager.instance.colNum;j++)
            {
                if(GameManager.instance.AllTiles[i][j]==null)
                {
                    allEmptyCellIndex.push(new Vec2(i,j));
                }
            }
        }
        if(allEmptyCellIndex.length==0) return null;
        var randomIndex = Math.floor(Math.random() * allEmptyCellIndex.length);
        var pos = allEmptyCellIndex[randomIndex];
        return pos; 
    }

    GetRandomTileValue()
    {
        var random = Math.floor(Math.random() * 100) + 1;
        if(random<80)
        {
            return 2;
        }
        else{
            return 4;
        }
    }
    // 移动瓦片
    MoveTile(dir: Vec2)
    {
        if(dir==Vec2.ZERO) return;
        

        if(dir.x==1)
        {
            // 右移
            console.log("右移");
            for(let i=0;i<GameManager.instance.rowNum;i++)
            {
                for(let j=GameManager.instance.colNum-1;j>=0;j--)
                {
                    var tile = GameManager.instance.AllTiles[i][j];
                    if(tile!=null)
                    {
                        var tileValue =tile.getComponent(Tile).value;
                        var endIndex:Vec2 = GameManager.instance.FindMoveEndIndex(i, j, dir,tileValue);
                        if(endIndex.x == i && endIndex.y == j)
                        {
                            continue;
                        }
                        GameManager.instance.AllTiles[i][j] = null;
                        GameManager.instance.MoveToCell(tile.node, endIndex);
                        
                    }
                }
            }
        }
        else if(dir.x==-1)
        {
            // 左移
            console.log("左移");
             for(let i=0;i<GameManager.instance.rowNum;i++)
            {
                for(let j=0;j<GameManager.instance.colNum;j++)
                {
                    var tile = GameManager.instance.AllTiles[i][j];
                    if(tile!=null)
                    {
                        var tileValue =tile.getComponent(Tile).value;
                        var endIndex:Vec2 = GameManager.instance.FindMoveEndIndex(i, j, dir,tileValue);
                        if(endIndex.x == i && endIndex.y == j)
                        {
                            continue;
                        }
                        GameManager.instance.AllTiles[i][j] = null;
                        GameManager.instance.MoveToCell(tile.node, endIndex);
                        
                    }
                }
            }
        }
        else
        {
            // 上移
            if(dir.y== -1)
            {
                // 上移
                console.log("上移");
                for(let i=0;i<GameManager.instance.colNum;i++)
                {
                    for(let j=0;j<GameManager.instance.rowNum;j++)
                    {
                        var tile = GameManager.instance.AllTiles[j][i];
                        if(tile!=null)
                        {
                            var tileValue =tile.getComponent(Tile).value;
                            var endIndex:Vec2 = GameManager.instance.FindMoveEndIndex(j, i, dir,tileValue);
                            if(endIndex.x == j && endIndex.y == i)
                            {
                                continue;
                            }
                            GameManager.instance.AllTiles[j][i] = null;
                            GameManager.instance.MoveToCell(tile.node, endIndex);
                            
                        }
                    }
                }
            }
            else{
                // 下移
                console.log("下移");
                 for(let i=0;i<GameManager.instance.colNum;i++)
                {
                    for(let j=GameManager.instance.rowNum-1;j>=0;j--)
                    {
                         var tile = GameManager.instance.AllTiles[j][i];
                        if(tile!=null)
                        {
                            var tileValue =tile.getComponent(Tile).value;
                            var endIndex:Vec2 = GameManager.instance.FindMoveEndIndex(j, i, dir,tileValue);
                            if(endIndex.x == j && endIndex.y == i)
                            {
                                continue;
                            }
                            GameManager.instance.AllTiles[j][i] = null;
                            GameManager.instance.MoveToCell(tile.node, endIndex);
                            
                        }
                    }
                }

            }
           
        }
    }
    // 查找移动结束位置
    FindMoveEndIndex(rowIndex: number, colIndex: number, dir: Vec2,tileNum:number):Vec2
    {
        var endRowIndex = rowIndex+dir.y;
        var endColIndex = colIndex+dir.x;
        if(endRowIndex<0||endRowIndex>=GameManager.instance.rowNum||endColIndex<0||endColIndex>=GameManager.instance.colNum)
        {       
            return new Vec2(rowIndex,colIndex);  
        }
        else{
            var endTile:Tile = GameManager.instance.AllTiles[endRowIndex][endColIndex];
            if(endTile==null)
            {
                return GameManager.instance.FindMoveEndIndex(endRowIndex, endColIndex, dir,tileNum);
            }
            else{
                var endTileValue =endTile.getComponent(Tile).value;
                if(endTileValue==tileNum&&endTile.isDead==false&&endTile.isMerge==false)
                {
                    return new Vec2(endRowIndex,endColIndex);
                }
                else{
                    return new Vec2(rowIndex,colIndex);
                }
            }
           
        }
    }

    MoveToCell(tile:Node,endIndex:Vec2)
    {
        var endTile:Tile = GameManager.instance.AllTiles[endIndex.x][endIndex.y];
        if(endTile!=null)
        {
            console.log("合并");
                //GameManager.instance.MoveToCell(tile.node, endTile.node);  
                var endTileValue =endTile.getComponent(Tile).value;
                if(endTileValue==tile.getComponent(Tile).value)
                {
                    var endPos = GameManager.instance.AllCells[endIndex.x][endIndex.y].worldPosition;    
                    tile.getComponent(Tile).moveToMerge(endPos); 
                    endTile.hideAnimation();
                    GameManager.instance.AllTiles[endIndex.x][endIndex.y] = tile.getComponent(Tile);
                
                    
                }
        }
        else
        {
                var endPos = GameManager.instance.AllCells[endIndex.x][endIndex.y].worldPosition; 
                         
                tile.getComponent(Tile).MoveNextPosition(endPos);
                GameManager.instance.AllTiles[endIndex.x][endIndex.y] = tile.getComponent(Tile);

        }
        
    }

    CheckTileState()
    {
        var isCreate = true;
        var isGameOver = true;
        for(let i=0;i<GameManager.instance.rowNum;i++)
        {
            for(let j=0;j<GameManager.instance.colNum;j++)
            {
                var tile = GameManager.instance.AllTiles[i][j];
                if(tile!=null)
                {
                   if(tile.isMoving)
                   {
                      isCreate = false;
                   }
                }
                else{
                   isGameOver = false;
                }
            }
        }
        console.log(GameManager.instance.AllTiles);
        console.log(isCreate+"//111/"+isGameOver);
        if(isCreate)
        {
            if(isGameOver)
            {
                
            }
            else{
                
               //continue
               GameManager.instance.CreateTile2(1);
               GameManager.instance.SaveAllTilesData();
            }
            this.IsGameOver();
        }
       
    }

    IsGameOver()
    {
        var isGameOver = true;
        for(let i=0;i<GameManager.instance.rowNum;i++)
        {
            for(let j=0;j<GameManager.instance.colNum;j++)
            {
                var tile = GameManager.instance.AllTiles[i][j];
                if(tile!=null)
                {
                   var tileValue =tile.getComponent(Tile).value;
                   
                   var endIndex:Vec2 = GameManager.instance.FindMoveEndIndex(i, j, new Vec2(1,0),tileValue);
                   if(endIndex.x!=i||endIndex.y!=j)
                   {
                       isGameOver = false;
                        break;
                   }
                   endIndex = GameManager.instance.FindMoveEndIndex(i, j, new Vec2(0,1),tileValue);
                   if(endIndex.x!=i||endIndex.y!=j)
                   {
                       isGameOver = false;
                        break;
                   }
                   endIndex = GameManager.instance.FindMoveEndIndex(i, j, new Vec2(-1,0),tileValue);
                   if(endIndex.x!=i||endIndex.y!=j)
                   {
                       isGameOver = false;
                        break;
                   }
                   endIndex = GameManager.instance.FindMoveEndIndex(i, j, new Vec2(0,-1),tileValue);
                   if(endIndex.x!=i||endIndex.y!=j)
                   {
                       isGameOver = false;
                        break;
                   }
                }
               
            }
        }
        if(isGameOver)
        {
            EventManager.instance.emit(EventName.GAME_OVER,{});
        }
    }

    public ResetGame()
    {
        GameManager.instance.currScore = 0;
        GameManager.instance.SaveData();
        GameManager.instance.ClearAllTiles();
        GameManager.instance.AllTiles=[]
    }

  


    
}


