import{Engine,Actor,Color,Vector} from 'excalibur';
const game = new Engine({
  width: 800,
  height: 600,
});
const basicPlayer = new Actor({
  name: 'player',
  width: 50,
  height: 50,
  color: Color.Red,
  pos: new Vector(400, 300),
});
const player = basicPlayer;
game.add(player);
game.start();

