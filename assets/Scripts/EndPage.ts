import { _decorator, Component, director, Label, Node } from 'cc';
import { GameManager } from './GameManager';
const { ccclass, property } = _decorator;

@ccclass('EndPage')
export class EndPage extends Component {
    @property(Label)
    scoreLabel: Label = null!;
    @property(Label)
    bestLabel: Label = null!;

    start() {

    }

    InitPage()
    {
        this.scoreLabel.string = GameManager.instance.currScore.toString();
        this.bestLabel.string = GameManager.instance.bestScore.toString();
        GameManager.instance.ResetGame();
    }

    update(deltaTime: number) {
        
    }

    ReturnHome()
    {
        this.node.active = false;
        director.loadScene("StartPage");
    }

    RestartGame()
    {
        this.node.active = false;
        director.loadScene("GamePage");
    }
}


