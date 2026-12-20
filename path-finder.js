// path-finder.js - Route generation with Block A-G start points, Level 2, Level 3 & Level 4 waypoints, custom path color & one-shot walk animation

const DEFAULT_CORRIDOR_WAYPOINTS = {
  // Ground Floor Block C
  'CG-01': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 5.5, y: 0.2, z: -13.5 },
    { x: 6.5, y: 0.2, z: -13.5 }
  ],
  'CG-02': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 9.5, y: 0.2, z: -11.5 },
    { x: 11.5, y: 0.2, z: -6.5 },
    { x: 13.5, y: 0.2, z: -6.5 }
  ],
  'CG-03': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 9.5, y: 0.2, z: 11.5 },
    { x: 11.5, y: 0.2, z: 4.5 },
    { x: 13.5, y: 0.2, z: 4.5 }
  ],
  'CG-04': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 5.5, y: 0.2, z: 13.5 },
    { x: 8.5, y: 0.2, z: 12.5 }
  ],
  'CG-05': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 1.5, y: 0.2, z: 13.5 },
    { x: 2.0, y: 0.2, z: 15.0 }
  ],
  'CG-06': [
    { x: -12.5, y: 0.2, z: 11.5 },
    { x: -6.5, y: 0.2, z: 13.5 },
    { x: -9.5, y: 0.2, z: 13.5 }
  ],

  // Level C1
  'C-101': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 5.5, y: 2.5, z: -11.5 },
    { x: 8.5, y: 6.7, z: -13.5 },
    { x: -12.5, y: 6.7, z: -10.5 }
  ],
  'C-102': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 8.5, y: 6.7, z: -13.5 },
    { x: -2.0, y: 6.7, z: -15.5 }
  ],
  'C-103': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 8.5, y: 6.7, z: -13.5 },
    { x: 14.5, y: 6.7, z: -7.5 }
  ],
  'C-104': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 7.5, y: 6.7, z: 13.5 },
    { x: 13.5, y: 6.7, z: 11.5 }
  ],
  'C-105': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 7.5, y: 6.7, z: 13.5 },
    { x: -1.5, y: 6.7, z: 15.5 }
  ],
  'C-106': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 7.5, y: 6.7, z: 13.5 },
    { x: -12.5, y: 6.7, z: 11.0 }
  ],
  'C-107': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 8.5, y: 6.7, z: -13.5 },
    { x: -15.5, y: 6.7, z: 3.5 }
  ],
  'C-113': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 8.5, y: 6.7, z: -13.5 },
    { x: 3.0, y: 6.7, z: -6.5 }
  ],
  'C-115': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 8.5, y: 6.7, z: -13.5 },
    { x: 3.0, y: 6.7, z: 0.5 }
  ],
  'C-123': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 7.5, y: 6.7, z: 13.5 },
    { x: 3.5, y: 6.7, z: 6.5 }
  ],

  // Block C Level 2
  'C-201': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 6.7, z: -15.5 },
    { x: 10.5, y: 13.2, z: -15.5 },
    { x: -5.5, y: 13.2, z: -7.5 }
  ],
  'C-202': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 6.7, z: -15.5 },
    { x: 10.5, y: 13.2, z: -15.5 },
    { x: -3.5, y: 13.2, z: -1.0 }
  ],
  'C-203': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 6.5, y: 6.7, z: 17.5 },
    { x: 6.5, y: 13.2, z: 17.5 },
    { x: -3.5, y: 13.2, z: 5.5 }
  ],
  'C-204': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 6.5, y: 6.7, z: 17.5 },
    { x: 6.5, y: 13.2, z: 17.5 },
    { x: -3.5, y: 13.2, z: 11.5 }
  ],
  'C-205': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: -16.5, y: 6.7, z: 2.5 },
    { x: -16.5, y: 13.2, z: 2.5 },
    { x: -9.5, y: 13.2, z: 5.5 }
  ],
  'C-206': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: -16.5, y: 6.7, z: 2.5 },
    { x: -16.5, y: 13.2, z: 2.5 },
    { x: -9.5, y: 13.2, z: -1.0 }
  ],
  'C-207': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 6.7, z: -15.5 },
    { x: 10.5, y: 13.2, z: -15.5 },
    { x: 5.5, y: 13.2, z: -7.5 }
  ],
  'C-208': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 16.5, y: 6.7, z: 3.5 },
    { x: 16.5, y: 13.2, z: 3.5 },
    { x: 7.5, y: 13.2, z: -0.5 }
  ],
  'C-209': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 16.5, y: 6.7, z: 3.5 },
    { x: 16.5, y: 13.2, z: 3.5 },
    { x: 7.5, y: 13.2, z: 5.5 }
  ],
  'C-210': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 6.5, y: 6.7, z: 17.5 },
    { x: 6.5, y: 13.2, z: 17.5 },
    { x: 5.5, y: 13.2, z: 11.5 }
  ],
  'C-211': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 6.7, z: -15.5 },
    { x: 10.5, y: 13.2, z: -15.5 },
    { x: 1.5, y: 13.2, z: 2.5 }
  ],
  'C-214': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 6.7, z: -15.5 },
    { x: 10.5, y: 13.2, z: -15.5 },
    { x: 1.0, y: 13.2, z: -18.5 }
  ],
  'C-215': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 16.5, y: 6.7, z: 3.5 },
    { x: 16.5, y: 13.2, z: 3.5 },
    { x: 15.5, y: 13.2, z: -8.5 }
  ],
  'C-216': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 16.5, y: 6.7, z: 3.5 },
    { x: 16.5, y: 13.2, z: 3.5 },
    { x: 13.5, y: 13.2, z: 13.5 }
  ],
  'C-217': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 6.5, y: 6.7, z: 17.5 },
    { x: 6.5, y: 13.2, z: 17.5 },
    { x: -2.5, y: 13.2, z: 19.5 }
  ],
  'C-218': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: -16.5, y: 6.7, z: 2.5 },
    { x: -16.5, y: 13.2, z: 2.5 },
    { x: -15.5, y: 13.2, z: 11.5 }
  ],
  'C-219': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: -16.5, y: 6.7, z: 2.5 },
    { x: -16.5, y: 13.2, z: 2.5 },
    { x: -16.5, y: 13.2, z: -6.5 }
  ],

  // Block C Level 3
  'C-301': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 13.2, z: -15.5 },
    { x: 10.5, y: 19.7, z: -15.5 },
    { x: 0.0, y: 19.7, z: -6.5 }
  ],
  'C-302': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 6.5, y: 13.2, z: 17.5 },
    { x: 6.5, y: 19.7, z: 17.5 },
    { x: 0.0, y: 19.7, z: 6.5 }
  ],
  'C-307': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 16.5, y: 13.2, z: 3.5 },
    { x: 16.5, y: 19.7, z: 3.5 },
    { x: 14.5, y: 19.7, z: 10.5 }
  ],
  'C-308': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 16.5, y: 13.2, z: 3.5 },
    { x: 16.5, y: 19.7, z: 3.5 },
    { x: 15.5, y: 19.7, z: -8.5 }
  ],
  'C-309': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 13.2, z: -15.5 },
    { x: 10.5, y: 19.7, z: -15.5 },
    { x: 3.5, y: 19.7, z: -18.5 }
  ],
  'C-310': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 13.2, z: -15.5 },
    { x: 10.5, y: 19.7, z: -15.5 },
    { x: -3.5, y: 19.7, z: -18.5 }
  ],
  'C-311': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: -16.5, y: 13.2, z: 2.5 },
    { x: -16.5, y: 19.7, z: 2.5 },
    { x: -16.5, y: 19.7, z: -8.5 }
  ],
  'C-313': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: -16.5, y: 13.2, z: 2.5 },
    { x: -16.5, y: 19.7, z: 2.5 },
    { x: -17.5, y: 19.7, z: 4.5 }
  ],
  'C-314': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: -16.5, y: 13.2, z: 2.5 },
    { x: -16.5, y: 19.7, z: 2.5 },
    { x: -16.5, y: 19.7, z: 9.5 }
  ],
  'C-315': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: -16.5, y: 13.2, z: 2.5 },
    { x: -16.5, y: 19.7, z: 2.5 },
    { x: -13.5, y: 19.7, z: 14.5 }
  ],
  'C-316': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 6.5, y: 13.2, z: 17.5 },
    { x: 6.5, y: 19.7, z: 17.5 },
    { x: 0.0, y: 19.7, z: 19.5 }
  ],

  // Block C Level 4 (from blueprint)
  'C-401': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 16.5, y: 19.7, z: 3.5 },
    { x: 16.5, y: 26.2, z: 3.5 },
    { x: 6.5, y: 26.2, z: -2.0 }
  ],
  'C-402': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 16.5, y: 19.7, z: 3.5 },
    { x: 16.5, y: 26.2, z: 3.5 },
    { x: 15.5, y: 26.2, z: -9.5 }
  ],
  'C-404': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 19.7, z: -15.5 },
    { x: 10.5, y: 26.2, z: -15.5 },
    { x: 13.5, y: 26.2, z: -11.5 }
  ],
  'C-405': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 19.7, z: -15.5 },
    { x: 10.5, y: 26.2, z: -15.5 },
    { x: -4.5, y: 26.2, z: -8.5 }
  ],
  'C-406': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: -16.5, y: 19.7, z: 2.5 },
    { x: -16.5, y: 26.2, z: 2.5 },
    { x: -16.5, y: 26.2, z: 9.5 }
  ],
  'C-407': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: -16.5, y: 19.7, z: 2.5 },
    { x: -16.5, y: 26.2, z: 2.5 },
    { x: -7.5, y: 26.2, z: -1.0 }
  ],
  'C-409': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: -16.5, y: 19.7, z: 2.5 },
    { x: -16.5, y: 26.2, z: 2.5 },
    { x: -6.5, y: 26.2, z: 8.5 }
  ],
  'C-410': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 16.5, y: 19.7, z: 3.5 },
    { x: 16.5, y: 26.2, z: 3.5 },
    { x: 13.5, y: 26.2, z: 11.5 }
  ],
  'C-411': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 6.5, y: 19.7, z: 17.5 },
    { x: 6.5, y: 26.2, z: 17.5 },
    { x: 2.5, y: 26.2, z: 10.5 }
  ],
  'C-412': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 16.5, y: 19.7, z: 3.5 },
    { x: 16.5, y: 26.2, z: 3.5 },
    { x: 15.5, y: 26.2, z: 13.5 }
  ],
  'C-413': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 16.5, y: 19.7, z: 3.5 },
    { x: 16.5, y: 26.2, z: 3.5 },
    { x: 6.5, y: 26.2, z: 4.5 }
  ],
  'C-414': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 6.5, y: 19.7, z: 17.5 },
    { x: 6.5, y: 26.2, z: 17.5 },
    { x: -1.5, y: 26.2, z: 3.5 }
  ],
  'C-415': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 6.5, y: 19.7, z: 17.5 },
    { x: 6.5, y: 26.2, z: 17.5 },
    { x: 2.5, y: 26.2, z: 4.5 }
  ],
  'C-417': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 19.7, z: -15.5 },
    { x: 10.5, y: 26.2, z: -15.5 },
    { x: 2.5, y: 26.2, z: -2.0 }
  ],
  'C-418': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 19.7, z: -15.5 },
    { x: 10.5, y: 26.2, z: -15.5 },
    { x: -1.5, y: 26.2, z: -2.5 }
  ],
  'C-433': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 19.7, z: -15.5 },
    { x: 10.5, y: 26.2, z: -15.5 },
    { x: 2.5, y: 26.2, z: -8.5 }
  ],
  'C-450': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: 10.5, y: 19.7, z: -15.5 },
    { x: 10.5, y: 26.2, z: -15.5 },
    { x: -1.0, y: 26.2, z: -19.5 }
  ],
  'C-470': [
    { x: 0, y: 0.2, z: -16.5 },
    { x: -16.5, y: 19.7, z: 2.5 },
    { x: -16.5, y: 26.2, z: 2.5 },
    { x: -16.5, y: 26.2, z: -8.5 }
  ],
  'C-480': [
    { x: 0, y: 0.2, z: 16.5 },
    { x: 6.5, y: 19.7, z: 17.5 },
    { x: 6.5, y: 26.2, z: 17.5 },
    { x: -1.0, y: 26.2, z: 19.5 }
  ],

  // Block B Target
  'B-01-01': [
    { x: -28, y: 0.2, z: -12 },
    { x: -48, y: 0.2, z: -24 }
  ]
};

const BLOCK_START_FALLBACKS = {
  'Block-A': { x: 26, y: 0.2, z: -18 },
  'Block-B': { x: -28, y: 0.2, z: -12 },
  'Block-C': { x: 0, y: 0.2, z: 0 },
  'Block-D': { x: 24, y: 0.2, z: 14 },
  'Block-E': { x: -20, y: 0.2, z: 22 },
  'Block-F': { x: 12, y: 0.2, z: 28 },
  'Block-G': { x: -34, y: 0.2, z: 10 }
};

let CORRIDOR_WAYPOINTS = JSON.parse(JSON.stringify(DEFAULT_CORRIDOR_WAYPOINTS));

class PathFinderController {
  constructor(scene, avatar, onComplete = null) {
    this.scene = scene;
    this.avatar = avatar;
    this.onComplete = onComplete;
    this.pathMesh = null;
    this.curve = null;
    this.playing = false;
    this.progress = 0;
    this.speed = (typeof ADMIN_SETTINGS !== 'undefined' && typeof ADMIN_SETTINGS.walkSpeed === 'number')
      ? ADMIN_SETTINGS.walkSpeed
      : 0.0011;
    this.pathColor = (typeof ADMIN_SETTINGS !== 'undefined' && ADMIN_SETTINGS.pathColor)
      ? ADMIN_SETTINGS.pathColor
      : '#06b6d4';
  }

  setPathColor(hexColor) {
    this.pathColor = hexColor;
    if (this.pathMesh && this.pathMesh.material) {
      this.pathMesh.material.color.set(hexColor);
      this.pathMesh.material.emissive.set(hexColor).multiplyScalar(0.45);
      this.pathMesh.material.needsUpdate = true;
    }
  }

  clearPath() {
    if (this.pathMesh) {
      this.scene.remove(this.pathMesh);
      this.pathMesh = null;
    }
    this.curve = null;
    this.playing = false;
    this.progress = 0;
    if (this.avatar && typeof resetHumanPose === 'function') {
      resetHumanPose(this.avatar);
    }
  }

  resolveStartBlock(startBlockKey) {
    const raw = (typeof CAMPUS_BLOCKS !== 'undefined' && CAMPUS_BLOCKS[startBlockKey])
      || BLOCK_START_FALLBACKS[startBlockKey]
      || BLOCK_START_FALLBACKS['Block-C'];
    const fallback = BLOCK_START_FALLBACKS[startBlockKey] || BLOCK_START_FALLBACKS['Block-C'];
    return {
      x: typeof raw.x === 'number' ? raw.x : fallback.x,
      y: typeof raw.y === 'number' ? raw.y : fallback.y,
      z: typeof raw.z === 'number' ? raw.z : fallback.z
    };
  }

  planRoute(startBlockKey, destCode) {
    const startBlock = this.resolveStartBlock(startBlockKey);
    const targetRoom = (typeof CLASSROOMS !== 'undefined' && CLASSROOMS[destCode])
      || Object.values(CLASSROOMS)[0];

    this.clearPath();

    const startVec = new THREE.Vector3(startBlock.x, startBlock.y, startBlock.z);
    const savedNodes = CORRIDOR_WAYPOINTS[targetRoom.code];
    let points = [];

    if (savedNodes && savedNodes.length > 0) {
      const customVecs = savedNodes.map(
        (pt) => new THREE.Vector3(Number(pt.x), Number(pt.y || 0.2), Number(pt.z))
      );
      points = targetRoom.block === 'Block-B'
        ? [startVec, ...customVecs]
        : [startVec, new THREE.Vector3(-22, 0.2, 0), ...customVecs];
    } else if (targetRoom.block === 'Block-B') {
      points = [
        startVec,
        new THREE.Vector3(-28, 0.2, -12),
        new THREE.Vector3(targetRoom.x, targetRoom.y, targetRoom.z)
      ];
    } else {
      points = [
        startVec,
        new THREE.Vector3(-22, 0.2, 0),
        new THREE.Vector3(targetRoom.x, targetRoom.y, targetRoom.z)
      ];
    }

    this.curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.2);
    const tubeGeo = new THREE.TubeGeometry(this.curve, 80, 0.22, 8, false);
    const baseCol = new THREE.Color(this.pathColor);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: baseCol,
      emissive: baseCol.clone().multiplyScalar(0.45)
    });
    this.pathMesh = new THREE.Mesh(tubeGeo, tubeMat);
    this.scene.add(this.pathMesh);

    moveHumanTo(this.avatar, points[0]);
    if (points.length > 1 && typeof faceHumanToward === 'function') {
      faceHumanToward(this.avatar, points[1]);
    }

    this.progress = 0;
    this.playing = true;
    this.updatePlayIcon();
  }

  replay() {
    if (!this.curve || !this.avatar) return false;
    this.progress = 0;
    const startPt = this.curve.getPoint(0);
    moveHumanTo(this.avatar, startPt);
    if (typeof faceHumanToward === 'function') {
      faceHumanToward(this.avatar, this.curve.getPoint(0.02));
    }
    if (typeof resetHumanPose === 'function') {
      resetHumanPose(this.avatar);
    }
    this.playing = true;
    this.updatePlayIcon();
    return true;
  }

  togglePlay() {
    if (!this.curve) return;
    if (this.progress >= 1 && !this.playing) {
      this.replay();
      return;
    }
    this.playing = !this.playing;
    this.updatePlayIcon();
  }

  reset() {
    this.playing = false;
    this.progress = 0;
    if (this.curve) {
      const startPt = this.curve.getPoint(0);
      moveHumanTo(this.avatar, startPt);
      if (typeof faceHumanToward === 'function') {
        faceHumanToward(this.avatar, this.curve.getPoint(0.02));
      }
    }
    if (this.avatar && typeof resetHumanPose === 'function') {
      resetHumanPose(this.avatar);
    }
    this.updatePlayIcon();
  }

  update() {
    if (!this.playing || !this.curve || !this.avatar) return;

    this.progress = Math.min(1, this.progress + this.speed);

    const currentPt = this.curve.getPoint(this.progress);
    this.avatar.position.copy(currentPt);

    if (this.progress < 1) {
      const lookT = Math.min(1, this.progress + 0.02);
      const nextPt = this.curve.getPoint(lookT);
      if (typeof faceHumanToward === 'function') {
        faceHumanToward(this.avatar, nextPt);
      }
      if (typeof animateHumanWalk === 'function') {
        animateHumanWalk(this.avatar, 0.045);
      }
    } else {
      // Arrived at destination—stop instead of repeating
      this.playing = false;
      if (typeof resetHumanPose === 'function') {
        resetHumanPose(this.avatar);
      }
      this.updatePlayIcon();
      if (typeof this.onComplete === 'function') {
        this.onComplete();
      }
    }
  }

  updatePlayIcon() {
    const btn = document.getElementById('btn-play');
    if (!btn) return;
    btn.innerHTML = this.playing
      ? '<i class="fa-solid fa-pause text-sm"></i>'
      : '<i class="fa-solid fa-play text-sm"></i>';
  }
}