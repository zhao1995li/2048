import { _decorator, Color, Component, Label, Node, Sprite, tween, Vec3 } from 'cc';
import { GameManager } from './GameManager';
import { EventName } from '../cocos/enum/EventEnum';
import { EventManager } from '../cocos/EventManager';
import AudioManager from './AudioManager';
const { ccclass, property } = _decorator;

@ccclass('Tile')
export class Tile extends Component {
    @property(Label)
    label: Label = null!;

    @property(Sprite)
    sprite: Sprite = null!;

    value: number = 0;

    CurrCell:Node = null!;

    isMoving:boolean = false;
    isDead:boolean = false;
    isMerge:boolean = false;
    protected start(): void {
        this.isMoving = false;
        this.isDead = false;
        this.isMerge = false;
    }
    setValue(v: number) {
        this.value = v;
        this.label.string = v.toString();

        const colorMap: Record<number, string> = {
            2: '#E8C5F0',   
            4: '#EE93E8',   
            8: '#EB63AE', 
            16: '#D65ABD', 
            32: '#FF4690', 
            64: '#FF0004',  
            128: '#D60003',
            256: '#AD0002',
            512: '#840001',
            1024: '#5B0001',
            2048: '#320000',
            4096: '#000000'
        };

        const hex = colorMap[v] || '#000000';
        this.sprite.color = Color.fromHEX(new Color(), hex);
       // this.label.color = v >= 8 ? Color.WHITE : Color.BLACK;
    }

    // 方块出现动画
    showAni() {
        this.node.scale = Vec3.ZERO;
        tween(this.node).to(0.15, { scale: Vec3.ONE }, { easing: 'backOut' }).start();
    }

    // 合并放大动画
    // mergeAni() {
    //     tween(this.node)
    //         .to(0.1, { scale: new Vec3(1.2, 1.2, 1) })
    //         .to(0.1, { scale: Vec3.ONE })
    //         .start();
    // }

   
    MoveNextPosition(worldPosition:Vec3)
    {
        this.isMoving = true;
        var pos = worldPosition;
        tween(this.node).to(0.2, { worldPosition: pos }).call(()=>{
            this.isMoving = false;
            AudioManager.instance.PlaySound(AudioManager.instance.AllClips[0]);
            GameManager.instance.CheckTileState();
        }).start();
    }

    moveToMerge(worldPosition:Vec3)
    {    
        this.value *= 2;
        var pos = worldPosition;
        this.isMerge = true;
        
        this.isMoving = true;
        tween(this.node).to(0.2, { worldPosition: pos }).call(()=>{
            this.isMoving = false;
            this.isMerge = false;
            this.setValue(this.value);
            GameManager.instance.currScore += this.value;
            AudioManager.instance.PlaySound(AudioManager.instance.AllClips[0]);
            EventManager.instance.emit(EventName.SCORE_UPDATE,{score:GameManager.instance.currScore,best:GameManager.instance.bestScore});
            GameManager.instance.CheckTileState();
        }).sequence(    
            tween(this.node).to(0.1, { scale: new Vec3(1.2, 1.2, 1.2) }), // 放大
            tween(this.node).to(0.1, { scale: Vec3.ONE })    // 还原
        ).start();
    }

    //被合并后隐藏消失
    hideAnimation()
    {
        this.isDead = true;
        this.scheduleOnce(()=>{
            this.node.active = false;
        },0.2);
    }


  
}




