/**
 * Small wooden boat with smooth acceleration, water drag,
 * responsive steering/rotation, and wake ripples.
 */
export class Boat {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;

    // Angle in radians (-PI/2 points straight up)
    this.angle = -Math.PI / 2;
    this.angularVelocity = 0;

    // Tuning for responsive, smooth water handling
    this.thrust = 420;
    this.reverseThrust = 240;
    this.turnSpeed = 3.4;
    this.drag = 3.2;
    this.angularDrag = 8.0;
    this.maxSpeed = 240;

    this.time = 0;
  }

  update(dt, input, width, height) {
    this.time += dt;

    // Steering (Left / Right)
    let turnInput = 0;
    if (input.left) turnInput -= 1;
    if (input.right) turnInput += 1;

    this.angularVelocity += turnInput * this.turnSpeed * 12 * dt;
    this.angularVelocity -= this.angularVelocity * Math.min(1, this.angularDrag * dt);
    this.angle += this.angularVelocity * dt;

    // Forward / Reverse thrust along boat's heading
    let forwardInput = 0;
    if (input.up) forwardInput += 1;
    if (input.down) forwardInput -= 1;

    const accel = forwardInput > 0 ? this.thrust : this.reverseThrust;
    if (forwardInput !== 0) {
      this.vx += Math.cos(this.angle) * forwardInput * accel * dt;
      this.vy += Math.sin(this.angle) * forwardInput * accel * dt;
    }

    // Water drag
    const damping = Math.max(0, 1 - this.drag * dt);
    this.vx *= damping;
    this.vy *= damping;

    // Clamp max speed
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > this.maxSpeed) {
      const scale = this.maxSpeed / speed;
      this.vx *= scale;
      this.vy *= scale;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Keep boat within viewport bounds
    const margin = 24;
    if (this.x < margin) {
      this.x = margin;
      this.vx = Math.max(0, this.vx);
    } else if (this.x > width - margin) {
      this.x = width - margin;
      this.vx = Math.min(0, this.vx);
    }

    if (this.y < margin) {
      this.y = margin;
      this.vy = Math.max(0, this.vy);
    } else if (this.y > height - margin) {
      this.y = height - margin;
      this.vy = Math.min(0, this.vy);
    }
  }

  render(ctx) {
    const speed = Math.hypot(this.vx, this.vy);

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Wake ripples behind the boat when moving
    if (speed > 12) {
      const intensity = Math.min(1, speed / this.maxSpeed);
      ctx.strokeStyle = `rgba(224, 242, 254, ${0.45 * intensity})`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 2; i++) {
        const offset = ((this.time * 40 + i * 10) % 20);
        ctx.beginPath();
        ctx.moveTo(-18 - offset, -6 - offset * 0.35);
        ctx.lineTo(-14 - offset * 0.5, 0);
        ctx.lineTo(-18 - offset, 6 + offset * 0.35);
        ctx.stroke();
      }
    }

    // Water shadow under hull
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(2, 3, 22, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer wooden hull
    ctx.fillStyle = '#7f4f24';
    ctx.strokeStyle = '#582f0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(22, 0); // Pointed bow
    ctx.quadraticCurveTo(10, -12, -16, -9);
    ctx.lineTo(-19, 0);
    ctx.lineTo(-16, 9);
    ctx.quadraticCurveTo(10, 12, 22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner deck planks
    ctx.fillStyle = '#b08968';
    ctx.beginPath();
    ctx.moveTo(17, 0);
    ctx.quadraticCurveTo(8, -8.5, -13, -6.5);
    ctx.lineTo(-15, 0);
    ctx.lineTo(-13, 6.5);
    ctx.quadraticCurveTo(8, 8.5, 17, 0);
    ctx.closePath();
    ctx.fill();

    // Wooden benches
    ctx.fillStyle = '#9c6644';
    ctx.fillRect(-9, -6, 4, 12);
    ctx.fillRect(2, -6.5, 4, 13);

    // Bow trim
    ctx.fillStyle = '#ddb892';
    ctx.beginPath();
    ctx.arc(14, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
