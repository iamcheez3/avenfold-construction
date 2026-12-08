import * as THREE from './vendor/three.module.min.js';

const material = (color, roughness = 0.75, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const palette = {
  base: material(0x333830), stone: material(0xa39984), concrete: material(0xbdb39e),
  plaster: material(0xf4e2bf), oak: material(0x99704d), oakLight: material(0xbc9667),
  dark: material(0x383a33), bronze: material(0x8d724f, 0.43, 0.3),
  window: material(0x446568, 0.27, 0.36), water: material(0x3e7675, 0.2, 0.25),
  grass: material(0x657050), leaf: material(0x7f8857), cloth: material(0xe1ccaa),
  glow: new THREE.MeshStandardMaterial({ color: 0xe5ba79, emissive: 0x644020, emissiveIntensity: 1.2 })
};
const cube = new THREE.BoxGeometry(1, 1, 1);
const trunk = new THREE.CylinderGeometry(0.045, 0.1, 1, 7);
const foliage = new THREE.IcosahedronGeometry(1, 2);

function mesh(parent, geometry, finish, size, position) {
  const part = new THREE.Mesh(geometry, palette[finish]);
  part.scale.set(...size);
  part.position.set(...position);
  part.castShadow = true;
  part.receiveShadow = true;
  parent.add(part);
  return part;
}

function box(parent, finish, w, h, d, x, y, z) {
  return mesh(parent, cube, finish, [w, h, d], [x, y, z]);
}

function platform(parent, width, depth) {
  box(parent, 'base', width + 0.16, 0.22, depth + 0.16, 0, -0.3, 0);
  box(parent, 'stone', width, 0.22, depth, 0, -0.105, 0);
}

function tree(parent, x, z, size) {
  mesh(parent, trunk, 'oak', [size, size * 1.4, size], [x, size * 0.7, z]);
  for (const [dx, dy, dz, scale] of [[0, 1.63, 0, 0.58], [0.32, 1.35, 0.16, 0.44], [-0.3, 1.29, -0.17, 0.46]]) {
    mesh(parent, foliage, dx === 0 ? 'leaf' : 'grass',
      [size * scale, size * scale * 0.74, size * scale * 0.86],
      [x + dx * size, dy * size, z + dz * size]);
  }
}

function glazedBay(parent, x, y, z, w, h, finish = 'window') {
  box(parent, finish, w - 0.035, h - 0.035, 0.07, x, y, z);
  box(parent, 'dark', 0.065, h, 0.095, x - w / 2, y, z + 0.025);
  box(parent, 'dark', w, 0.065, 0.095, x, y - h / 2, z + 0.025);
}

function house(add) {
  const plot = add(0, 0.18);
  platform(plot, 12.3, 8.6);
  box(plot, 'grass', 2.4, 0.08, 6.6, -4.73, 0.04, 0.1);
  box(plot, 'grass', 2.55, 0.08, 2.5, 4.2, 0.04, -2.58);
  box(plot, 'concrete', 9.2, 0.26, 5.08, 0.2, 0.16, -0.75);
  box(plot, 'dark', 4.36, 0.075, 1.58, 2.4, 0.035, 2.69);

  const frame = add(0.14, 0.37);
  for (const z of [-2.83, 1.35]) {
    for (let x = -4; x <= 4.5; x += 0.61) box(frame, 'oak', 0.105, 2.5, 0.11, x, 1.55, z);
    box(frame, 'oakLight', 8.8, 0.15, 0.17, 0.18, 2.83, z);
  }
  for (let x = -3.9; x < 4.5; x += 0.66) box(frame, 'oakLight', 0.11, 0.19, 4.52, x, 2.92, -0.74);

  const shell = add(0.36, 0.69);
  box(shell, 'plaster', 8.84, 2.47, 0.19, 0.18, 1.52, -2.9);
  box(shell, 'stone', 0.36, 2.5, 4.43, -4.13, 1.55, -0.79);
  box(shell, 'oak', 0.19, 2.54, 4.5, 4.48, 1.55, -0.75);
  box(shell, 'stone', 2.55, 2.52, 0.29, -2.69, 1.55, 1.46);
  for (let row = 0; row < 8; row++) {
    box(shell, 'concrete', 2.48, 0.028, 0.031, -2.69, 0.39 + row * 0.31, 1.616);
  }
  for (let i = 0; i < 6; i++) glazedBay(shell, -0.86 + i * 0.96, 1.56, 1.48, 0.96, 2.48, i === 2 || i === 3 ? 'glow' : 'window');
  box(shell, 'dark', 0.08, 2.5, 0.1, 4.42, 1.56, 1.5);
  const roof = add(0.55, 0.81);
  box(roof, 'dark', 10.05, 0.28, 5.47, 0.25, 3.02, -0.78);
  box(roof, 'oak', 9.9, 0.125, 5.35, 0.25, 2.85, -0.78);
  box(roof, 'plaster', 4.07, 0.21, 3.28, -1.56, 3.26, -1.19);
  box(roof, 'dark', 4.22, 0.09, 3.41, -1.56, 3.41, -1.19);

  const landscape = add(0.73, 0.98);
  box(landscape, 'water', 4.17, 0.04, 1.42, 2.4, 0.09, 2.69);
  for (let i = 0; i < 9; i++) box(landscape, 'oakLight', 0.095, 0.035, 1.51, -0.25 - i * 0.165, 0.3, 2.66);
  tree(landscape, -5.05, -1.65, 1.18);
  tree(landscape, 4.66, -2.8, 0.98);
  tree(landscape, -4.82, 2.1, 0.78);
}

function renovation(add) {
  const floor = add(0, 0.21);
  platform(floor, 10.4, 8.5);
  box(floor, 'concrete', 8.8, 0.2, 6.65, 0, 0.12, -0.13);
  const studs = add(0.13, 0.39);
  for (let i = 0; i < 14; i++) box(studs, 'oak', 0.1, 3.3, 0.11, -4.18 + i * 0.64, 1.84, -3.38);
  for (let i = 0; i < 10; i++) box(studs, 'oak', 0.11, 3.3, 0.1, -4.28, 1.84, -3.06 + i * 0.66);
  box(studs, 'oakLight', 8.55, 0.15, 0.21, 0, 3.52, -3.38);
  box(studs, 'oakLight', 0.19, 0.15, 6.46, -4.28, 3.52, -0.09);

  const finishes = add(0.39, 0.72);
  box(finishes, 'plaster', 8.6, 3.42, 0.19, 0, 1.92, -3.35);
  box(finishes, 'plaster', 0.18, 3.42, 6.58, -4.29, 1.92, -0.08);
  for (let i = 0; i < 24; i++) {
    box(finishes, i % 5 === 1 ? 'oakLight' : 'oak', 0.345, 0.07, 6.43, -4.05 + i * 0.352, 0.24, -0.08);
  }
  box(finishes, 'stone', 2.4, 3.4, 0.4, 0.53, 1.94, -3.04);
  box(finishes, 'dark', 1.31, 0.62, 0.07, 0.53, 0.97, -2.814);
  box(finishes, 'glow', 1.08, 0.12, 0.08, 0.53, 0.71, -2.79);
  for (const x of [-2.5, 2.98]) {
    box(finishes, 'oak', 1.95, 0.68, 0.81, x, 0.61, -2.82);
    for (let y = 1.37; y <= 3.3; y += 0.59) box(finishes, 'oakLight', 1.94, 0.085, 0.45, x, y, -3.05);
  }
  const furniture = add(0.68, 0.98);
  box(furniture, 'cloth', 5.55, 0.035, 3.9, 0.25, 0.288, 0.65);
  box(furniture, 'cloth', 4.05, 0.48, 1.18, 0.28, 0.57, 1.73);
  box(furniture, 'cloth', 4.05, 0.7, 0.27, 0.28, 0.81, 2.2);
  for (const x of [-1.68, 2.24]) box(furniture, 'cloth', 0.28, 0.69, 1.12, x, 0.79, 1.73);
  for (const x of [-1.01, 0.28, 1.57]) box(furniture, 'plaster', 1.23, 0.15, 0.8, x, 0.87, 1.6);
  box(furniture, 'stone', 1.65, 0.19, 1.07, 0.4, 0.78, -0.25);
  box(furniture, 'dark', 0.86, 0.45, 0.57, 0.4, 0.49, -0.25);
  box(furniture, 'concrete', 0.61, 0.51, 0.61, 3.48, 0.52, -0.9);
  tree(furniture, 3.48, -0.9, 0.7);
}

function multistory(add, residential) {
  const floors = residential ? 6 : 4;
  const level = residential ? 1.08 : 1.25;
  const width = residential ? 6.3 : 8.5;
  const depth = 4.55;
  const plinth = add(0, 0.26);
  platform(plinth, width + 3.45, 8.5);
  box(plinth, 'concrete', width + 0.5, 0.27, depth + 0.46, 0, 0.13, -0.25);
  box(plinth, 'grass', width + 1.55, 0.07, 0.92, 0, 0.04, 3.23);
  box(plinth, 'concrete', 1.6, 0.105, 1.21, 0, 0.06, 2.89);

  for (let floor = 0; floor < floors; floor++) {
    const y = 0.27 + floor * level;
    const step = floor / floors;
    const slab = add(0.12 + 0.27 * step, 0.37 + 0.27 * step);
    box(slab, 'concrete', width + 0.26, 0.16, depth + 0.27, 0, y + level, -0.25);
    for (const x of [-width / 2, 0, width / 2]) {
      for (const z of [-2.45, 1.92]) box(slab, 'concrete', 0.19, level, 0.2, x, y + level / 2, z);
    }
    const facade = add(0.42 + 0.28 * step, 0.7 + 0.28 * step);
    box(facade, residential ? 'plaster' : 'dark', width, level - 0.1, 0.2, 0, y + level / 2, -2.52);
    for (const side of [-1, 1]) {
      for (let bay = 0; bay < 5; bay++) {
        const z = -1.98 + bay * 0.87;
        box(facade, 'window', 0.07, level - 0.15, 0.83, side * (width / 2 + 0.07), y + level / 2, z);
        box(facade, residential ? 'plaster' : 'bronze', 0.11, level - 0.11, 0.07, side * (width / 2 + 0.12), y + level / 2, z - 0.43);
      }
    }
    const bays = residential ? 6 : 10;
    for (let bay = 0; bay < bays; bay++) {
      const x = -width / 2 + (bay + 0.5) * width / bays;
      const finish = (floor * 3 + bay) % 8 === 3 ? 'glow' : 'window';
      glazedBay(facade, x, y + level / 2, 2.045, width / bays, level - 0.11, finish);
    }
    if (residential && floor > 0) {
      for (const x of [-1.74, 1.74]) {
        box(facade, 'plaster', 2.78, 0.12, 0.91, x, y + 0.05, 2.46);
        box(facade, 'window', 2.72, 0.3, 0.075, x, y + 0.25, 2.89);
        box(facade, 'bronze', 2.76, 0.045, 0.07, x, y + 0.42, 2.9);
      }
    }
  }
  const roof = add(0.75, 0.98);
  const top = 0.27 + floors * level;
  box(roof, residential ? 'plaster' : 'dark', width + 0.45, 0.18, depth + 0.46, 0, top + 0.12, -0.25);
  box(roof, residential ? 'grass' : 'stone', 3.15, 0.13, 1.44, 0.3, top + 0.27, -0.68);
  tree(roof, -width / 2 - 0.85, 2.95, 1.13);
  tree(roof, width / 2 + 0.69, 3.06, 0.83);
}

export function createModel(type) {
  const group = new THREE.Group();
  const layers = [];
  function add(start, end) {
    const part = new THREE.Group();
    group.add(part);
    layers.push({ part, start, end });
    return part;
  }
  if (type === 'house') house(add);
  if (type === 'renovation') renovation(add);
  if (type === 'office') multistory(add, false);
  if (type === 'apartment') multistory(add, true);
  return { group, layers };
}
