export const WALL_HALF = 5;
export const DOOR_HALF = 17;
const ROOM_SIZE = 100;
export const FLASHLIGHT_RANGE = 165;
const HALF_ANGLE = Math.PI * 31 / 180;
const CONE_THRESHOLD = Math.cos(HALF_ANGLE);

export function mazeWalls(isClosed) {
 const walls = [];
 function addBoundary(vertical, line, start, closed) {
  const addSolid = (a, b) => walls.push(vertical
   ? {left: line - WALL_HALF, top: a, right: line + WALL_HALF, bottom: b}
   : {left: a, top: line - WALL_HALF, right: b, bottom: line + WALL_HALF});
  if (closed) addSolid(start, start + ROOM_SIZE);
  else {
   const middle = start + ROOM_SIZE / 2;
   addSolid(start, middle - DOOR_HALF);
   addSolid(middle + DOOR_HALF, start + ROOM_SIZE);
  }
 }
 for (let i = 0; i <= 5; i++) {
  for (let j = 0; j < 5; j++) {
   const outside = i === 0 || i === 5;
   addBoundary(true, i * ROOM_SIZE, j * ROOM_SIZE, outside || isClosed(j * 5 + i - 1, j * 5 + i));
   addBoundary(false, i * ROOM_SIZE, j * ROOM_SIZE, outside || isClosed((i - 1) * 5 + j, i * 5 + j));
  }
 }
 return walls;
}

function stopAtWall(origin, dx, dy, limit, walls) {
 for (const wall of walls) {
  let enter = 0;
  let leave = limit;
  for (const [position, direction, low, high] of [
   [origin.x, dx, wall.left, wall.right],
   [origin.y, dy, wall.top, wall.bottom]
  ]) {
   if (Math.abs(direction) < 1e-9) {
    if (position < low || position > high) { leave = -1; break; }
   } else {
    const a = (low - position) / direction;
    const b = (high - position) / direction;
    enter = Math.max(enter, Math.min(a, b));
    leave = Math.min(leave, Math.max(a, b));
   }
   if (leave < enter) break;
  }
  if (leave >= enter && leave > 0) limit = enter;
 }
 return limit;
}

export function flashlightSight(origin, target, facing, walls) {
 const dx = target.x - origin.x;
 const dy = target.y - origin.y;
 const distance = Math.hypot(dx, dy);
 const forward = dx * facing.x + dy * facing.y;
 if (distance > FLASHLIGHT_RANGE || forward <= 0 || forward < distance * CONE_THRESHOLD) return 'none';
 return stopAtWall(origin, dx / distance, dy / distance, distance, walls) < distance - 1e-6
  ? 'blocked' : 'clear';
}

export function flashlightOutline(origin, facing, walls) {
 const heading = Math.atan2(facing.y, facing.x);
 const angles = Array.from({length: 49}, (_, i) => -HALF_ANGLE + 2 * HALF_ANGLE * i / 48);
 // Extra rays beside each wall corner preserve sharp shadows and narrow door openings.
 const nearby = walls.filter(wall => {
  const dx = Math.max(wall.left - origin.x, 0, origin.x - wall.right);
  const dy = Math.max(wall.top - origin.y, 0, origin.y - wall.bottom);
  return dx * dx + dy * dy <= FLASHLIGHT_RANGE * FLASHLIGHT_RANGE;
 });
 for (const wall of nearby) {
  for (const x of [wall.left, wall.right]) {
   for (const y of [wall.top, wall.bottom]) {
    const offset = Math.atan2(y - origin.y, x - origin.x) - heading;
    const angle = Math.atan2(Math.sin(offset), Math.cos(offset));
    if (Math.abs(angle) < HALF_ANGLE) {
     angles.push(Math.max(-HALF_ANGLE, angle - .00001), angle, Math.min(HALF_ANGLE, angle + .00001));
    }
   }
  }
 }
 return angles.sort((a, b) => a - b).map(offset => {
  const dx = Math.cos(heading + offset);
  const dy = Math.sin(heading + offset);
  const length = stopAtWall(origin, dx, dy, FLASHLIGHT_RANGE, nearby);
  return {x: origin.x + dx * length, y: origin.y + dy * length};
 });
}
