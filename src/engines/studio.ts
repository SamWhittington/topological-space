/** Things in space, seen from outside: a camera that goes round them, soft light, and a glow on what is bright. */
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { pass, vec3 } from 'three/tsl';
import {
  BoxGeometry,
  Color,
  HalfFloatType,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  RenderPipeline,
  type Ray,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  type WebGPURenderer,
} from 'three/webgpu';
import { develop, Easel, renderer } from './easel';
import type { Labels } from './labels';

export interface Model {
  scene: Scene;
  /** Where the camera stands at first, and what it looks at. */
  from: [number, number, number];
  at?: [number, number, number];
  /** Degrees, upwards. */
  field?: number;
  /** How near and how far the camera may go. */
  reach?: [number, number];
  /** How much what is brighter than white glows. */
  glow?: number;
  /** Whether the camera goes round by itself until it is touched. */
  turns?: boolean;
  advance(seconds: number): boolean;
  /** A click, as a ray into the scene. */
  tap?(ray: Ray): void;
  /** Whether the pointer takes hold of something; while it does, the camera rests. */
  grab?(ray: Ray): boolean;
  drag?(ray: Ray): void;
  labels?: Labels;
}

/** A dark room with soft boxes of light: warm from the side, cool from above and behind. */
function room(made: WebGPURenderer) {
  const scene = new Scene();
  const box = (
    colour: number,
    power: number,
    at: [number, number, number],
    size: [number, number, number],
  ) => {
    const panel = new Mesh(
      new BoxGeometry(...size),
      new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(power) }),
    );
    panel.position.set(...at);
    scene.add(panel);
  };
  scene.background = new Color(0.012, 0.015, 0.03);
  box(0xffd2a0, 9, [-7, 2, 3], [0.2, 6, 5]);
  box(0xa8ccff, 7, [2, 8, -1], [7, 0.2, 4]);
  box(0xc8d8ff, 5, [7, 1, -4], [0.2, 7, 2]);
  box(0xffffff, 6, [1, 3, 9], [3, 1.4, 0.2]);
  box(0x6040ff, 0.9, [0, -7, 0], [6, 0.2, 6]);
  return new PMREMGenerator(made).fromScene(scene, 0.02, 0.1, 100, { size: 512 }).texture;
}

/** Width to height of a window, below which the picture is fitted by its width. */
const NARROW = 1.12;
/** After a drag the camera loses its speed at this rate, per second. */
const GLIDE = 3;

export async function studio(host: HTMLElement, model: Model): Promise<Easel> {
  const made = await renderer();
  const {
    scene,
    from,
    at = [0, 0, 0],
    field = 36,
    reach = [1.2, 12],
    glow = 0.35,
    turns = false,
  } = model;
  scene.environment = room(made);
  const camera = new PerspectiveCamera(field, 1, 0.01, 100);
  camera.position.set(...from);

  const controls = new OrbitControls(camera, made.domElement);
  // Beside the panels of a wide window things stand a little to the left; in a tall one they belong in the middle.
  const tall = host.clientWidth < host.clientHeight;
  controls.target = new Vector3(tall ? 0 : at[0], at[1], at[2]);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.autoRotate = turns && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.autoRotateSpeed = 0.9;
  [controls.minDistance, controls.maxDistance] = reach;
  controls.addEventListener('start', () => {
    controls.autoRotate = false;
  });
  // At their nearest the controls take the rounding of the last digit for a movement, time and again.
  const last = camera.position.clone();
  let moved = false;
  // This wakes the picture as well when a drag goes on after a pause in which it has come to rest.
  controls.addEventListener('change', () => {
    if (camera.position.distanceToSquared(last) < 1e-12) return;
    last.copy(camera.position);
    moved = true;
    easel.wake();
  });
  made.domElement.addEventListener('wheel', () => easel.wake(), { passive: true });

  const rayOf = (e: MouseEvent) => {
    const { left, top, width, height } = made.domElement.getBoundingClientRect();
    const at = [((e.clientX - left) / width) * 2 - 1, 1 - ((e.clientY - top) / height) * 2];
    const caster = new Raycaster();
    caster.setFromCamera(new Vector2(...at), camera);
    return caster.ray;
  };
  let pressed = [0, 0];
  const canvas = made.domElement;
  // Before the controls hear of it.
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      pressed = [e.clientX, e.clientY];
      if (!model.grab?.(rayOf(e))) return;
      controls.enabled = false;
      canvas.setPointerCapture(e.pointerId);
    },
    { capture: true },
  );
  canvas.addEventListener('pointermove', (e) => {
    if (controls.enabled) return;
    model.drag?.(rayOf(e));
    easel.wake();
  });
  for (const type of ['pointerup', 'pointercancel'] as const)
    canvas.addEventListener(type, () => {
      controls.enabled = true;
    });
  canvas.addEventListener('click', (e) => {
    // A drag ends in a click too.
    if (Math.hypot(e.clientX - pressed[0], e.clientY - pressed[1]) > 5) return;
    model.tap?.(rayOf(e));
  });

  const seen = pass(scene, camera, { samples: 4, type: HalfFloatType });
  const light = seen.getTextureNode();
  const pipeline = new RenderPipeline(made);
  pipeline.outputColorTransform = false;
  pipeline.outputNode = develop(vec3(light.rgb.add(bloom(light, glow, 0.6, 1).rgb)));

  /** In a tall window the width of the picture stays in view, and the panels below it get room. */
  const fit = (aspect: number) => {
    const wide = Math.tan((field * Math.PI) / 360) * Math.max(1, NARROW / aspect);
    camera.fov = (Math.atan(wide) * 360) / Math.PI;
    camera.aspect = aspect;
    if (aspect < 1) camera.setViewOffset(aspect, 1, 0, 0.21, aspect, 1);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };

  const easel = new Easel(host, made, {
    samples: 1,
    advance(seconds) {
      // By time and not by frames, or else a slow machine would take minutes to come to rest.
      const passed = seconds || 1 / 60;
      controls.dampingFactor = 1 - Math.exp(-GLIDE * passed);
      controls.update(passed);
      const went = moved;
      moved = false;
      return model.advance(seconds) || went || controls.autoRotate;
    },
    paint(width, height, _, scale) {
      fit(width / height);
      seen.setResolutionScale(scale);
      pipeline.render();
      model.labels?.place(camera);
    },
    dispose() {
      controls.dispose();
      model.labels?.dispose();
      pipeline.dispose();
    },
  });
  return easel;
}
