import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CHAPTERS } from '../data/chapters.js';

export class CameraRig {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;

    this.mode = 'scroll'; // 'scroll' | 'free'
    this.targetProgress = 0;
    this.smoothProgress = 0;

    // Subtle pointer parallax in scroll mode
    this.pointer = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);

    // Build smooth splines through all architectural chapters
    const posPoints = CHAPTERS.map((c) => new THREE.Vector3(...c.cameraPos));
    const lookPoints = CHAPTERS.map((c) => new THREE.Vector3(...c.lookAt));

    this.posCurve = new THREE.CatmullRomCurve3(posPoints, false, 'centripetal', 0.5);
    this.lookCurve = new THREE.CatmullRomCurve3(lookPoints, false, 'centripetal', 0.5);

    this.currentLookAt = new THREE.Vector3(...CHAPTERS[0].lookAt);
    this.tempPos = new THREE.Vector3();
    this.tempLook = new THREE.Vector3();
    this.tempRight = new THREE.Vector3();
    this.tempUp = new THREE.Vector3();

    // OrbitControls for 360° Free Explore mode
    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.492; // Prevent clipping below ground
    this.controls.minDistance = 8;
    this.controls.maxDistance = 210;
    this.controls.enabled = false;

    // Smooth transition state between modes or hotspot focus
    this.transitioning = false;
    this.transitionAlpha = 1;
    this.fromPos = new THREE.Vector3();
    this.fromLook = new THREE.Vector3();
    this.focusGoalPos = null;
    this.focusGoalLook = null;

    // Snap initially to Chapter 01
    this.camera.position.copy(posPoints[0]);
    this.camera.lookAt(this.currentLookAt);
  }

  /**
   * Maps normalized scroll progress [0, 1] onto the exact Catmull-Rom parameter u [0, 1]
   * so each chapter's defined scroll stop lands precisely on its waypoint.
   */
  progressToCurveU(progress) {
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    const n = CHAPTERS.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = CHAPTERS[i].progress;
      const p1 = CHAPTERS[i + 1].progress;
      if (p <= p1 || i === n - 2) {
        const localT = p1 > p0 ? (p - p0) / (p1 - p0) : 0;
        return (i + THREE.MathUtils.clamp(localT, 0, 1)) / (n - 1);
      }
    }
    return 1;
  }

  setScrollProgress(progress) {
    this.targetProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  setPointer(nx, ny) {
    this.pointer.set(nx, ny);
  }

  enterFreeExplore(goalPos = null, goalLook = null) {
    this.mode = 'free';
    this.controls.enabled = true;
    this.focusGoalPos = goalPos ? new THREE.Vector3(...goalPos) : null;
    this.focusGoalLook = goalLook ? new THREE.Vector3(...goalLook) : null;

    if (this.focusGoalPos && this.focusGoalLook) {
      this.fromPos.copy(this.camera.position);
      this.fromLook.copy(this.currentLookAt);
      this.transitioning = true;
      this.transitionAlpha = 0;
    } else {
      this.controls.target.copy(this.currentLookAt);
      this.controls.update();
    }
  }

  resumeScrollTour() {
    if (this.mode === 'scroll') return;
    this.mode = 'scroll';
    this.controls.enabled = false;
    this.focusGoalPos = null;
    this.focusGoalLook = null;
    this.fromPos.copy(this.camera.position);
    this.fromLook.copy(this.controls.target);
    this.transitioning = true;
    this.transitionAlpha = 0;
  }

  update(dt) {
    const safeDt = Math.min(dt, 0.05);

    if (this.mode === 'free') {
      if (this.transitioning && this.focusGoalPos && this.focusGoalLook) {
        this.transitionAlpha = Math.min(1, this.transitionAlpha + safeDt * 1.45);
        const ease = 1 - Math.pow(1 - this.transitionAlpha, 3);
        this.camera.position.lerpVectors(this.fromPos, this.focusGoalPos, ease);
        this.controls.target.lerpVectors(this.fromLook, this.focusGoalLook, ease);
        this.currentLookAt.copy(this.controls.target);
        if (this.transitionAlpha >= 1) {
          this.transitioning = false;
        }
      }
      this.controls.update();
      this.currentLookAt.copy(this.controls.target);
      return;
    }

    // Exponential damping for ultra-smooth inertial scroll feeling
    const scrollDamp = 1 - Math.exp(-5.2 * safeDt);
    this.smoothProgress = THREE.MathUtils.lerp(this.smoothProgress, this.targetProgress, scrollDamp);

    const ptrDamp = 1 - Math.exp(-4.0 * safeDt);
    this.smoothPointer.lerp(this.pointer, ptrDamp);

    const u = this.progressToCurveU(this.smoothProgress);
    this.posCurve.getPoint(u, this.tempPos);
    this.lookCurve.getPoint(u, this.tempLook);

    // Subtle spatial parallax offset along camera right/up vectors
    const forward = this.tempLook.clone().sub(this.tempPos).normalize();
    this.tempRight.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    this.tempUp.crossVectors(this.tempRight, forward).normalize();

    this.tempPos.addScaledVector(this.tempRight, this.smoothPointer.x * 1.1);
    this.tempPos.addScaledVector(this.tempUp, -this.smoothPointer.y * 0.55);

    if (this.transitioning) {
      this.transitionAlpha = Math.min(1, this.transitionAlpha + safeDt * 1.35);
      const ease = 1 - Math.pow(1 - this.transitionAlpha, 3);
      this.camera.position.lerpVectors(this.fromPos, this.tempPos, ease);
      this.currentLookAt.lerpVectors(this.fromLook, this.tempLook, ease);
      if (this.transitionAlpha >= 1) {
        this.transitioning = false;
      }
    } else {
      this.camera.position.copy(this.tempPos);
      this.currentLookAt.copy(this.tempLook);
    }

    this.camera.lookAt(this.currentLookAt);
  }
}
