/**
 * Separate, accurate 2D collision detection and resolution
 * for riverbanks, rocks, islands, and fallen logs.
 */

function pushOutAndSlide(boat, nx, ny, penetration, bounce = 0.25) {
  boat.x += nx * penetration;
  boat.y += ny * penetration;

  const velAlongNormal = boat.vx * nx + boat.vy * ny;
  if (velAlongNormal < 0) {
    boat.vx -= (1 + bounce) * velAlongNormal * nx;
    boat.vy -= (1 + bounce) * velAlongNormal * ny;
  }
}

/**
 * Circle vs. Axis-Aligned/Rotated Ellipse approximation.
 */
function resolveCircleEllipse(boat, ex, ey, rx, ry, boatRadius) {
  const dx = boat.x - ex;
  const dy = boat.y - ey;

  // Expand ellipse radii by boatRadius
  const erx = rx + boatRadius;
  const ery = ry + boatRadius;

  const normDistSq = (dx * dx) / (erx * erx) + (dy * dy) / (ery * ery);
  if (normDistSq >= 1 || normDistSq === 0) return false;

  const normDist = Math.sqrt(normDistSq);
  // Approximate outward normal of the ellipse
  const gx = dx / (erx * erx);
  const gy = dy / (ery * ery);
  const gLen = Math.hypot(gx, gy) || 1;
  const nx = gx / gLen;
  const ny = gy / gLen;

  const penetration = (1 - normDist) * Math.min(erx, ery);
  pushOutAndSlide(boat, nx, ny, penetration);
  return true;
}

/**
 * 1. Riverbank Barrier Collision
 */
export function resolveRiverbankCollision(boat, environment, width, height, boatRadius = 15) {
  const ny = Math.max(0, Math.min(1, boat.y / Math.max(1, height)));
  const { left, right } = environment.getBankEdges(ny, width);

  if (boat.x - boatRadius < left) {
    pushOutAndSlide(boat, 1, 0, left - (boat.x - boatRadius), 0.2);
    return true;
  }
  if (boat.x + boatRadius > right) {
    pushOutAndSlide(boat, -1, 0, (boat.x + boatRadius) - right, 0.2);
    return true;
  }
  return false;
}

/**
 * 2. Rock Collisions (Circle vs. Ellipse)
 */
export function resolveRockCollisions(boat, rocks, width, height, boatRadius = 15) {
  let hit = false;
  for (const rock of rocks) {
    const rx = rock.x * width;
    const ry = rock.y * height;
    if (resolveCircleEllipse(boat, rx, ry, rock.rx, rock.ry, boatRadius)) {
      hit = true;
    }
  }
  return hit;
}

/**
 * 3. Island Collision (Circle vs. Ellipse)
 */
export function resolveIslandCollision(boat, island, width, height, boatRadius = 15) {
  const ix = island.x * width;
  const iy = island.y * height;
  const rx = Math.min(width, height) * island.rxFactor;
  const ry = Math.min(width, height) * island.ryFactor;

  return resolveCircleEllipse(boat, ix, iy, rx, ry, boatRadius);
}

/**
 * 4. Fallen Log Collisions (Circle vs. Capsule / Line Segment)
 */
export function resolveFallenLogCollisions(boat, logs, width, height, boatRadius = 15) {
  let hit = false;

  for (const log of logs) {
    const x1 = log.x1 * width;
    const y1 = log.y1 * height;
    const x2 = log.x2 * width;
    const y2 = log.y2 * height;

    const abx = x2 - x1;
    const aby = y2 - y1;
    const abLenSq = abx * abx + aby * aby || 1;

    const apx = boat.x - x1;
    const apy = boat.y - y1;
    const t = Math.max(0, Math.min(1, (apx * abx + apy * aby) / abLenSq));

    const closestX = x1 + t * abx;
    const closestY = y1 + t * aby;

    const dx = boat.x - closestX;
    const dy = boat.y - closestY;
    const dist = Math.hypot(dx, dy);
    const minDist = log.radius + boatRadius;

    if (dist < minDist && dist > 0.0001) {
      const nx = dx / dist;
      const ny = dy / dist;
      pushOutAndSlide(boat, nx, ny, minDist - dist, 0.3);
      hit = true;
    }
  }

  return hit;
}
