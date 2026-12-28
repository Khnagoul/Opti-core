import * as THREE from 'three';
import type { CombatEvent, EnemyState } from '../domain/types';

export type ScenePhase = 'forge' | 'combat' | 'reward' | 'gameover';

interface Projectile {
  mesh: THREE.Mesh;
  from: THREE.Vector3;
  to: THREE.Vector3;
  life: number;
  duration: number;
  color: number;
}

interface Particle {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
}

function disposeObject(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) {
      return;
    }
    geometries.add(child.geometry);
    const childMaterials = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of childMaterials) {
      materials.add(material);
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
}

export class ArenaScene {
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly clock = new THREE.Clock();
  private readonly hero = new THREE.Group();
  private readonly enemy = new THREE.Group();
  private readonly crystals = new THREE.Group();
  private readonly shield: THREE.Mesh;
  private readonly projectiles: Projectile[] = [];
  private readonly particles: Particle[] = [];
  private readonly resizeObserver: ResizeObserver;
  private readonly gradientMap: THREE.DataTexture;
  private animationFrame = 0;
  private shieldTime = 0;

  constructor(container: HTMLElement) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.domElement.className = 'arena-canvas';
    this.renderer.domElement.setAttribute('aria-label', 'Arène 3D en cell shading');
    container.prepend(this.renderer.domElement);

    this.scene.background = new THREE.Color(0x090b16);
    this.scene.fog = new THREE.Fog(0x090b16, 13, 28);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    this.camera.position.set(8, 6.4, 11);
    this.camera.lookAt(0, 1.1, 0);

    this.gradientMap = new THREE.DataTexture(
      new Uint8Array([55, 55, 55, 255, 145, 145, 145, 255, 255, 255, 255, 255]),
      3,
      1,
      THREE.RGBAFormat,
    );
    this.gradientMap.minFilter = THREE.NearestFilter;
    this.gradientMap.magFilter = THREE.NearestFilter;
    this.gradientMap.generateMipmaps = false;
    this.gradientMap.needsUpdate = true;

    this.addLights();
    this.addArena();
    this.buildHero();
    this.shield = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 18, 12),
      new THREE.MeshBasicMaterial({ color: 0x55d9ff, wireframe: true, transparent: true, opacity: 0.32 }),
    );
    this.shield.position.y = 1.3;
    this.shield.visible = false;
    this.hero.add(this.shield);
    this.scene.add(this.hero, this.enemy);
    this.hero.position.x = -2.2;
    this.enemy.position.x = 2.2;

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
    this.animate();
  }

  private toonMaterial(color: number): THREE.MeshToonMaterial {
    return new THREE.MeshToonMaterial({ color, gradientMap: this.gradientMap });
  }

  private outlined(geometry: THREE.BufferGeometry, color: number, outlineScale = 1.06): THREE.Group {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(geometry, this.toonMaterial(color));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const outline = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({ color: 0x04050a, side: THREE.BackSide }),
    );
    outline.scale.setScalar(outlineScale);
    group.add(mesh, outline);
    return group;
  }

  private addLights(): void {
    const hemisphere = new THREE.HemisphereLight(0xb8c7ff, 0x11152a, 2.1);
    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(4, 8, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -7;
    key.shadow.camera.right = 7;
    key.shadow.camera.top = 7;
    key.shadow.camera.bottom = -7;
    const rim = new THREE.DirectionalLight(0x9b7bff, 2.2);
    rim.position.set(-5, 3, -4);
    this.scene.add(hemisphere, key, rim);
  }

  private addArena(): void {
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.8, 0.35, 64), this.toonMaterial(0x18213b));
    floor.position.y = -0.2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(9, 18, 0x36516e, 0x1b2740);
    grid.position.y = 0.01;
    const gridMaterial = grid.material as THREE.Material;
    gridMaterial.transparent = true;
    gridMaterial.opacity = 0.42;
    this.scene.add(grid);

    for (const [radius, color] of [[4.15, 0x70f6d2], [3.25, 0x9b7bff]] as [number, number][]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.035, 8, 96),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 }),
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.04;
      this.scene.add(ring);
    }

    for (let index = 0; index < 9; index += 1) {
      const angle = (index / 9) * Math.PI * 2;
      const crystal = this.outlined(new THREE.OctahedronGeometry(0.22 + (index % 3) * 0.07), index % 2 ? 0x9b7bff : 0x55d9ff);
      crystal.position.set(Math.cos(angle) * 4.45, 0.45, Math.sin(angle) * 4.45);
      crystal.userData.offset = angle;
      this.crystals.add(crystal);
    }
    this.scene.add(this.crystals);

    const positions = new Float32Array(90 * 3);
    for (let index = 0; index < 90; index += 1) {
      positions[index * 3] = Math.sin(index * 12.37) * 8;
      positions[index * 3 + 1] = 0.5 + (index % 9) * 0.55;
      positions[index * 3 + 2] = Math.cos(index * 7.91) * 8;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const stars = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({ color: 0x8fa8ff, size: 0.045, transparent: true, opacity: 0.65 }),
    );
    stars.name = 'stars';
    this.scene.add(stars);
  }

  private buildHero(): void {
    const body = this.outlined(new THREE.CapsuleGeometry(0.48, 0.85, 6, 12), 0x45e6c0);
    body.position.y = 1.25;
    const head = this.outlined(new THREE.SphereGeometry(0.42, 16, 12), 0xf2f6ff);
    head.position.y = 2.25;
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.16, 0.12),
      new THREE.MeshBasicMaterial({ color: 0x11182a }),
    );
    visor.position.set(0, 2.28, 0.36);
    const sword = this.outlined(new THREE.BoxGeometry(0.12, 1.25, 0.18), 0xffd166, 1.12);
    sword.position.set(0.72, 1.35, 0);
    sword.rotation.z = -0.35;
    this.hero.add(body, head, visor, sword);
  }

  private clearEnemy(): void {
    for (const child of [...this.enemy.children]) {
      this.enemy.remove(child);
      disposeObject(child);
    }
  }

  private buildEnemy(state: EnemyState): void {
    this.clearEnemy();
    if (state.kind === 'slime') {
      const body = this.outlined(new THREE.SphereGeometry(0.88, 18, 12), state.color, 1.08);
      body.scale.y = 0.78;
      body.position.y = 0.72;
      this.enemy.add(body);
      for (const x of [-0.25, 0.25]) {
        const eye = new THREE.Mesh(
          new THREE.SphereGeometry(0.09, 10, 8),
          new THREE.MeshBasicMaterial({ color: 0x090b16 }),
        );
        eye.position.set(x, 0.9, 0.72);
        this.enemy.add(eye);
      }
    } else if (state.kind === 'golem') {
      const body = this.outlined(new THREE.BoxGeometry(1.2, 1.35, 0.8), state.color, 1.08);
      body.position.y = 1.05;
      const head = this.outlined(new THREE.BoxGeometry(0.75, 0.65, 0.7), state.color, 1.1);
      head.position.y = 2.05;
      this.enemy.add(body, head);
      for (const x of [-0.85, 0.85]) {
        const arm = this.outlined(new THREE.BoxGeometry(0.38, 1.25, 0.45), state.color, 1.1);
        arm.position.set(x, 1.1, 0);
        arm.rotation.z = x > 0 ? -0.18 : 0.18;
        this.enemy.add(arm);
      }
    } else if (state.kind === 'wraith') {
      const body = this.outlined(new THREE.ConeGeometry(0.78, 1.8, 7), state.color, 1.08);
      body.position.y = 1;
      const head = this.outlined(new THREE.SphereGeometry(0.36, 14, 10), 0xe8ecff);
      head.position.y = 2.05;
      this.enemy.add(body, head);
    } else {
      const body = this.outlined(new THREE.IcosahedronGeometry(1.05, 0), state.color, 1.09);
      body.position.y = 1.35;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.4, 0.07, 8, 40),
        new THREE.MeshBasicMaterial({ color: 0xff7ad9 }),
      );
      ring.position.y = 1.35;
      ring.rotation.x = Math.PI / 2.8;
      this.enemy.add(body, ring);
    }
    this.enemy.scale.setScalar(1);
    this.enemy.visible = true;
  }

  setFloor(floor: number, state: EnemyState): void {
    this.buildEnemy(state);
    this.enemy.name = state.name;
    this.enemy.userData.floor = floor;
    this.hero.rotation.z = 0;
  }

  setPhase(phase: ScenePhase): void {
    this.enemy.visible = phase !== 'reward';
    this.enemy.scale.setScalar(1);
    this.hero.rotation.z = phase === 'gameover' ? -1.15 : 0;
    if (phase !== 'combat') {
      this.shield.visible = false;
    }
  }

  private triggerLunge(object: THREE.Object3D): void {
    object.userData.actionTime = 0.35;
  }

  private spawnProjectile(color: number, strong: boolean): void {
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(strong ? 0.24 : 0.13),
      new THREE.MeshBasicMaterial({ color }),
    );
    const from = this.hero.position.clone().add(new THREE.Vector3(0.4, 1.5, 0));
    const to = this.enemy.position.clone().add(new THREE.Vector3(0, 1.2, 0));
    mesh.position.copy(from);
    this.scene.add(mesh);
    this.projectiles.push({ mesh, from, to, life: 0, duration: strong ? 0.5 : 0.36, color });
  }

  private spawnBurst(position: THREE.Vector3, color: number, count: number): void {
    for (let index = 0; index < count; index += 1) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.07, 0.07),
        new THREE.MeshBasicMaterial({ color, transparent: true }),
      );
      mesh.position.copy(position);
      const angle = (index / count) * Math.PI * 2;
      const velocity = new THREE.Vector3(Math.cos(angle) * 1.8, 1.2 + (index % 4) * 0.35, Math.sin(angle) * 1.8);
      this.scene.add(mesh);
      this.particles.push({ mesh, velocity, life: 0.65, maxLife: 0.65 });
    }
  }

  playEvents(events: CombatEvent[]): void {
    for (const event of events) {
      if (event.type === 'player-attack' || event.type === 'spell') {
        this.triggerLunge(this.hero);
        const color = event.spellId === 'nova' || event.spellId === 'singularite' ? 0xff7ad9 : 0x70f6d2;
        this.spawnProjectile(color, event.type === 'spell');
      } else if (event.type === 'enemy-attack') {
        this.triggerLunge(this.enemy);
        this.spawnBurst(this.hero.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xff7a90, 7);
      } else if (event.type === 'heal') {
        this.spawnBurst(this.hero.position.clone().add(new THREE.Vector3(0, 1.1, 0)), 0x70f6d2, 12);
      } else if (event.type === 'shield') {
        this.shield.visible = true;
        this.shieldTime = 1.2;
      } else if (event.type === 'victory') {
        this.spawnBurst(this.enemy.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xffc857, 24);
      }
    }
  }

  private actionOffset(object: THREE.Object3D, delta: number): number {
    const duration = 0.35;
    const remaining = Math.max(0, Number(object.userData.actionTime ?? 0) - delta);
    object.userData.actionTime = remaining;
    return remaining > 0 ? Math.sin((1 - remaining / duration) * Math.PI) * 0.85 : 0;
  }

  private removeProjectile(index: number): void {
    const projectile = this.projectiles[index];
    this.scene.remove(projectile.mesh);
    disposeObject(projectile.mesh);
    this.projectiles.splice(index, 1);
  }

  private animate(): void {
    this.animationFrame = requestAnimationFrame(() => this.animate());
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const time = this.clock.elapsedTime;
    this.hero.position.x = -2.2 + this.actionOffset(this.hero, delta);
    this.hero.position.y = Math.sin(time * 2.2) * 0.06;
    this.enemy.position.x = 2.2 - this.actionOffset(this.enemy, delta);
    this.enemy.position.y = Math.sin(time * 1.8 + 1) * 0.08;
    this.enemy.rotation.y += delta * 0.35;

    for (const crystal of this.crystals.children) {
      crystal.rotation.y += delta * 0.8;
      crystal.position.y = 0.45 + Math.sin(time * 1.7 + Number(crystal.userData.offset)) * 0.12;
    }
    const stars = this.scene.getObjectByName('stars');
    if (stars) {
      stars.rotation.y += delta * 0.018;
    }

    if (this.shieldTime > 0) {
      this.shieldTime -= delta;
      this.shield.rotation.y += delta * 1.8;
      this.shield.visible = this.shieldTime > 0;
    }

    for (let index = this.projectiles.length - 1; index >= 0; index -= 1) {
      const projectile = this.projectiles[index];
      projectile.life += delta;
      const progress = Math.min(1, projectile.life / projectile.duration);
      projectile.mesh.position.lerpVectors(projectile.from, projectile.to, progress);
      projectile.mesh.position.y += Math.sin(progress * Math.PI) * 1.1;
      projectile.mesh.rotation.x += delta * 8;
      projectile.mesh.rotation.y += delta * 10;
      if (progress >= 1) {
        this.spawnBurst(projectile.to, projectile.color, 9);
        this.removeProjectile(index);
      }
    }

    for (let index = this.particles.length - 1; index >= 0; index -= 1) {
      const particle = this.particles[index];
      particle.life -= delta;
      particle.velocity.y -= delta * 2.8;
      particle.mesh.position.addScaledVector(particle.velocity, delta);
      particle.mesh.rotation.x += delta * 5;
      const material = particle.mesh.material as THREE.MeshBasicMaterial;
      material.opacity = Math.max(0, particle.life / particle.maxLife);
      if (particle.life <= 0) {
        this.scene.remove(particle.mesh);
        disposeObject(particle.mesh);
        this.particles.splice(index, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  private resize(): void {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  dispose(): void {
    cancelAnimationFrame(this.animationFrame);
    this.resizeObserver.disconnect();
    disposeObject(this.scene);
    this.gradientMap.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
