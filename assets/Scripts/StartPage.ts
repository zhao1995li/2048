import { _decorator, Component, director, Node, UIOpacity } from 'cc';
import { GameManager } from './GameManager';
import AudioManager from './AudioManager';
const { ccclass, property } = _decorator;

@ccclass('StartPage')
export class StartPage extends Component {

    @property(Node)
    StartBtn: Node = null;
    @property(Node)
    OpenSound: Node = null;
    @property(Node)
    CloseSound: Node = null;
    @property(Node)
    SelectNode4: Node = null;
    @property(Node)
    SelectNode5: Node = null;

    start() {

        if(this.StartBtn!=null)
        {
            this.StartBtn.active = false;
            this.scheduleOnce(() => {
                this.StartBtn.active = true;
                //Topon
            }, 0.2);
        }
        var soundState = AudioManager.instance.GetSoundState();
        if(this.OpenSound!=null)
        {
            this.OpenSound.active = soundState==1;
        }
        if(this.CloseSound!=null)
        {
            this.CloseSound.active = soundState==0;
        }
        if(this.SelectNode4!=null)
        {
            this.SelectNode4.getComponent(UIOpacity).opacity = 255;
            
        }
        if(this.SelectNode5!=null)
        {
            this.SelectNode5.getComponent(UIOpacity).opacity=128;
        }
        
    }

    public ChangeSound()
    {
        console.log("ChangeSound");
        var soundState = AudioManager.instance.GetSoundState();
        if(soundState==1)
        {
            soundState = 0;        
        }
        else
        {
            soundState = 1;
        }
        console.log("soundState:",soundState);
        this.OpenSound.active = soundState==1;
        this.CloseSound.active = soundState==0;
        AudioManager.instance.soundState = soundState;
        AudioManager.instance.SaveData();
    }

    public Select4()
    {
        this.SelectNode4.getComponent(UIOpacity).opacity = 255;
        this.SelectNode5.getComponent(UIOpacity).opacity=100;
        GameManager.instance.rowNum = 4;
        GameManager.instance.colNum = 4;
    }
    
    public Select5()
    {
        this.SelectNode4.getComponent(UIOpacity).opacity = 100;
        this.SelectNode5.getComponent(UIOpacity).opacity=255;
        GameManager.instance.rowNum = 5;
        GameManager.instance.colNum = 5;
    }
    
    public StartGame()
    {
        director.loadScene("GamePage");
    }

  
  
}


