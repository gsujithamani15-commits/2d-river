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
    this.steerAngle = 0;
    this.throttle = 0;

    // Tuning for smooth, realistic water handling
    this.thrust = 460;
    this.reverseThrust = 230;
    this.turnSpeed = 3.2;
    this.steerResponse = 10.0;
    this.throttleResponse = 8.0;
    this.forwardDrag = 1.35;   // Smooth forward glide/momentum
    this.lateralDrag = 5.0;    // Realistic keel resistance with controlled drift
    this.angularDrag = 7.5;
    this.maxSpeed = 260;

    this.time = 0;
  }

  update(dt, input, width, height, current = { vx: 0, vy: 0 }) {
    this.time += dt;

    const cosA = Math.cos(this.angle);
    const sinA = Math.sin(this.angle);

    // Smooth throttle ramp for natural acceleration & deceleration
    let targetThrottle = 0;
    if (input.up) targetThrottle += 1;
    if (input.down) targetThrottle -= 1;
    this.throttle += (targetThrottle - this.throttle) * Math.min(1, this.throttleResponse * dt);

    if (Math.abs(this.throttle) > 0.01) {
      const accel = this.throttle > 0 ? this.thrust : this.reverseThrust;
      this.vx += cosA * this.throttle * accel * dt;
      this.vy += sinA * this.throttle * accel * dt;
    }

    // Velocity relative to the moving river water
    const relVx = this.vx - current.vx;
    const relVy = this.vy - current.vy;

    // Project relative velocity onto hull forward & lateral axes
    const forwardVel = relVx * cosA + relVy * sinA;
    const lateralVel = -relVx * sinA + relVy * cosA;

    // Smooth rudder steering (scales with water speed, with gentle pivot at rest)
    let targetSteer = 0;
    if (input.left) targetSteer -= 1;
    if (input.right) targetSteer += 1;
    this.steerAngle += (targetSteer - this.steerAngle) * Math.min(1, this.steerResponse * dt);

    const speedFactor = 0.45 + 0.55 * Math.min(1, Math.abs(forwardVel) / 140);
    const reverseSign = forwardVel < -15 ? -1 : 1;

    this.angularVelocity += this.steerAngle * this.turnSpeed * speedFactor * reverseSign * 10 * dt;
    this.angularVelocity -= this.angularVelocity * Math.min(1, this.angularDrag * dt);
    this.angle += this.angularVelocity * dt;

    // Apply anisotropic water resistance (momentum forward, keel resistance sideways)
    const dampedForward = forwardVel * Math.max(0, 1 - this.forwardDrag * dt);
    const dampedLateral = lateralVel * Math.max(0, 1 - this.lateralDrag * dt);

    // Reconstruct world velocity by adding river current back
    const newCos = Math.cos(this.angle);
    const newSin = Math.sin(this.angle);
    this.vx = current.vx + dampedForward * newCos - dampedLateral * newSin;
    this.vy = current.vy + dampedForward * newSin + dampedLateral * newCos;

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
    // Gentle water rocking + subtle turn lean
    const rock = Math.sin(this.time * 3.5) * 0.045 + this.angularVelocity * 0.025;
    ctx.rotate(this.angle + rock);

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
