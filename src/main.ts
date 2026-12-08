import './style.css';
import {
  Engine,
  Actor,
  Vector,
  Keys,
  ImageSource,
  Loader,
  SpriteSheet,
  Color,Text,Font,ScreenElement,DisplayMode} from 'excalibur';

const game = new Engine({
  width: 800,
  height: 600,
  displayMode: DisplayMode.FitScreenAndFill,
});

const knightImage = new ImageSource('KnightMCAnimationsSHEET.png');
const vampireImage = new ImageSource('Vampire-Glide.png');
const garlicImage = new ImageSource('garlic.png');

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
  ultimaDirecao = new Vector(1, 0);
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
    if (this.vel.x !== 0 || this.vel.y !== 0) {
      this.ultimaDirecao = this.vel.normalize();
    }
    
  }
}

class Enemy extends Actor {
  target: Player;
  health = 100;
  
  tempodesdeataque = 0;
  tocando = false;
  tempopiscando=0;
  piscando=false;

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
  
    this.piscando=true;
    this.tempopiscando=150;
    if(this.health <= 0) {
      this.kill();
    }
  }


  onPreUpdate(_engine: Engine, delta: number) {
    if(this.piscando){
      this.tempopiscando -= delta;
      if(this.tempopiscando <= 0){
        this.piscando=false;
      }
    }
    this.graphics.opacity = this.piscando ? 0.3 : 1;
    const direction = this.target.pos.sub(this.pos).normalize();

    this.vel = direction.scale(60);

    
    this.tempodesdeataque += delta;

    if (this.tocando && this.tempodesdeataque >= 1000) {
      this.target.takeDamage(10);

      this.tempodesdeataque = 0;

      console.log('O inimigo atacou!');
    }
    ;

  }
}
class Garlic extends Actor {
  target: Player;
 
  constructor(target: Player,x:number,y:number) {
    super({
      name: 'garlic',
      width: 20,
      height: 20,
      pos: new Vector(x, y),
      
    });
    this.target = target;
   const sprite= garlicImage.toSprite();
   sprite.scale = new Vector(0.02,0.02);
    this.graphics.use(sprite);
    this.on('collisionstart', (event) => {
      if (event.other.owner === this.target) {
        this.target.garlic += 1;
        console.log('garlic: ', this.target.garlic);
        this.kill();
      }
  });
}
}
class garlicshoot extends Actor {
  lifetime=0;
  voltando=false;
  player: Player;
  constructor(x:number,y:number,direcao:Vector,player:Player) {
    super({
      name: 'garlicshoot',
      width: 10,
      height: 10,
      pos: new Vector(x, y),
    
      
    });
    this.player=player;
    const sprite= garlicImage.toSprite();
    sprite.scale = new Vector(0.02,0.02);
    this.graphics.use(sprite);
    this.vel = direcao.scale(300);
    this.on('collisionstart', (event) => {
      if (event.other.owner instanceof Enemy) {
        if(!this.voltando && event.other.owner instanceof Enemy){
          event.other.owner.takeDamage(25);
          this.voltando=true;
        }
        
        this.kill();
      }
    });
  }
  onPreUpdate(_engine: Engine, delta: number) {
    this.lifetime += delta;
    if (this.lifetime >= 1000) {
      this.voltando=true;
    }
  
  if (this.voltando) {
    const distancia= this.player.pos.distance(this.pos);
    if(distancia>20){
      this.player.garlic += 1;
      console.log('alhor recuperado');
      this.kill();
      return;
    }
  }
    const direcao = this.player.pos.sub(this.pos).normalize();
    this.vel = direcao.scale(300);
  
  }


}   

const player = new Player();
game.add(player);


const enemy = new Enemy(player);
game.add(enemy);
const garlic = new Garlic(player,540,400);
const garlic2 = new Garlic(player,260,200);
const garlic3 = new Garlic(player,540,200);
const garlic4 = new Garlic(player,260,400);
const garlic5 = new Garlic(player,400,170);
game.add(garlic);
game.add(garlic2);
game.add(garlic3);
game.add(garlic4);
game.add(garlic5);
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
let venceu=false;
const venceuText = new Text({
  text: 'VOCE VENCEU',
  font: new Font({size: 50, color: Color.Green}),
});
const victoryhud = new ScreenElement({x: 250, y: 250});
victoryhud.graphics.use(venceuText);
game.on('preupdate', () => {
  if(enemy.health <= 0 && !venceu &&!gameover){

    venceu=true;
    game.add(victoryhud);
  }
});

game.on('preupdate', () => {
  healthText.text = 'Vida: ' + player.health+' Garlic: '+player.garlic;
  if(game.input.keyboard.wasPressed(Keys.Space)){
    if(player.garlic>0){
      player.garlic -= 1;
      const tiro = new garlicshoot(player.pos.x,player.pos.y,player.ultimaDirecao,player);

    game.add(tiro);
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

  

game.currentScene.camera.zoom = 1.3;

const loader = new Loader([knightImage,vampireImage,garlicImage]);

game.start(loader)
