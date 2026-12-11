import * as THREE from 'three';
import { ATMOSPHERES } from '../data/chapters.js';
import { createCloudTexture } from '../textures/proceduralTextures.js';

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uStarOpacity;
  uniform float uTime;

  varying vec3 vWorldPosition;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y, 0.0, 1.0);

    vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
    col = mix(col, uTopColor, smoothstep(0.24, 0.85, h));

    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float halo = pow(sunDot, 14.0) * 0.28 + pow(sunDot, 96.0) * 0.45;
    float disc = smoothstep(0.9985, 0.9994, sunDot) * 1.3;
    col += uSunColor * (halo + disc);

    if (uStarOpacity > 0.01 && h > 0.05) {
      vec3 starCell = floor(dir * 260.0);
      float n = hash(starCell);
      if (n > 0.992) {
        float twinkle = 0.65 + 0.35 * sin(uTime * 2.4 + n * 100.0);
        float horizonFade = smoothstep(0.05, 0.35, h);
        col += vec3(0.92, 0.95, 1.0) * twinkle * horizonFade * uStarOpacity;
      }
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export class SkyAtmosphere {
  constructor(scene, renderer, tajWorld) {
    this.scene = scene;
    this.renderer = renderer;
    this.tajWorld = tajWorld;
    this.pmremGenerator = new THREE.PMREMGenerator(renderer);
    this.pmremGenerator.compileEquirectangularShader();
    this.currentEnvTarget = null;

    this.currentPreset = ATMOSPHERES.noon;
    this.targetPreset = ATMOSPHERES.noon;
    this.blend = 1.0;

    // Sky Dome
    this.skyUniforms = {
      uTopColor: { value: new THREE.Color(this.currentPreset.skyTop) },
      uMidColor: { value: new THREE.Color(this.currentPreset.skyMid) },
      uHorizonColor: { value: new THREE.Color(this.currentPreset.skyHorizon) },
      uSunDir: { value: new THREE.Vector3(...this.currentPreset.sunPos).normalize() },
      uSunColor: { value: new THREE.Color(this.currentPreset.sunColor) },
      uStarOpacity: { value: this.currentPreset.starOpacity },
      uTime: { value: 0 }
    };

    this.skyMesh = new THREE.Mesh(
      new THREE.SphereGeometry(440, 40, 24),
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERTEX_SHADER,
        fragmentShader: SKY_FRAGMENT_SHADER,
        uniforms: this.skyUniforms,
        side: THREE.BackSide,
        depthWrite: false
      })
    );
    scene.add(this.skyMesh);

    // Cumulus Cloud Layer behind & around the Taj Mahal (matching reference sky)
    const cloudTex = createCloudTexture();
    this.cloudMat = new THREE.SpriteMaterial({
      map: cloudTex,
      color: new THREE.Color(this.currentPreset.cloudColor),
      transparent: true,
      opacity: this.currentPreset.cloudOpacity,
      depthWrite: false,
      fog: false
    });

    this.clouds = [];
    const cloudSpecs = [
      // Large cumulus banks behind the left & right flanks + high left puff
      { x: -115, y: 125, z: -260, sx: 145, sy: 68, speed: 0.45 },
      { x: -175, y: 55, z: -280, sx: 170, sy: 82, speed: 0.35 },
      { x: -92, y: 48, z: -245, sx: 135, sy: 68, speed: 0.4 },
      { x: -34, y: 36, z: -255, sx: 110, sy: 54, speed: 0.32 },
      { x: 118, y: 42, z: -260, sx: 155, sy: 74, speed: 0.38 },
      { x: 195, y: 52, z: -275, sx: 165, sy: 76, speed: 0.3 },
      { x: 52, y: 112, z: -290, sx: 95, sy: 44, speed: 0.48 },
      // Side & rear clouds for 360° Free Explore
      { x: -240, y: 65, z: -40, sx: 160, sy: 72, speed: 0.3 },
      { x: 245, y: 62, z: -25, sx: 160, sy: 72, speed: 0.34 },
      { x: -85, y: 74, z: 280, sx: 155, sy: 70, speed: 0.35 },
      { x: 95, y: 68, z: 290, sx: 155, sy: 70, speed: 0.32 }
    ];

    cloudSpecs.forEach((c) => {
      const sprite = new THREE.Sprite(this.cloudMat);
      sprite.position.set(c.x, c.y, c.z);
      sprite.scale.set(c.sx, c.sy, 1);
      scene.add(sprite);
      this.clouds.push({ sprite, baseX: c.x, speed: c.speed });
    });

    // Fog
    this.fog = new THREE.FogExp2(this.currentPreset.fogColor, this.currentPreset.fogDensity);
    scene.fog = this.fog;

    // Lights
    this.sunLight = new THREE.DirectionalLight(
      this.currentPreset.sunColor,
      this.currentPreset.sunIntensity
    );
    this.sunLight.position.set(...this.currentPreset.sunPos);
    this.sunLight.target.position.set(0, 14, -10);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 340;
    this.sunLight.shadow.camera.left = -105;
    this.sunLight.shadow.camera.right = 105;
    this.sunLight.shadow.camera.top = 90;
    this.sunLight.shadow.camera.bottom = -65;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.03;
    scene.add(this.sunLight);
    scene.add(this.sunLight.target);

    this.ambientLight = new THREE.AmbientLight(
      this.currentPreset.ambientColor,
      this.currentPreset.ambientIntensity
    );
    scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(
      this.currentPreset.hemiSky,
      this.currentPreset.hemiGround,
      this.currentPreset.hemiIntensity
    );
    scene.add(this.hemiLight);

    // Subtle warm bounce light from sandstone terrace onto marble plinth
    this.bounceLight = new THREE.DirectionalLight('#d9cab8', 0.28);
    this.bounceLight.position.set(45, -18, 55);
    scene.add(this.bounceLight);

    // Soft circular particle texture for subtle garden dust motes
    const moteCanvas = document.createElement('canvas');
    moteCanvas.width = 32;
    moteCanvas.height = 32;
    const mCtx = moteCanvas.getContext('2d');
    const mGrad = mCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
    mGrad.addColorStop(0, 'rgba(255,245,220,1)');
    mGrad.addColorStop(1, 'rgba(255,245,220,0)');
    mCtx.fillStyle = mGrad;
    mCtx.fillRect(0, 0, 32, 32);

    const dustCount = 110;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 90;
      dustPos[i * 3 + 1] = 1.2 + Math.random() * 10;
      dustPos[i * 3 + 2] = -20 + Math.random() * 135;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    this.dustMat = new THREE.PointsMaterial({
      color: '#fff3db',
      map: new THREE.CanvasTexture(moteCanvas),
      size: 0.4,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    });
    this.dustPoints = new THREE.Points(dustGeo, this.dustMat);
    scene.add(this.dustPoints);

    this.updateEnvironmentMap();
  }

  setPreset(presetKey) {
    const preset = ATMOSPHERES[presetKey];
    if (!preset || preset === this.targetPreset) return;
    this.fromState = this.captureState();
    this.targetPreset = preset;
    this.blend = 0;
  }

  captureState() {
    return {
      skyTop: this.skyUniforms.uTopColor.value.clone(),
      skyMid: this.skyUniforms.uMidColor.value.clone(),
      skyHorizon: this.skyUniforms.uHorizonColor.value.clone(),
      sunColor: this.sunLight.color.clone(),
      sunIntensity: this.sunLight.intensity,
      sunPos: this.sunLight.position.clone(),
      ambientColor: this.ambientLight.color.clone(),
      ambientIntensity: this.ambientLight.intensity,
      hemiSky: this.hemiLight.color.clone(),
      hemiGround: this.hemiLight.groundColor.clone(),
      hemiIntensity: this.hemiLight.intensity,
      fogColor: this.fog.color.clone(),
      fogDensity: this.fog.density,
      exposure: this.renderer.toneMappingExposure,
      starOpacity: this.skyUniforms.uStarOpacity.value,
      cloudColor: this.cloudMat.color.clone(),
      cloudOpacity: this.cloudMat.opacity,
      lanternIntensity: this.tajWorld.sanctuaryLight.intensity
    };
  }

  updateEnvironmentMap() {
    const envScene = new THREE.Scene();
    const envSky = new THREE.Mesh(
      new THREE.SphereGeometry(20, 16, 12),
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERTEX_SHADER,
        fragmentShader: SKY_FRAGMENT_SHADER,
        uniforms: this.skyUniforms,
        side: THREE.BackSide
      })
    );
    envScene.add(envSky);

    const nextEnv = this.pmremGenerator.fromScene(envScene, 0.04);
    envSky.geometry.dispose();
    envSky.material.dispose();
    if (this.currentEnvTarget) {
      this.currentEnvTarget.dispose();
    }
    this.currentEnvTarget = nextEnv;
    this.scene.environment = nextEnv.texture;
  }

  update(dt, elapsed) {
    this.skyUniforms.uTime.value = elapsed;

    this.dustPoints.rotation.y = Math.sin(elapsed * 0.05) * 0.04;
    this.dustPoints.position.y = Math.sin(elapsed * 0.4) * 0.3;

    // Gentle cloud drift
    this.clouds.forEach((c) => {
      c.sprite.position.x = c.baseX + Math.sin(elapsed * 0.015 * c.speed) * 14;
    });

    if (this.blend < 1.0 && this.fromState) {
      this.blend = Math.min(1.0, this.blend + dt * 1.15);
      const t = 1 - Math.pow(1 - this.blend, 3);
      const target = this.targetPreset;

      this.skyUniforms.uTopColor.value.lerpColors(
        this.fromState.skyTop,
        new THREE.Color(target.skyTop),
        t
      );
      this.skyUniforms.uMidColor.value.lerpColors(
        this.fromState.skyMid,
        new THREE.Color(target.skyMid),
        t
      );
      this.skyUniforms.uHorizonColor.value.lerpColors(
        this.fromState.skyHorizon,
        new THREE.Color(target.skyHorizon),
        t
      );

      this.sunLight.color.lerpColors(this.fromState.sunColor, new THREE.Color(target.sunColor), t);
      this.skyUniforms.uSunColor.value.copy(this.sunLight.color);
      this.sunLight.intensity = THREE.MathUtils.lerp(
        this.fromState.sunIntensity,
        target.sunIntensity,
        t
      );
      this.sunLight.position.lerpVectors(
        this.fromState.sunPos,
        new THREE.Vector3(...target.sunPos),
        t
      );
      this.skyUniforms.uSunDir.value.copy(this.sunLight.position).normalize();

      this.ambientLight.color.lerpColors(
        this.fromState.ambientColor,
        new THREE.Color(target.ambientColor),
        t
      );
      this.ambientLight.intensity = THREE.MathUtils.lerp(
        this.fromState.ambientIntensity,
        target.ambientIntensity,
        t
      );

      this.hemiLight.color.lerpColors(this.fromState.hemiSky, new THREE.Color(target.hemiSky), t);
      this.hemiLight.groundColor.lerpColors(
        this.fromState.hemiGround,
        new THREE.Color(target.hemiGround),
        t
      );
      this.hemiLight.intensity = THREE.MathUtils.lerp(
        this.fromState.hemiIntensity,
        target.hemiIntensity,
        t
      );

      this.fog.color.lerpColors(this.fromState.fogColor, new THREE.Color(target.fogColor), t);
      this.fog.density = THREE.MathUtils.lerp(this.fromState.fogDensity, target.fogDensity, t);
      this.renderer.toneMappingExposure = THREE.MathUtils.lerp(
        this.fromState.exposure,
        target.exposure,
        t
      );

      this.skyUniforms.uStarOpacity.value = THREE.MathUtils.lerp(
        this.fromState.starOpacity,
        target.starOpacity,
        t
      );
      this.cloudMat.color.lerpColors(
        this.fromState.cloudColor,
        new THREE.Color(target.cloudColor),
        t
      );
      this.cloudMat.opacity = THREE.MathUtils.lerp(
        this.fromState.cloudOpacity,
        target.cloudOpacity,
        t
      );
      this.tajWorld.sanctuaryLight.intensity = THREE.MathUtils.lerp(
        this.fromState.lanternIntensity,
        target.lanternIntensity,
        t
      );

      this.tajWorld.yamunaMat.color.lerpColors(
        new THREE.Color('#274357'),
        new THREE.Color(target.id === 'night' ? '#0b182e' : '#3b647a'),
        t
      );

      if (this.blend >= 1.0) {
        this.currentPreset = target;
        this.updateEnvironmentMap();
      }
    }
  }
}
