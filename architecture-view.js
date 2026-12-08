import * as THREE from './vendor/three.module.min.js';
import { createModel } from './build-models.js';

const smooth = (value) => value * value * (3 - 2 * value);

export function mountArchitecture(surface, { hero = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.27;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 90);
  scene.add(new THREE.HemisphereLight(0xeef0dc, 0x6a5b49, 2.12));
  const key = new THREE.DirectionalLight(0xffe6bf, 3.25);
  key.position.set(-5.5, 11, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = key.shadow.camera.bottom = -9;
  key.shadow.camera.right = key.shadow.camera.top = 9;
  key.shadow.normalBias = 0.04;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xa8c4c8, 1.65);
  rim.position.set(4, 6, -6);
  scene.add(rim);

  const grid = new THREE.GridHelper(40, 40, 0xb3a387, 0x908772);
  grid.position.y = -0.45;
  grid.material.transparent = true;
  grid.material.opacity = hero ? 0.19 : 0.24;
  scene.add(grid);

  let model;
  let currentType = '';
  let progress = 1;
  let headingOffset = 0;
  let enabled = true;
  let drag;

  function render() {
    if (!enabled || !model) return;
    const { clientWidth: width, clientHeight: height } = surface;
    if (!width || !height) return;
    const aspect = width / height;
    const tall = currentType === 'office' || currentType === 'apartment';
    const viewWidth = hero ? 16.6 : tall ? 16.7 : 17.2;
    const viewHeight = Math.max(tall ? 11.5 : 8.7, viewWidth / aspect);
    camera.top = viewHeight / 2;
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    const heading = (hero ? 0.88 : 0.83) - progress * 0.48 + headingOffset;
    const center = tall ? 2.85 : 1.06;
    camera.position.set(21 * Math.sin(heading), 13.4, 21 * Math.cos(heading));
    camera.lookAt(0, center, 0);
    renderer.render(scene, camera);
  }

  function setProgress(value) {
    progress = value;
    for (const { part, start, end } of model.layers) {
      const fraction = Math.min(1, Math.max(0, (value - start) / (end - start)));
      const position = smooth(fraction);
      part.visible = fraction > 0 || start === 0;
      part.position.set((1 - position) * (start === 0 ? 0 : 2.2), (1 - position) * 3.7, (position - 1) * 0.9);
      part.rotation.y = (1 - position) * 0.24;
      part.scale.setScalar(start === 0 ? 1 : 0.64 + 0.36 * position);
    }
    render();
  }

  function setModel(type, initial = 1) {
    if (type !== currentType) {
      if (model) scene.remove(model.group);
      model = createModel(type);
      currentType = type;
      headingOffset = 0;
      scene.add(model.group);
    }
    setProgress(initial);
  }

  function resize() {
    renderer.setSize(surface.clientWidth, surface.clientHeight, false);
    render();
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    enabled = false;
    surface.classList.remove('has-model');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    enabled = true;
    resize();
    surface.classList.add('has-model');
  });

  function rotate(radians) {
    headingOffset += radians;
    render();
  }

  if (!hero) {
    canvas.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (drag?.id !== event.pointerId) return;
      rotate((drag.x - event.clientX) * 0.011);
      drag.x = event.clientX;
    });
    canvas.addEventListener('lostpointercapture', () => { drag = undefined; });
  }

  surface.append(canvas);
  setModel('house');
  resize();
  surface.classList.add('has-model');
  new ResizeObserver(resize).observe(surface);
  return { setModel, setProgress, rotate };
}
