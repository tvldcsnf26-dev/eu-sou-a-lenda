import{Engine,Actor,Color,Vector,Keys} from 'excalibur';
const game = new Engine({
  width: 800,
  height: 600,
});
class Player extends Actor {
  constructor() {
    super({
      name: 'player',
      width: 50,
      height: 50,
      color: Color.Red,
      pos: new Vector(400, 300),
    });
  }
  onPreUpdate(engine: Engine, _delta: number) {
    this.vel=new Vector(0, 0);
    if(
      engine.input.keyboard.isHeld(Keys.D)){
        this.vel.x = 100;
      }
    if(
      engine.input.keyboard.isHeld(Keys.A)){
        this.vel.x = -100;
      }
    if(
      engine.input.keyboard.isHeld(Keys.W)){
        this.vel.y = -100;
      }
    if(
      engine.input.keyboard.isHeld(Keys.S)){
        this.vel.y = 100;
      }
  }
}
const player = new Player;
game.add(player);
game.start();

