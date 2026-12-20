// human-avatar.js - 3D human avatar mesh, movement, facing direction & eye-level helpers

function createHumanMesh(startPos = new THREE.Vector3(0, 0.2, -16.5)) {
  const avatar = new THREE.Group();

  const suitMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4, metalness: 0.2 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.6 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.9, 0.36), suitMat);
  torso.position.y = 1.15;
  avatar.add(torso);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 20), skinMat);
  head.position.y = 1.92;
  avatar.add(head);

  // Visor / glasses detail facing +Z local forward
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.12), darkMat);
  visor.position.set(0, 1.95, 0.22);
  avatar.add(visor);

  // Left & Right Arms
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.75, 0.22), suitMat);
  leftArm.position.set(-0.46, 1.18, 0);
  avatar.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.75, 0.22), suitMat);
  rightArm.position.set(0.46, 1.18, 0);
  avatar.add(rightArm);

  // Left & Right Legs
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 0.26), darkMat);
  leftLeg.position.set(-0.18, 0.375, 0);
  avatar.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 0.26), darkMat);
  rightLeg.position.set(0.18, 0.375, 0);
  avatar.add(rightLeg);

  avatar.userData = {
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    walkCycle: 0
  };

  avatar.position.copy(startPos);
  return avatar;
}

function moveHumanTo(avatar, targetPos) {
  if (!avatar || !targetPos) return;
  avatar.position.copy(targetPos);
}

function faceHumanToward(avatar, targetPos) {
  if (!avatar || !targetPos) return;
  const dx = targetPos.x - avatar.position.x;
  const dz = targetPos.z - avatar.position.z;
  if (Math.hypot(dx, dz) > 0.001) {
    avatar.rotation.y = Math.atan2(dx, dz);
  }
}

function animateHumanWalk(avatar, delta = 0.05) {
  if (!avatar || !avatar.userData) return;
  const d = avatar.userData;
  d.walkCycle += delta * 8;
  const swing = Math.sin(d.walkCycle) * 0.45;

  if (d.leftLeg) d.leftLeg.rotation.x = swing;
  if (d.rightLeg) d.rightLeg.rotation.x = -swing;
  if (d.leftArm) d.leftArm.rotation.x = -swing * 0.75;
  if (d.rightArm) d.rightArm.rotation.x = swing * 0.75;
}

function resetHumanPose(avatar) {
  if (!avatar || !avatar.userData) return;
  const d = avatar.userData;
  d.walkCycle = 0;
  if (d.leftLeg) d.leftLeg.rotation.x = 0;
  if (d.rightLeg) d.rightLeg.rotation.x = 0;
  if (d.leftArm) d.leftArm.rotation.x = 0;
  if (d.rightArm) d.rightArm.rotation.x = 0;
}

function getHumanEyePosition(avatar) {
  if (!avatar) return new THREE.Vector3(0, 1.85, 0);
  return new THREE.Vector3(
    avatar.position.x,
    avatar.position.y + 1.65,
    avatar.position.z
  );
}

function getHumanForwardTarget(avatar, distance = 6) {
  const eye = getHumanEyePosition(avatar);
  if (!avatar) return eye.clone().add(new THREE.Vector3(0, 0, distance));

  const yaw = avatar.rotation.y || 0;
  return new THREE.Vector3(
    eye.x + Math.sin(yaw) * distance,
    eye.y - 0.15,
    eye.z + Math.cos(yaw) * distance
  );
}