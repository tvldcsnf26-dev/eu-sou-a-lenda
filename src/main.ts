import{Engine,Actor,Color,Vector} from 'excalibur';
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
  }
const player = new Player;
game.add(player);
game.start();

