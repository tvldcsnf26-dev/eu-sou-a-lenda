
import { Engine, Actor, Vector, Keys, ImageSource, Loader, SpriteSheet,Color } from 'excalibur';

const game = new Engine({
  width: 800,
  height: 600,
});


const knightImage = new ImageSource('/KnightMCAnimationsSHEET.png');

const knightSheet = SpriteSheet.fromImageSource({
  image: knightImage,
  grid: {
    rows: 12,
    columns: 8,
    spriteWidth: 48,
    spriteHeight: 48,
  },
});

class Player extends Actor {
  constructor() {
    super({
      name: 'player',
      width: 48,
      height: 48,
      pos: new Vector(400, 300),
    });

    
    this.graphics.use(knightSheet.getSprite(0, 0));
  }

  onPreUpdate(engine: Engine, _delta: number) {
    this.vel = new Vector(0, 0);

    if (engine.input.keyboard.isHeld(Keys.D)) {
      this.vel.x = 100;
    }

    if (engine.input.keyboard.isHeld(Keys.A)) {
      this.vel.x = -100;
    }

    if (engine.input.keyboard.isHeld(Keys.W)) {
      this.vel.y = -100;
    }

    if (engine.input.keyboard.isHeld(Keys.S)) {
      this.vel.y = 100;
    }

    
    if (this.vel.x !== 0 && this.vel.y !== 0) {
      this.vel.x *= 0.7071;
      this.vel.y *= 0.7071;
    }
  }
}

class Enemy extends Actor {
  target: Player;

  constructor(target: Player) {
    super({
      name: 'enemy',
      width: 48,
      height: 48,
      pos: new Vector(100, 100),
      color: Color.Red,
    });

    this.target = target;
  }

  onPreUpdate() {
    const direction = this.target.pos.sub(this.pos).normalize();
    this.vel = direction.scale(50);
  }
}

const player = new Player();
game.add(player);
const enemy = new Enemy(player);
game.add(enemy);
game.currentScene.camera.zoom = 2;
const loader = new Loader([knightImage]);

game.start(loader);
