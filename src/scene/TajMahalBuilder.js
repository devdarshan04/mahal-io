import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import {
  createMarbleTextures,
  createPishtaqFaceTexture,
  createPietraDuraTexture,
  createJaliTextures,
  createSandstoneTextures,
  createGardenGrassTexture,
  createCypressFoliageTexture,
  createWaterNormalMap
} from '../textures/proceduralTextures.js';

/**
 * Creates a pointed Mughal 4-centered arch panel geometry with a rectangular frame.
 */
function createArchPanelGeometry(width, height, archWidth, archHeight, depth = 0.6) {
  const hw = width / 2;
  const aw = archWidth / 2;
  const springY = archHeight * 0.56;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, height);
  shape.lineTo(-hw, height);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-aw, 0);
  hole.lineTo(-aw, springY);
  hole.bezierCurveTo(-aw, archHeight * 0.84, -aw * 0.24, archHeight * 0.94, 0, archHeight);
  hole.bezierCurveTo(aw * 0.24, archHeight * 0.94, aw, archHeight * 0.84, aw, springY);
  hole.lineTo(aw, 0);
  hole.closePath();

  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 22
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/**
 * Creates a flat planar spandrel overlay with normalized UVs [0..1]
 * so the Pietra Dura floral arabesque and calligraphic border map cleanly.
 */
function createUVArchSpandrelGeometry(width, height, archWidth, archHeight) {
  const hw = width / 2;
  const aw = archWidth / 2;
  const springY = archHeight * 0.56;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, height);
  shape.lineTo(-hw, height);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-aw, 0);
  hole.lineTo(-aw, springY);
  hole.bezierCurveTo(-aw, archHeight * 0.84, -aw * 0.24, archHeight * 0.94, 0, archHeight);
  hole.bezierCurveTo(aw * 0.24, archHeight * 0.94, aw, archHeight * 0.84, aw, springY);
  hole.lineTo(aw, 0);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ShapeGeometry(shape, 24);
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + hw) / width;
    uvs[i * 2 + 1] = y / height;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geo;
}

/**
 * Generates an authentic broad, bulbous Mughal onion dome (Amrud)
 */
function createOnionDomeGeometry(radius, height, segments = 56, fullness = 1.14) {
  const pts = [];
  const steps = 32;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let r;
    const y = t * height;
    if (t < 0.16) {
      const lt = t / 0.16;
      r = radius * (0.93 + Math.sin(lt * Math.PI * 0.5) * (fullness - 0.93));
    } else if (t < 0.52) {
      const lt = (t - 0.16) / 0.36;
      r = radius * (fullness - 0.14 * Math.pow(lt, 1.7));
    } else {
      const lt = (t - 0.52) / 0.48;
      r = radius * (fullness - 0.14) * Math.pow(Math.cos(lt * Math.PI * 0.5), 0.74);
    }
    pts.push(new THREE.Vector2(Math.max(0.01, r), y));
  }
  pts.push(new THREE.Vector2(0, height * 1.02));
  return new THREE.LatheGeometry(pts, segments);
}

/**
 * Builds the carved lotus base & gilded dark-bronze Kalasha finial
 */
function createFinial(scale = 1, goldMat, marbleMat) {
  const group = new THREE.Group();

  const lotusPts = [
    new THREE.Vector2(1.45 * scale, 0),
    new THREE.Vector2(1.62 * scale, 0.25 * scale),
    new THREE.Vector2(1.05 * scale, 0.78 * scale),
    new THREE.Vector2(0.45 * scale, 1.32 * scale),
    new THREE.Vector2(0.2 * scale, 1.68 * scale)
  ];
  const lotus = new THREE.Mesh(new THREE.LatheGeometry(lotusPts, 24), marbleMat);
  lotus.castShadow = true;
  group.add(lotus);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075 * scale, 0.135 * scale, 4.6 * scale, 12),
    goldMat
  );
  shaft.position.y = 3.8 * scale;
  shaft.castShadow = true;
  group.add(shaft);

  [
    { y: 2.2, r: 0.44 },
    { y: 3.15, r: 0.32 },
    { y: 3.9, r: 0.22 }
  ].forEach(({ y, r }) => {
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 18, 14), goldMat);
    sphere.scale.y = 0.8;
    sphere.position.y = y * scale;
    sphere.castShadow = true;
    group.add(sphere);
  });

  const crescent = new THREE.Mesh(
    new THREE.TorusGeometry(0.42 * scale, 0.055 * scale, 10, 20, Math.PI * 1.25),
    goldMat
  );
  crescent.position.y = 5.1 * scale;
  crescent.rotation.z = -Math.PI * 0.12;
  group.add(crescent);

  return group;
}

/**
 * Builds an octagonal Chhatri pavilion with shadowed inner dome soffit
 */
function createChhatri(radius, colHeight, domeHeight, marbleMat, goldMat, shadowMat) {
  const group = new THREE.Group();

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.1, radius * 1.16, 0.5, 8),
    marbleMat
  );
  plinth.position.y = 0.25;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const colGeo = new THREE.CylinderGeometry(radius * 0.075, radius * 0.09, colHeight, 8);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const col = new THREE.Mesh(colGeo, marbleMat);
    col.position.set(
      Math.cos(ang) * radius * 0.88,
      0.5 + colHeight * 0.5,
      Math.sin(ang) * radius * 0.88
    );
    col.castShadow = true;
    group.add(col);
  }

  const eave = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.04, radius * 1.36, 0.52, 8),
    marbleMat
  );
  eave.position.y = 0.5 + colHeight + 0.15;
  eave.castShadow = true;
  group.add(eave);

  // Dark underside shadow soffit under chhatri eaves (matches reference)
  const soffit = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, 0.12, 8),
    shadowMat
  );
  soffit.position.y = 0.5 + colHeight - 0.06;
  group.add(soffit);

  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.9, radius * 0.95, 0.85, 20),
    marbleMat
  );
  drum.position.y = 0.5 + colHeight + 0.72;
  drum.castShadow = true;
  group.add(drum);

  const dome = new THREE.Mesh(
    createOnionDomeGeometry(radius * 0.95, domeHeight, 28, 1.12),
    marbleMat
  );
  dome.position.y = 0.5 + colHeight + 1.08;
  dome.castShadow = true;
  group.add(dome);

  const finial = createFinial(radius * 0.22, goldMat, marbleMat);
  finial.position.y = 0.5 + colHeight + 1.08 + domeHeight * 0.96;
  group.add(finial);

  return group;
}

/**
 * Builds a 40-meter Minaret with octagonal base, 3 cantilevered balconies & dark corbel shadows
 */
function createMinaret(marbleMat, goldMat, shadowMat) {
  const group = new THREE.Group();

  const octBase = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.95, 2.2, 8), marbleMat);
  octBase.position.y = 1.1;
  octBase.castShadow = true;
  octBase.receiveShadow = true;
  group.add(octBase);

  const tiers = [
    { yStart: 2.2, h: 10.6, rBot: 2.06, rTop: 1.82 },
    { yStart: 12.8, h: 9.6, rBot: 1.76, rTop: 1.54 },
    { yStart: 22.4, h: 8.8, rBot: 1.48, rTop: 1.3 }
  ];

  tiers.forEach((tier) => {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(tier.rTop, tier.rBot, tier.h, 24),
      marbleMat
    );
    shaft.position.y = tier.yStart + tier.h * 0.5;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    group.add(shaft);

    const balY = tier.yStart + tier.h;
    const corbel = new THREE.Mesh(
      new THREE.CylinderGeometry(tier.rTop + 0.74, tier.rTop * 0.98, 0.7, 24),
      marbleMat
    );
    corbel.position.y = balY - 0.16;
    corbel.castShadow = true;
    group.add(corbel);

    // Shadowed underside ring beneath cantilevered balcony
    const underShadow = new THREE.Mesh(
      new THREE.CylinderGeometry(tier.rTop + 0.6, tier.rTop + 0.15, 0.16, 24),
      shadowMat
    );
    underShadow.position.y = balY - 0.54;
    group.add(underShadow);

    const railMat = marbleMat.clone();
    railMat.side = THREE.DoubleSide;
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(tier.rTop + 0.74, tier.rTop + 0.74, 0.62, 24, 1, true),
      railMat
    );
    rail.position.y = balY + 0.44;
    rail.castShadow = true;
    group.add(rail);
  });

  const chhatri = createChhatri(1.52, 3.1, 2.8, marbleMat, goldMat, shadowMat);
  chhatri.position.y = 31.2;
  group.add(chhatri);

  return group;
}

/**
 * Builds a complete Taj Mahal Main Facade with ornate Pietra Dura spandrels,
 * deeply shadowed inner Pishtaq vault, and two-story recessed side alcoves.
 */
function createMainFacade(
  marbleMat,
  recessedMarbleMat,
  pishtaqFaceMat,
  inlayMat,
  darkRecessMat,
  jaliMat
) {
  const facade = new THREE.Group();
  const wallH = 22.5;
  const pishtaqH = 25.4;
  const pishtaqW = 11.4;

  const pishtaqPanel = new THREE.Mesh(
    createArchPanelGeometry(pishtaqW, pishtaqH, 7.6, 19.8, 2.6),
    marbleMat
  );
  pishtaqPanel.castShadow = true;
  pishtaqPanel.receiveShadow = true;
  facade.add(pishtaqPanel);

  // Ornate carved Pietra Dura spandrel & calligraphic border face on front of Pishtaq
  const pishtaqFaceOverlay = new THREE.Mesh(
    createUVArchSpandrelGeometry(pishtaqW - 0.08, pishtaqH - 0.08, 7.6, 19.8),
    pishtaqFaceMat
  );
  pishtaqFaceOverlay.position.set(0, 0.04, 1.36);
  pishtaqFaceOverlay.receiveShadow = true;
  facade.add(pishtaqFaceOverlay);

  // Inner vaulted shadow side-cheeks inside the Pishtaq recess for deep depth
  const leftCheek = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 16.0), recessedMarbleMat);
  leftCheek.rotation.y = Math.PI / 2;
  leftCheek.position.set(-3.78, 8.0, -0.35);
  facade.add(leftCheek);

  const rightCheek = leftCheek.clone();
  rightCheek.position.x = 3.78;
  rightCheek.rotation.y = -Math.PI / 2;
  facade.add(rightCheek);

  // Recessed interior shadowed back wall inside Pishtaq with lower doorway + upper arched window
  const innerWall = new THREE.Mesh(
    createArchPanelGeometry(8.2, 20.6, 3.1, 5.8, 0.6),
    recessedMarbleMat
  );
  innerWall.position.set(0, 0, -1.85);
  innerWall.castShadow = true;
  innerWall.receiveShadow = true;
  facade.add(innerWall);

  // Upper arched window recess inside Pishtaq (matches reference photo's twin stacked openings)
  const upperWindowArch = new THREE.Mesh(
    createArchPanelGeometry(4.4, 5.2, 2.5, 4.0, 0.25),
    recessedMarbleMat
  );
  upperWindowArch.position.set(0, 9.2, -1.42);
  facade.add(upperWindowArch);

  const upperBacking = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.1), darkRecessMat);
  upperBacking.position.set(0, 11.2, -1.52);
  facade.add(upperBacking);

  const upperJali = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 3.9), jaliMat);
  upperJali.position.set(0, 11.2, -1.46);
  facade.add(upperJali);

  // Flanking two-story side bays with deeply shadowed arched niches
  const wingWidth = 4.3;
  [-1, 1].forEach((side) => {
    const wx = side * (pishtaqW / 2 + wingWidth / 2);

    const lowerArch = new THREE.Mesh(
      createArchPanelGeometry(wingWidth, 11.2, 2.45, 7.8, 1.6),
      marbleMat
    );
    lowerArch.position.set(wx, 0, -0.35);
    lowerArch.castShadow = true;
    lowerArch.receiveShadow = true;
    facade.add(lowerArch);

    const upperArch = new THREE.Mesh(
      createArchPanelGeometry(wingWidth, 11.3, 2.45, 7.8, 1.6),
      marbleMat
    );
    upperArch.position.set(wx, 11.2, -0.35);
    upperArch.castShadow = true;
    upperArch.receiveShadow = true;
    facade.add(upperArch);

    // Ornate carved frame overlays on flanking arches
    [0, 11.2].forEach((yBase) => {
      const bayOverlay = new THREE.Mesh(
        createUVArchSpandrelGeometry(wingWidth - 0.1, 11.1, 2.45, 7.8),
        pishtaqFaceMat
      );
      bayOverlay.position.set(wx, yBase + 0.05, 0.51);
      bayOverlay.receiveShadow = true;
      facade.add(bayOverlay);
    });

    // Recessed shadowed marble alcove wall + dark arched inner opening
    [4.0, 15.2].forEach((ny) => {
      const nicheBack = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 7.8), recessedMarbleMat);
      nicheBack.position.set(wx, ny, -1.12);
      facade.add(nicheBack);

      const darkDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 3.4), darkRecessMat);
      darkDoor.position.set(wx, ny - 1.9, -1.06);
      facade.add(darkDoor);
    });
  });

  // Slender Guldasta pinnacles framing Pishtaq & side corners
  [-pishtaqW / 2 + 0.14, pishtaqW / 2 - 0.14].forEach((gx) => {
    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.17, pishtaqH + 3.0, 10),
      marbleMat
    );
    spire.position.set(gx, (pishtaqH + 3.0) / 2, 1.05);
    spire.castShadow = true;
    facade.add(spire);

    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), marbleMat);
    bud.position.set(gx, pishtaqH + 3.15, 1.05);
    facade.add(bud);
  });

  [-9.85, 9.85].forEach((cx) => {
    const cornerSpire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.15, wallH + 3.4, 10),
      marbleMat
    );
    cornerSpire.position.set(cx, (wallH + 3.4) / 2, 0.25);
    cornerSpire.castShadow = true;
    facade.add(cornerSpire);

    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), marbleMat);
    bud.position.set(cx, wallH + 3.55, 0.25);
    facade.add(bud);
  });

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.85, 0.5), marbleMat);
  parapet.position.set(0, wallH + 0.3, -0.3);
  facade.add(parapet);

  return facade;
}

/**
 * Builds the chamfered 45-degree corner wall bay
 */
function createChamferBay(marbleMat, recessedMarbleMat, pishtaqFaceMat, darkRecessMat) {
  const bay = new THREE.Group();
  const width = 6.2;

  [0, 11.2].forEach((yBase) => {
    const arch = new THREE.Mesh(
      createArchPanelGeometry(width, 11.25, 2.7, 7.9, 1.5),
      marbleMat
    );
    arch.position.y = yBase;
    arch.castShadow = true;
    arch.receiveShadow = true;
    bay.add(arch);

    const overlay = new THREE.Mesh(
      createUVArchSpandrelGeometry(width - 0.1, 11.1, 2.7, 7.9),
      pishtaqFaceMat
    );
    overlay.position.set(0, yBase + 0.05, 0.81);
    overlay.receiveShadow = true;
    bay.add(overlay);

    const back = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 7.7), recessedMarbleMat);
    back.position.set(0, yBase + 4.0, -0.72);
    bay.add(back);

    const darkDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.2), darkRecessMat);
    darkDoor.position.set(0, yBase + 1.8, -0.66);
    bay.add(darkDoor);
  });

  return bay;
}

/**
 * Builds the flanking Red Sandstone Mosque (Masjid) or Jawab
 */
function createSanctuaryHall(sandstoneMat, marbleMat, goldMat, darkRecessMat) {
  const group = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(13.5, 11.8, 30.0), sandstoneMat);
  body.position.set(-1.0, 5.9, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(14.1, 0.8, 30.6), marbleMat);
  topTrim.position.set(-1.0, 12.1, 0);
  group.add(topTrim);

  const archSpecs = [
    { z: 0, w: 9.8, h: 13.8, aw: 6.4, ah: 10.6 },
    { z: -9.5, w: 7.4, h: 11.8, aw: 4.4, ah: 8.4 },
    { z: 9.5, w: 7.4, h: 11.8, aw: 4.4, ah: 8.4 }
  ];

  archSpecs.forEach((spec) => {
    const arch = new THREE.Mesh(
      createArchPanelGeometry(spec.w, spec.h, spec.aw, spec.ah, 1.1),
      sandstoneMat
    );
    arch.rotation.y = Math.PI / 2;
    arch.position.set(5.9, 0, spec.z);
    arch.castShadow = true;
    arch.receiveShadow = true;
    group.add(arch);

    [-spec.w / 2 + 0.35, spec.w / 2 - 0.35].forEach((dz) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, spec.h - 0.4, 0.35), marbleMat);
      strip.position.set(6.48, (spec.h - 0.4) / 2, spec.z + dz);
      group.add(strip);
    });

    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(spec.aw, spec.ah), darkRecessMat);
    shadowPlane.rotation.y = Math.PI / 2;
    shadowPlane.position.set(5.78, spec.ah * 0.5, spec.z);
    group.add(shadowPlane);
  });

  const domeSpecs = [
    { z: 0, r: 4.3, h: 6.4, drumH: 2.2 },
    { z: -9.2, r: 3.1, h: 4.6, drumH: 1.6 },
    { z: 9.2, r: 3.1, h: 4.6, drumH: 1.6 }
  ];

  domeSpecs.forEach((d) => {
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(d.r * 0.94, d.r * 0.98, d.drumH, 24),
      marbleMat
    );
    drum.position.set(-0.6, 12.5 + d.drumH * 0.5, d.z);
    drum.castShadow = true;
    group.add(drum);

    const dome = new THREE.Mesh(createOnionDomeGeometry(d.r, d.h, 28, 1.12), marbleMat);
    dome.position.set(-0.6, 12.5 + d.drumH, d.z);
    dome.castShadow = true;
    group.add(dome);

    const finial = createFinial(d.r * 0.18, goldMat, marbleMat);
    finial.position.set(-0.6, 12.5 + d.drumH + d.h * 0.96, d.z);
    group.add(finial);
  });

  [-13.5, 13.5].forEach((cz) => {
    const chhatri = createChhatri(1.35, 2.4, 2.2, marbleMat, goldMat, darkRecessMat);
    chhatri.position.set(4.5, 12.5, cz);
    group.add(chhatri);
  });

  return group;
}

/**
 * Builds an organic, dense bushy evergreen cypress tree matching the reference photo
 */
function createOrganicCypress(height = 9.0, foliageMat, seed = 1) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.32, height * 0.2, 7),
    new THREE.MeshStandardMaterial({ color: '#3b2b1d', roughness: 0.95 })
  );
  trunk.position.y = height * 0.1;
  trunk.castShadow = true;
  tree.add(trunk);

  // Sculpted teardrop / flame silhouette built with organic clustered ellipsoids + pointed apex
  const clusters = [
    { y: 0.24, rx: 1.78, ry: 1.5, rz: 1.78, ox: 0, oz: 0 },
    { y: 0.37, rx: 1.85, ry: 1.7, rz: 1.85, ox: 0.12, oz: -0.08 },
    { y: 0.51, rx: 1.58, ry: 1.65, rz: 1.58, ox: -0.12, oz: 0.1 },
    { y: 0.65, rx: 1.2, ry: 1.5, rz: 1.2, ox: 0.07, oz: 0.07 },
    { y: 0.78, rx: 0.8, ry: 1.35, rz: 0.8, ox: -0.04, oz: -0.04 }
  ];

  const scale = height / 9.0;
  clusters.forEach((c, idx) => {
    const blob = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 2), foliageMat);
    blob.scale.set(c.rx * scale, c.ry * scale, c.rz * scale);
    blob.position.set(
      c.ox * scale * Math.cos(seed + idx),
      c.y * height,
      c.oz * scale * Math.sin(seed + idx)
    );
    blob.rotation.set(idx * 0.4, seed + idx * 0.8, 0);
    blob.castShadow = true;
    blob.receiveShadow = true;
    tree.add(blob);
  });

  // Tapered organic cypress tip
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.68 * scale, 2.2 * scale, 10), foliageMat);
  tip.position.y = 0.91 * height;
  tip.castShadow = true;
  tree.add(tip);

  return tree;
}

/**
 * Builds a carved white marble Kalasha vase fountain nozzle (seen down the pool center)
 */
function createMarbleFountainVase(marbleMat) {
  const pts = [
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.32, 0.12),
    new THREE.Vector2(0.2, 0.24),
    new THREE.Vector2(0.42, 0.52),
    new THREE.Vector2(0.44, 0.72),
    new THREE.Vector2(0.26, 0.94),
    new THREE.Vector2(0.14, 1.06),
    new THREE.Vector2(0.22, 1.15),
    new THREE.Vector2(0.11, 1.24),
    new THREE.Vector2(0.05, 1.32)
  ];
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), marbleMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Builds a floating circular water lily pad and optional blooming white lotus flower
 */
function createWaterLily(hasFlower, padMat, petalMat, centerMat, seed = 0) {
  const group = new THREE.Group();
  const radius = 0.36 + ((seed * 37) % 10) * 0.045;

  // Notched circle lily pad
  const padGeo = new THREE.CylinderGeometry(radius, radius, 0.025, 18, 1, false, 0.25, Math.PI * 1.88);
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.rotation.y = (seed * 2.1) % (Math.PI * 2);
  pad.receiveShadow = true;
  group.add(pad);

  if (hasFlower) {
    const flower = new THREE.Group();
    flower.position.set(radius * 0.2, 0.03, 0);
    const petalGeo = new THREE.ConeGeometry(0.09, 0.24, 5);
    petalGeo.translate(0, 0.12, 0);

    // Outer & inner lotus petal rings
    for (let ring = 0; ring < 2; ring++) {
      const count = ring === 0 ? 8 : 6;
      const tilt = ring === 0 ? 1.02 : 0.6;
      const sc = ring === 0 ? 1.0 : 0.78;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + ring * 0.3;
        const p = new THREE.Mesh(petalGeo, petalMat);
        p.scale.set(sc, sc, sc * 0.45);
        p.rotation.order = 'YXZ';
        p.rotation.y = ang;
        p.rotation.x = tilt;
        flower.add(p);
      }
    }

    const stamen = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), centerMat);
    stamen.position.y = 0.06;
    flower.add(stamen);
    group.add(flower);
  }

  return group;
}

/**
 * Builds the entire 3D Taj Mahal Complex matching the reference proportions,
 * weathered Makrana marble, realistic fountain water, lily pads & Charbagh gardens.
 */
export function buildTajMahalWorld() {
  const root = new THREE.Group();

  // --- Shared PBR Textures & Materials ---
  const marbleTex = createMarbleTextures(4, 4);
  const marbleMat = new THREE.MeshStandardMaterial({
    color: '#efebe3',
    map: marbleTex.map,
    roughnessMap: marbleTex.roughnessMap,
    bumpMap: marbleTex.bumpMap,
    bumpScale: 0.055,
    roughness: 0.42,
    metalness: 0.03,
    envMapIntensity: 0.85
  });

  const marblePolishedMat = new THREE.MeshStandardMaterial({
    color: '#f2ede4',
    map: createMarbleTextures(2, 2).map,
    bumpMap: marbleTex.bumpMap,
    bumpScale: 0.04,
    roughness: 0.26,
    metalness: 0.05,
    envMapIntensity: 0.95
  });

  // Recessed shadowed marble for deep Pishtaq and flanking arch alcoves
  const recessedMarbleMat = new THREE.MeshStandardMaterial({
    color: '#9c9489',
    map: marbleTex.map,
    bumpMap: marbleTex.bumpMap,
    bumpScale: 0.05,
    roughness: 0.72,
    metalness: 0.02,
    envMapIntensity: 0.35
  });

  const pishtaqFaceMat = new THREE.MeshStandardMaterial({
    map: createPishtaqFaceTexture(),
    bumpMap: marbleTex.bumpMap,
    bumpScale: 0.04,
    roughness: 0.42,
    metalness: 0.03,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });

  const pietraTex = createPietraDuraTexture(1, 5);
  const inlayMat = new THREE.MeshStandardMaterial({
    map: pietraTex,
    roughness: 0.34,
    metalness: 0.04
  });

  const jaliTex = createJaliTextures(2, 3);
  const jaliMat = new THREE.MeshStandardMaterial({
    map: jaliTex.map,
    alphaMap: jaliTex.alphaMap,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.4
  });

  const sandstoneTex = createSandstoneTextures(10, 3);
  const sandstoneMat = new THREE.MeshStandardMaterial({
    map: sandstoneTex.map,
    bumpMap: sandstoneTex.bumpMap,
    bumpScale: 0.07,
    roughness: 0.82,
    metalness: 0.02
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#c9a050',
    roughness: 0.25,
    metalness: 0.9,
    envMapIntensity: 1.35
  });

  const darkRecessMat = new THREE.MeshStandardMaterial({
    color: '#2b2622',
    roughness: 0.95,
    side: THREE.DoubleSide
  });

  const grassTex = createGardenGrassTexture(22, 22);
  const grassMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    roughness: 0.94
  });

  const cypressTex = createCypressFoliageTexture();
  const cypressMat = new THREE.MeshStandardMaterial({
    map: cypressTex,
    roughness: 0.9,
    metalness: 0.0
  });

  // Soft circular droplet texture for realistic fountain spray
  const dropletCanvas = document.createElement('canvas');
  dropletCanvas.width = 64;
  dropletCanvas.height = 64;
  const dCtx = dropletCanvas.getContext('2d');
  const dGrad = dCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  dGrad.addColorStop(0, 'rgba(255,255,255,0.95)');
  dGrad.addColorStop(0.45, 'rgba(232,245,252,0.58)');
  dGrad.addColorStop(1, 'rgba(232,245,252,0)');
  dCtx.fillStyle = dGrad;
  dCtx.fillRect(0, 0, 64, 64);
  const dropletTex = new THREE.CanvasTexture(dropletCanvas);

  // =========================================================================
  // 1. WIDE RED SANDSTONE TERRACE (CHAMELI FARSH)
  // =========================================================================
  const terraceCenterZ = -10;
  const sandstoneTerrace = new THREE.Mesh(new THREE.BoxGeometry(210, 2.0, 74), sandstoneMat);
  sandstoneTerrace.position.set(0, 1.0, terraceCenterZ);
  sandstoneTerrace.receiveShadow = true;
  sandstoneTerrace.castShadow = true;
  root.add(sandstoneTerrace);

  const terraceRim = new THREE.Mesh(new THREE.BoxGeometry(210.6, 0.28, 74.6), marbleMat);
  terraceRim.position.set(0, 1.98, terraceCenterZ);
  terraceRim.receiveShadow = true;
  root.add(terraceRim);

  // =========================================================================
  // 2. WIDE MAKRANA MARBLE PLINTH (WITH CONTINUOUS ARCHED DADO PANELS)
  // =========================================================================
  const marblePlinth = new THREE.Mesh(new THREE.BoxGeometry(62, 3.4, 62), marbleMat);
  marblePlinth.position.set(0, 2.0 + 1.7, terraceCenterZ);
  marblePlinth.castShadow = true;
  marblePlinth.receiveShadow = true;
  root.add(marblePlinth);

  // Central projecting podium bay (risalit) on front face matching reference photo
  const centerPlinthBay = new THREE.Mesh(new THREE.BoxGeometry(11.8, 3.45, 0.85), marbleMat);
  centerPlinthBay.position.set(0, 3.72, 21.3);
  centerPlinthBay.castShadow = true;
  centerPlinthBay.receiveShadow = true;
  root.add(centerPlinthBay);

  const plinthCornice = new THREE.Mesh(new THREE.BoxGeometry(62.8, 0.42, 62.8), marblePolishedMat);
  plinthCornice.position.set(0, 5.26, terraceCenterZ);
  plinthCornice.receiveShadow = true;
  root.add(plinthCornice);

  // Row of blind recessed arch bays across all 4 plinth walls (matching reference photo)
  const plinthArchFrameMat = new THREE.MeshStandardMaterial({
    color: '#d8d0c3',
    roughness: 0.52
  });
  for (let i = -7; i <= 7; i++) {
    if (Math.abs(i) <= 1) continue;
    const offset = i * 3.85;
    const archFront = new THREE.Mesh(
      createArchPanelGeometry(3.4, 2.75, 1.85, 2.15, 0.24),
      marbleMat
    );
    archFront.position.set(offset, 2.1, 21.08);
    root.add(archFront);

    const backingFront = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.2), plinthArchFrameMat);
    backingFront.position.set(offset, 3.2, 20.99);
    root.add(backingFront);

    const archBack = archFront.clone();
    archBack.rotation.y = Math.PI;
    archBack.position.set(offset, 2.1, -41.08);
    root.add(archBack);

    const archLeft = archFront.clone();
    archLeft.rotation.y = -Math.PI / 2;
    archLeft.position.set(-31.08, 2.1, terraceCenterZ + offset);
    root.add(archLeft);

    const archRight = archFront.clone();
    archRight.rotation.y = Math.PI / 2;
    archRight.position.set(31.08, 2.1, terraceCenterZ + offset);
    root.add(archRight);
  }

  // Subtle decorative marble railing posts along the plinth edge
  for (let x = -30; x <= 30; x += 2.5) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.14), marbleMat);
    post.position.set(x, 2.3, 22.8);
    root.add(post);
  }
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(60.5, 0.08, 0.1), darkRecessMat);
  topRail.position.set(0, 2.6, 22.8);
  root.add(topRail);

  // =========================================================================
  // 3. FOUR WIDE-FRAMED CORNER MINARETS (matching reference silhouette)
  // =========================================================================
  const minaretOffsets = [
    [-27.5, 27.5],
    [27.5, 27.5],
    [-27.5, -27.5],
    [27.5, -27.5]
  ];
  minaretOffsets.forEach(([ox, oz]) => {
    const minaret = createMinaret(marbleMat, goldMat, darkRecessMat);
    minaret.position.set(ox, 5.4, terraceCenterZ + oz);
    const tiltAngle = 0.018;
    minaret.rotation.z = ox > 0 ? -tiltAngle : tiltAngle;
    minaret.rotation.x = oz > 0 ? tiltAngle : -tiltAngle;
    root.add(minaret);
  });

  // =========================================================================
  // 4. MAIN MAUSOLEUM & BROAD BULBOUS ONION DOME
  // =========================================================================
  const mausoleum = new THREE.Group();
  mausoleum.position.set(0, 5.4, terraceCenterZ);
  root.add(mausoleum);

  const facadeDist = 14.0;
  const facadeDirs = [
    { pos: [0, 0, facadeDist], rotY: 0 },
    { pos: [0, 0, -facadeDist], rotY: Math.PI },
    { pos: [facadeDist, 0, 0], rotY: Math.PI / 2 },
    { pos: [-facadeDist, 0, 0], rotY: -Math.PI / 2 }
  ];
  facadeDirs.forEach(({ pos, rotY }) => {
    const facade = createMainFacade(
      marbleMat,
      recessedMarbleMat,
      pishtaqFaceMat,
      inlayMat,
      darkRecessMat,
      jaliMat
    );
    facade.position.set(...pos);
    facade.rotation.y = rotY;
    mausoleum.add(facade);
  });

  const chamferDist = 11.95;
  const chamferDirs = [
    { pos: [chamferDist, 0, chamferDist], rotY: Math.PI / 4 },
    { pos: [-chamferDist, 0, chamferDist], rotY: -Math.PI / 4 },
    { pos: [chamferDist, 0, -chamferDist], rotY: (3 * Math.PI) / 4 },
    { pos: [-chamferDist, 0, -chamferDist], rotY: -(3 * Math.PI) / 4 }
  ];
  chamferDirs.forEach(({ pos, rotY }) => {
    const bay = createChamferBay(marbleMat, recessedMarbleMat, pishtaqFaceMat, darkRecessMat);
    bay.position.set(...pos);
    bay.rotation.y = rotY;
    mausoleum.add(bay);
  });

  // Inner Octagonal Sanctuary Chamber & Illuminated Cenotaphs
  const chamberFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(11.8, 11.8, 0.25, 8),
    marblePolishedMat
  );
  chamberFloor.position.y = 0.12;
  chamberFloor.receiveShadow = true;
  mausoleum.add(chamberFloor);

  const innerCeiling = new THREE.Mesh(
    new THREE.SphereGeometry(9.6, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({
      color: '#e6dccb',
      roughness: 0.55,
      side: THREE.BackSide
    })
  );
  innerCeiling.position.y = 14.2;
  mausoleum.add(innerCeiling);

  const jaliRadius = 4.5;
  const jaliHeight = 3.1;
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const panelW = 2 * jaliRadius * Math.tan(Math.PI / 8) - 0.15;
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(panelW, i === 2 ? jaliHeight * 0.55 : jaliHeight),
      jaliMat
    );
    panel.position.set(
      Math.cos(ang) * jaliRadius,
      i === 2 ? jaliHeight * 0.275 : jaliHeight * 0.5,
      Math.sin(ang) * jaliRadius
    );
    panel.rotation.y = -ang + Math.PI / 2;
    mausoleum.add(panel);
  }

  const buildCenotaph = (scale) => {
    const tomb = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.3 * scale, 0.45 * scale, 2.5 * scale),
      marblePolishedMat
    );
    base.position.y = 0.225 * scale;
    tomb.add(base);

    const upper = new THREE.Mesh(
      new THREE.BoxGeometry(0.88 * scale, 0.72 * scale, 2.05 * scale),
      inlayMat
    );
    upper.position.y = 0.81 * scale;
    tomb.add(upper);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.65 * scale, 0.24 * scale, 1.85 * scale),
      marblePolishedMat
    );
    cap.position.y = 1.29 * scale;
    tomb.add(cap);
    return tomb;
  };

  const mumtazCenotaph = buildCenotaph(1.0);
  mumtazCenotaph.position.set(0.35, 0.25, 0);
  mausoleum.add(mumtazCenotaph);

  const shahJahanCenotaph = buildCenotaph(1.18);
  shahJahanCenotaph.position.set(-1.35, 0.25, 0);
  mausoleum.add(shahJahanCenotaph);

  const lanternChain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 12.5, 6),
    goldMat
  );
  lanternChain.position.set(0, 12.2, 0);
  mausoleum.add(lanternChain);

  const lanternBody = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.48, 0),
    new THREE.MeshStandardMaterial({
      color: '#ffcf70',
      emissive: '#ffaa3b',
      emissiveIntensity: 2.0,
      roughness: 0.2,
      metalness: 0.5
    })
  );
  lanternBody.position.set(0, 5.8, 0);
  mausoleum.add(lanternBody);

  const sanctuaryLight = new THREE.PointLight('#ffb75e', 0.8, 28, 1.4);
  sanctuaryLight.position.set(0, 5.4, 0);
  mausoleum.add(sanctuaryLight);

  // Roof slab closing mausoleum
  const roofShape = new THREE.Shape();
  const rOut = 14.2;
  const rCham = 4.2;
  roofShape.moveTo(-rOut + rCham, -rOut);
  roofShape.lineTo(rOut - rCham, -rOut);
  roofShape.lineTo(rOut, -rOut + rCham);
  roofShape.lineTo(rOut, rOut - rCham);
  roofShape.lineTo(rOut - rCham, rOut);
  roofShape.lineTo(-rOut + rCham, rOut);
  roofShape.lineTo(-rOut, rOut - rCham);
  roofShape.lineTo(-rOut, -rOut + rCham);
  roofShape.closePath();

  const roofMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roofShape, { depth: 0.7, bevelEnabled: false }),
    marbleMat
  );
  roofMesh.rotation.x = Math.PI / 2;
  roofMesh.position.y = 22.5;
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  mausoleum.add(roofMesh);

  // Four Corner Roof Chhatris
  [
    [-8.9, 8.9],
    [8.9, 8.9],
    [-8.9, -8.9],
    [8.9, -8.9]
  ].forEach(([cx, cz]) => {
    const chhatri = createChhatri(2.45, 4.2, 4.3, marbleMat, goldMat, darkRecessMat);
    chhatri.position.set(cx, 22.5, cz);
    mausoleum.add(chhatri);
  });

  // Main Drum & Broad Bulbous Amrud Onion Dome (matching exact reference dome fullness)
  const mainDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(8.55, 8.75, 6.2, 56),
    marbleMat
  );
  mainDrum.position.y = 22.5 + 3.1;
  mainDrum.castShadow = true;
  mainDrum.receiveShadow = true;
  mausoleum.add(mainDrum);

  const drumBandLower = new THREE.Mesh(
    new THREE.CylinderGeometry(8.88, 8.88, 0.55, 56),
    inlayMat
  );
  drumBandLower.position.y = 22.5 + 1.0;
  mausoleum.add(drumBandLower);

  const drumBandUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(8.72, 8.72, 0.78, 56),
    inlayMat
  );
  drumBandUpper.position.y = 22.5 + 5.75;
  mausoleum.add(drumBandUpper);

  const mainDome = new THREE.Mesh(
    createOnionDomeGeometry(8.75, 17.6, 64, 1.15),
    marbleMat
  );
  mainDome.position.y = 22.5 + 6.0;
  mainDome.castShadow = true;
  mainDome.receiveShadow = true;
  mausoleum.add(mainDome);

  const mainFinial = createFinial(1.5, goldMat, marblePolishedMat);
  mainFinial.position.y = 22.5 + 6.0 + 17.6 * 0.96;
  mausoleum.add(mainFinial);

  // =========================================================================
  // 5. WESTERN MOSQUE (MASJID) & EASTERN JAWAB (placed wider on outer terrace)
  // =========================================================================
  const mosque = createSanctuaryHall(sandstoneMat, marbleMat, goldMat, darkRecessMat);
  mosque.position.set(-84, 2.0, terraceCenterZ);
  root.add(mosque);

  const jawab = createSanctuaryHall(sandstoneMat, marbleMat, goldMat, darkRecessMat);
  jawab.position.set(84, 2.0, terraceCenterZ);
  jawab.rotation.y = Math.PI;
  root.add(jawab);

  // =========================================================================
  // 6. CHARBAGH GARDENS, REALISTIC REFLECTING POOL, FOUNTAINS & WATER LILIES
  // =========================================================================
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(580, 520), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.02, 85);
  ground.receiveShadow = true;
  root.add(ground);

  // Weathered red sandstone walkways flanking the reflecting pool
  const centralWalk = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.16, 138), sandstoneMat);
  centralWalk.position.set(0, 0.06, 91);
  centralWalk.receiveShadow = true;
  root.add(centralWalk);

  const crossWalk = new THREE.Mesh(new THREE.BoxGeometry(200, 0.16, 12), sandstoneMat);
  crossWalk.position.set(0, 0.06, 86);
  crossWalk.receiveShadow = true;
  root.add(crossWalk);

  // Raised Red Sandstone & Marble Pool Curb Borders (matching reference image)
  const poolLength = 122;
  const poolCenterZ = 87;
  const poolWidth = 8.4;

  [-poolWidth / 2 - 0.35, poolWidth / 2 + 0.35].forEach((px) => {
    const border = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.44, poolLength), sandstoneMat);
    border.position.set(px, 0.22, poolCenterZ);
    border.receiveShadow = true;
    border.castShadow = true;
    root.add(border);
  });

  [poolCenterZ - poolLength / 2, poolCenterZ + poolLength / 2].forEach((pz) => {
    const endWall = new THREE.Mesh(new THREE.BoxGeometry(poolWidth + 1.4, 0.44, 0.7), sandstoneMat);
    endWall.position.set(0, 0.22, pz);
    root.add(endWall);
  });

  // Real-time Planar Mirror Reflector tinted in natural olive-emerald pond color
  const poolReflectorGeo = new THREE.PlaneGeometry(poolWidth, poolLength - 0.8);
  const poolReflector = new Reflector(poolReflectorGeo, {
    clipBias: 0.003,
    textureWidth: 1024,
    textureHeight: 1024,
    color: 0x4f5741
  });
  poolReflector.rotation.x = -Math.PI / 2;
  poolReflector.position.set(0, 0.26, poolCenterZ);
  root.add(poolReflector);

  // Animated water ripple surface layer over the mirror
  const waterNormalMap = createWaterNormalMap(5, 28);
  const poolOverlayMat = new THREE.MeshStandardMaterial({
    color: '#3f4a33',
    normalMap: waterNormalMap,
    normalScale: new THREE.Vector2(0.28, 0.28),
    transparent: true,
    opacity: 0.34,
    roughness: 0.06,
    metalness: 0.36,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  const poolOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(poolWidth, poolLength - 0.8),
    poolOverlayMat
  );
  poolOverlay.rotation.x = -Math.PI / 2;
  poolOverlay.position.set(0, 0.285, poolCenterZ);
  root.add(poolOverlay);

  // Subtle Hawz-i-Kawthar cross-channel marble deck at z = 86 (kept low so pool vista flows cleanly)
  const hawzGroup = new THREE.Group();
  hawzGroup.position.set(0, 0, 86);
  root.add(hawzGroup);

  const hawzOuterShape = new THREE.Shape();
  hawzOuterShape.moveTo(-7.8, -7.8);
  hawzOuterShape.lineTo(7.8, -7.8);
  hawzOuterShape.lineTo(7.8, 7.8);
  hawzOuterShape.lineTo(-7.8, 7.8);
  hawzOuterShape.closePath();

  const hawzInnerPool = new THREE.Path();
  hawzInnerPool.moveTo(-4.4, -4.4);
  hawzInnerPool.lineTo(-4.4, 4.4);
  hawzInnerPool.lineTo(4.4, 4.4);
  hawzInnerPool.lineTo(4.4, -4.4);
  hawzInnerPool.closePath();
  hawzOuterShape.holes.push(hawzInnerPool);

  const hawzDeck = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hawzOuterShape, { depth: 0.34, bevelEnabled: false }),
    marbleMat
  );
  hawzDeck.rotation.x = Math.PI / 2;
  hawzDeck.position.y = 0.36;
  hawzDeck.receiveShadow = true;
  hawzGroup.add(hawzDeck);

  // Carved Marble Fountain Vases down the center of the channel (just like reference photo!)
  const fountainZCoords = [38, 52, 66, 80, 96, 110, 122];
  const rippleRings = [];
  const rippleGeo = new THREE.RingGeometry(0.32, 0.44, 28);
  rippleGeo.rotateX(-Math.PI / 2);

  // Translucent shimmering vertical water-jet plumes rising from each marble fountain nozzle
  const waterJetMat = new THREE.MeshStandardMaterial({
    color: '#e8f5ff',
    transparent: true,
    opacity: 0.52,
    roughness: 0.1,
    metalness: 0.15,
    depthWrite: false
  });
  const waterJets = [];

  fountainZCoords.forEach((fz, idx) => {
    const vase = createMarbleFountainVase(marblePolishedMat);
    vase.position.set(0, 0.16, fz);
    root.add(vase);

    // Rising water jet stream from nozzle tip
    const jetMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.035, 1.05, 10, 1, true),
      waterJetMat
    );
    jetMesh.position.set(0, 1.98, fz);
    root.add(jetMesh);
    waterJets.push({ mesh: jetMesh, phase: idx * 0.7 });

    // Expanding concentric ripple rings around each fountain vase
    for (let r = 0; r < 2; r++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: '#dbe8df',
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const ring = new THREE.Mesh(rippleGeo, rMat);
      ring.position.set(0, 0.3, fz);
      root.add(ring);
      rippleRings.push({ mesh: ring, mat: rMat, phase: (idx * 0.23 + r * 0.5) % 1 });
    }
  });

  // Realistic Fountain Water Physics (Arcing water droplets + translucent spray plumes)
  const dropletsPerVase = 72;
  const totalDroplets = fountainZCoords.length * dropletsPerVase;
  const dropletPositions = new Float32Array(totalDroplets * 3);
  const dropletMeta = [];

  for (let v = 0; v < fountainZCoords.length; v++) {
    const fz = fountainZCoords[v];
    for (let i = 0; i < dropletsPerVase; i++) {
      const angle = (i / dropletsPerVase) * Math.PI * 2 + (i % 7) * 0.31;
      const radialSpeed = 0.24 + ((i * 17) % 10) * 0.068;
      const upSpeed = 2.05 + ((i * 13) % 10) * 0.11;
      const phase = ((i * 0.137 + v * 0.29) % 1.0);
      dropletMeta.push({ fz, angle, radialSpeed, upSpeed, phase });

      const idx = (v * dropletsPerVase + i) * 3;
      dropletPositions[idx] = 0;
      dropletPositions[idx + 1] = 1.48;
      dropletPositions[idx + 2] = fz;
    }
  }

  const fountainGeo = new THREE.BufferGeometry();
  fountainGeo.setAttribute('position', new THREE.BufferAttribute(dropletPositions, 3));
  const fountainMat = new THREE.PointsMaterial({
    color: '#f2f9ff',
    map: dropletTex,
    size: 0.32,
    transparent: true,
    opacity: 0.82,
    depthWrite: false
  });
  const fountainParticles = new THREE.Points(fountainGeo, fountainMat);
  root.add(fountainParticles);

  // Floating Water Lily Pads & Blooming White Lotus Flowers across the reflecting pool
  const padMatDark = new THREE.MeshStandardMaterial({ color: '#395723', roughness: 0.72 });
  const padMatLight = new THREE.MeshStandardMaterial({ color: '#567834', roughness: 0.68 });
  const lotusPetalMat = new THREE.MeshStandardMaterial({ color: '#faf8f2', roughness: 0.45 });
  const lotusCenterMat = new THREE.MeshStandardMaterial({ color: '#e3b842', roughness: 0.55 });

  const lilyPositions = [
    [-2.4, 126, true], [1.7, 124.5, false], [0.8, 127.2, true], [-1.3, 123, false],
    [-2.9, 118, false], [2.4, 117.2, true], [-1.7, 114.5, true], [2.8, 112.5, false],
    [-2.5, 108, false], [1.9, 106.5, true], [-1.5, 102.5, true], [2.5, 100.8, false],
    [-2.7, 97.5, false], [1.6, 94.2, true], [-2.1, 77.5, true], [2.4, 74.5, false],
    [-1.4, 70.2, false], [2.1, 67.5, true], [-2.6, 63.0, false], [1.8, 59.5, true],
    [-2.2, 55.2, false], [2.7, 50.8, false], [-1.6, 46.5, true], [2.2, 42.2, false],
    [-2.8, 128.5, false], [2.6, 128.0, false], [-0.9, 120.2, false], [1.4, 119.5, false],
    [-3.1, 115.2, false], [3.0, 114.8, false], [-0.7, 111.5, false], [1.2, 109.0, false],
    [-2.3, 104.2, false], [2.9, 103.8, false], [-1.8, 99.0, false], [1.5, 97.8, false],
    [-2.9, 93.2, false], [2.6, 92.4, false], [-2.2, 72.5, false], [1.7, 71.2, false],
    [-2.8, 66.2, false], [2.6, 64.8, false], [-1.9, 57.5, false], [2.3, 54.0, false],
    [-2.5, 48.2, false], [1.9, 45.0, false], [-2.0, 40.5, false], [2.5, 37.5, false]
  ];

  lilyPositions.forEach(([lx, lz, hasFlower], idx) => {
    const lily = createWaterLily(
      hasFlower,
      idx % 2 === 0 ? padMatDark : padMatLight,
      lotusPetalMat,
      lotusCenterMat,
      idx + 1
    );
    lily.position.set(lx, 0.305, lz);
    root.add(lily);
  });

  // Organic Bushy Cypress Tree Avenues flanking the walkways (matching reference photo)
  for (let z = 34; z <= 138; z += 13) {
    if (Math.abs(z - 86) < 9) continue;
    [-14.2, 14.2].forEach((tx, sideIdx) => {
      const h = 8.4 + ((z * 17) % 15) * 0.14;
      const tree = createOrganicCypress(h, cypressMat, z + sideIdx * 3.1);
      tree.position.set(tx, 0, z);
      root.add(tree);
    });
  }

  // Secondary garden trees in outer Charbagh quadrants
  const gardenTrees = [
    [-42, 48], [-64, 62], [-46, 114], [-68, 128],
    [42, 48], [64, 62], [46, 114], [68, 128]
  ];
  gardenTrees.forEach(([tx, tz], idx) => {
    const cluster = new THREE.Group();
    const canopyMat = new THREE.MeshStandardMaterial({
      color: idx % 2 === 0 ? '#314b22' : '#3a5728',
      map: cypressTex,
      roughness: 0.92
    });
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.42, 3.2, 8),
      new THREE.MeshStandardMaterial({ color: '#423020', roughness: 0.95 })
    );
    trunk.position.y = 1.6;
    trunk.castShadow = true;
    cluster.add(trunk);

    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(3.4, 2), canopyMat);
    canopy.position.y = 4.4;
    canopy.scale.set(1.25, 0.88, 1.25);
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    cluster.add(canopy);

    cluster.position.set(tx, 0, tz);
    root.add(cluster);
  });

  // =========================================================================
  // 7. GREAT GATEHOUSE (DARWAZA-I-RAUZA) AT SOUTH END (z = 164)
  // =========================================================================
  const gatehouse = new THREE.Group();
  gatehouse.position.set(0, 0, 164);
  root.add(gatehouse);

  const gateCenter = new THREE.Mesh(
    createArchPanelGeometry(26, 22, 11.5, 15.5, 8.0),
    sandstoneMat
  );
  gateCenter.castShadow = true;
  gateCenter.receiveShadow = true;
  gatehouse.add(gateCenter);

  [-21, 21].forEach((gx) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 7.5), sandstoneMat);
    wing.position.set(gx, 7, 0);
    wing.castShadow = true;
    wing.receiveShadow = true;
    gatehouse.add(wing);
  });

  for (let i = -4; i <= 4; i++) {
    const miniDome = new THREE.Mesh(createOnionDomeGeometry(0.95, 1.6, 16, 1.12), marbleMat);
    miniDome.position.set(i * 2.5, 22.0, 0);
    gatehouse.add(miniDome);
  }

  // =========================================================================
  // 8. YAMUNA RIVERBANK & DISTANT HORIZON
  // =========================================================================
  const riverSlope = new THREE.Mesh(new THREE.BoxGeometry(580, 2.2, 18), sandstoneMat);
  riverSlope.position.set(0, -1.0, -52);
  root.add(riverSlope);

  const yamunaNormal = createWaterNormalMap(18, 10);
  const yamunaMat = new THREE.MeshStandardMaterial({
    color: '#2d5066',
    normalMap: yamunaNormal,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughness: 0.14,
    metalness: 0.55,
    envMapIntensity: 1.25
  });
  const yamunaRiver = new THREE.Mesh(new THREE.PlaneGeometry(620, 240), yamunaMat);
  yamunaRiver.rotation.x = -Math.PI / 2;
  yamunaRiver.position.set(0, -1.35, -172);
  yamunaRiver.receiveShadow = true;
  root.add(yamunaRiver);

  // Subtle distant treeline / Agra horizon behind the complex (matches reference horizon)
  const farShore = new THREE.Mesh(
    new THREE.BoxGeometry(620, 2.4, 140),
    new THREE.MeshStandardMaterial({ color: '#475743', roughness: 0.96 })
  );
  farShore.position.set(0, -0.7, -330);
  root.add(farShore);

  // =========================================================================
  // ANIMATION LOOP (Water ripples, parabolic fountain arcs & expanding rings)
  // =========================================================================
  function update(elapsed) {
    waterNormalMap.offset.y = -elapsed * 0.025;
    waterNormalMap.offset.x = Math.sin(elapsed * 0.35) * 0.012;
    yamunaNormal.offset.x = elapsed * 0.018;

    // Parabolic fountain water trajectories from each marble vase tip
    const posAttr = fountainGeo.attributes.position;
    const g = 5.4;
    for (let i = 0; i < totalDroplets; i++) {
      const m = dropletMeta[i];
      const life = (elapsed * 0.95 + m.phase) % 1.0;
      const t = life * 0.82;
      const y = 1.46 + m.upSpeed * t - 0.5 * g * t * t;
      const r = m.radialSpeed * t;

      const px = Math.cos(m.angle) * r;
      const pz = m.fz + Math.sin(m.angle) * r;
      posAttr.setXYZ(i, px, Math.max(0.28, y), pz);
    }
    posAttr.needsUpdate = true;

    // Animate shimmering vertical fountain water jet plumes
    waterJets.forEach((jet) => {
      const pulse = 0.88 + 0.16 * Math.sin(elapsed * 9.5 + jet.phase);
      jet.mesh.scale.set(1, pulse, 1);
      jet.mesh.position.y = 1.48 + 0.52 * pulse;
    });

    // Expanding concentric ripple rings on water surface around fountains
    rippleRings.forEach((ring) => {
      const prog = (elapsed * 0.48 + ring.phase) % 1.0;
      const sc = 0.8 + prog * 3.4;
      ring.mesh.scale.set(sc, sc, sc);
      ring.mat.opacity = (1 - prog) * 0.32;
    });
  }

  return {
    root,
    sanctuaryLight,
    lanternBody,
    poolReflector,
    yamunaMat,
    poolOverlayMat,
    update
  };
}
