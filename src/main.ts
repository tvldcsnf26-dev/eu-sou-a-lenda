
import {
  Engine,
  Actor,
  Vector,
  Keys,
  ImageSource,
  Loader,
  SpriteSheet,
  Color,Text,Font,ScreenElement} from 'excalibur';

const game = new Engine({
  width: 800,
  height: 600,
});

const knightImage = new ImageSource('KnightMCAnimationsSHEET.png');
const vampireImage = new ImageSource('Vampire-Glide.png');


const knightSheet = SpriteSheet.fromImageSource({
  image: knightImage,
  grid: {
    rows: 12,
    columns: 8,
    spriteWidth: 48,
    spriteHeight: 48,
  },
});
const vampireSheet = SpriteSheet.fromImageSource({
  image: vampireImage,
  grid: {
    rows: 1,
    columns: 5,
    spriteWidth: 24,
    spriteHeight: 16,
  },
});

let gameover = false;

function mostrarGameOver() {
  if (gameover) return;

  gameover = true;

  const gameoverText = new Text({
    text: 'GAME OVER',
    font: new Font({
      size: 50,
      color: Color.Red,
    }),
  });

  const gameoverhud = new ScreenElement({
    x: 400,
    y: 300,
  });

  gameoverhud.graphics.use(gameoverText);
  game.add(gameoverhud);

  console.log('GAME OVER!');
  setTimeout(() => {
    game.stop();
  },100);
}


class Player extends Actor {
  health = 100;
  garlic=0;

  constructor() {
    super({
      name: 'player',
      width: 48,
      height: 48,
      pos: new Vector(400, 300),
    });

    this.graphics.use(knightSheet.getSprite(0, 0));
  }

  takeDamage(damage: number) {
    this.health -= damage;

    if (this.health <=0) {
      this.health = 0;
    }

    console.log('Vida do jogador:', this.health);

    if (this.health <= 0) {
      console.log('O jogador morreu!');
      console.log('GAME OVER');
      mostrarGameOver();
    }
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
  health = 100;
  tempodesdeataque = 0;
  tocando = false;

  constructor(target: Player) {
    super({
      name: 'enemy',
      width: 48,
      height: 48,
      pos: new Vector(100, 100),
      
    });

    this.graphics.use(vampireSheet.getSprite(0, 0));  
    this.target = target;

  
    this.on('collisionstart', (event) => {
      if (event.other.owner === this.target) {
        this.tocando = true;
      }
    });

    
    this.on('collisionend', (event) => {
      if (event.other.owner === this.target) {
        this.tocando = false;
        this.tempodesdeataque = 0;
      }
    });
  }
  takeDamage(damage: number) {
    this.health -= damage;
    console.log('Vida do monstro:', this.health);
    if(this.health <= 0) {
      this.kill();
    }
  }


  onPreUpdate(_engine: Engine, delta: number) {
    const direction = this.target.pos.sub(this.pos).normalize();

    this.vel = direction.scale(50);

    
    this.tempodesdeataque += delta;

    if (this.tocando && this.tempodesdeataque >= 1000) {
      this.target.takeDamage(10);

      this.tempodesdeataque = 0;

      console.log('O inimigo atacou!');
    }
  }
}
class Garlic extends Actor {
  target: Player;
 
  constructor(target: Player) {
    super({
      name: 'garlic',
      width: 20,
      height: 20,
      pos: new Vector(300, 250),
      color: Color.Green
    });
    this.target = target;
    this.on('collisionstart', (event) => {
      if (event.other.owner === this.target) {
        this.target.garlic += 1;
        console.log('garlic: ', this.target.garlic);
        this.kill();
      }
  });
}
}
  
    

const player = new Player();
game.add(player);

const enemy = new Enemy(player);
game.add(enemy);
const garlic = new Garlic(player);
game.add(garlic);
const healthText = new Text({
  text: 'vida:100',
  font: new Font({size:20,color:Color.White}),
});
const healthhud=new ScreenElement({x:10,y:10});
healthhud.graphics.use(healthText);
game.add(healthhud);



const gameoverText = new Text({
  text: 'GAME OVER',
  font: new Font({
    size: 50,
    color: Color.Red,
  }),
});

const gameoverhud = new ScreenElement({
  x: 400,
  y: 300,
});

gameoverhud.graphics.use(gameoverText);

game.on('preupdate', () => {
  healthText.text = 'Vida: ' + player.health+' Garlic: '+player.garlic;
  if(game.input.keyboard.wasPressed(Keys.Space)){
    const distance = player.pos.distance(enemy.pos);
    if(player.garlic>0 && distance <= 100){
      player.garlic -= 1;
      enemy.takeDamage(25);
      
    }
  }
  if (player.health <= 0 && !gameover) {
    gameover = true;

    game.currentScene.add(gameoverhud);

    player.vel = Vector.Zero;
    enemy.vel = Vector.Zero;

    console.log('GAME OVER APARECEU');
  }
});

  

game.currentScene.camera.zoom = 2;

const loader = new Loader([knightImage,vampireImage]);

game.start(loader)
