import { initCanvas } from './canvas.js';
import { Game } from './game.js';

function bootstrap() {
  const canvasManager = initCanvas('game-canvas');
  const game = new Game(canvasManager);
  game.start();
}

window.addEventListener('DOMContentLoaded', bootstrap);
