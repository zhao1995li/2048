import { _decorator, AudioClip, AudioSource, Component, director, Node } from 'cc';
import { PREVIEW } from 'cc/env';
const { ccclass, property } = _decorator;

@ccclass('AudioManager')
export default class AudioManager extends Component {
     /** 单例实例 */
    private static _instance: AudioManager= null;
    
    /** 获取单例实例 */
    public static get instance(): AudioManager {
        return this._instance;
    }
    @property(AudioClip)
    AllClips: AudioClip[] = [];
   
    

    /** 音频源 */
    private audioSource: AudioSource = null;
    public soundState: number = 1;
    protected onLoad(): void {
       if(AudioManager._instance == null) {
            AudioManager._instance = this;
            director.addPersistRootNode(this.node);
            this.audioSource = this.node.getComponent(AudioSource);
       }
       else{
          this.node.destroy();
       }  
    }

    protected start(): void {
        
    }

    SaveData(){
       localStorage.setItem("SoundState", this.soundState.toString());
    }

    GetSoundState(){
        this.soundState = parseInt(localStorage.getItem("SoundState") || "1");
       return this.soundState;
    }

    public PlaySound(audioClip: AudioClip){
        if(this.soundState==0) return;
        if(this.audioSource==null) return;

        this.audioSource.playOneShot(audioClip);
    }
}


