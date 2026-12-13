import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * Real 11-course / 3-semester structure grounded in the MADAD repository
 * documentation and Studio screenshots (static showcase dataset).
 */
const COURSES = [
  // Semester 1
  {
    id: 'calc',
    name: 'Calculus',
    semester: 1,
    pos: [18, 4, -8],
    radius: 7.5,
    hue: '#8ec5fc',
    topics: 9,
    passages: 3420,
    stability: 22,
    sampleTopics: ['Limits & Continuity', 'Chain Rule & Derivatives', 'Riemann Integration'],
  },
  {
    id: 'discrete',
    name: 'Discrete Mathematics',
    semester: 1,
    pos: [14, -4, 4],
    radius: 8.2,
    hue: '#8be0b8',
    topics: 10,
    passages: 3890,
    stability: 18,
    sampleTopics: ['Propositional Logic', 'Graph Coloring & Trees', 'Recurrence Relations'],
  },
  {
    id: 'it',
    name: 'Information Technology',
    semester: 1,
    pos: [10, 8, 5],
    radius: 6.4,
    hue: '#b9a6f6',
    topics: 8,
    passages: 2710,
    stability: 31,
    sampleTopics: ['Boolean Algebra Intro', 'SQL Injection Basics', 'Version Control Systems'],
  },
  {
    id: 'eng',
    name: 'Functional English',
    semester: 1,
    pos: [5, 2, 11],
    radius: 5.5,
    hue: '#ebaa7d',
    topics: 6,
    passages: 1840,
    stability: 38,
    sampleTopics: ['Academic Cohesion', 'Technical Précis', 'Argument Structure'],
  },

  // Semester 2
  {
    id: 'oop',
    name: 'Object Oriented Programming',
    semester: 2,
    pos: [-14, -4, 6],
    radius: 9.4,
    hue: '#f2cc8f',
    topics: 11,
    passages: 5120,
    stability: 16,
    sampleTopics: ['Polymorphism & Interfaces', 'Exception Handling in Java', 'Thread Synchronization'],
  },
  {
    id: 'dbs',
    name: 'Database Systems',
    semester: 2,
    pos: [-24, -6, -4],
    radius: 8.6,
    hue: '#5fd4c3',
    topics: 11,
    passages: 4680,
    stability: 14,
    sampleTopics: ['Primary & Candidate Keys', 'Third Normal Form (3NF)', 'B+ Tree Indexing & ACID'],
  },
  {
    id: 'dld',
    name: 'Digital Logic Design',
    semester: 2,
    pos: [-19, 6, -9],
    radius: 7.4,
    hue: '#a495eb',
    topics: 9,
    passages: 3560,
    stability: 19,
    sampleTopics: ['Boolean Functions & K-Maps', 'NAND Universal Gates', 'Sequential Flip-Flops'],
  },
  {
    id: 'linalg',
    name: 'Linear Algebra',
    semester: 2,
    pos: [-9, 7, -11],
    radius: 7.8,
    hue: '#eb9ba4',
    topics: 10,
    passages: 3910,
    stability: 15,
    sampleTopics: ['Eigenvalues & Diagonalization', 'Orthogonal Projections', 'Null Space & Rank'],
  },
  {
    id: 'mvc',
    name: 'Multivariable Calculus',
    semester: 2,
    pos: [-6, -2, -1],
    radius: 7.2,
    hue: '#e6c384',
    topics: 9,
    passages: 3640,
    stability: 12,
    sampleTopics: ['Triple Integrals', 'Polar & Cylindrical Coords', 'Curvature & Stokes Theorem'],
  },

  // Semester 3
  {
    id: 'prob',
    name: 'Probability & Statistics',
    semester: 3,
    pos: [1, 14, -15],
    radius: 7.6,
    hue: '#88b4ff',
    topics: 9,
    passages: 3490,
    stability: 11,
    sampleTopics: ['Random Variables & Bayes', 'Maximum Likelihood', 'Confidence Intervals'],
  },
  {
    id: 'edt',
    name: 'Experimental Design',
    semester: 3,
    pos: [10, 15, -18],
    radius: 6.2,
    hue: '#9bd2ee',
    topics: 9,
    passages: 2699,
    stability: 9,
    sampleTopics: ['Experimental Design Techniques', 'ANOVA Variance Partition', 'Factorial Blocking'],
  },
];

// Deterministic PRNG so the star sky is reproducible and visually balanced
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function initKnowledgeUniverse({
  canvas,
  labelsContainer,
  modeButtons,
  semButtons,
  fsrsHud,
  fsrsSlider,
  fsrsReadout,
  inspectorTitle,
  inspectorBody,
  inspectorMetrics,
  inspectorBadge,
  coursePillsContainer,
  resetBtn,
}) {
  if (!canvas) return null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05040c);

  const camera = new THREE.PerspectiveCamera(46, 1, 0.5, 450);
  const defaultCamPos = new THREE.Vector3(4, 15, 49);
  const defaultTarget = new THREE.Vector3(-1, 2, -3);
  camera.position.copy(defaultCamPos);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 12;
  controls.maxDistance = 95;
  controls.autoRotate = !reducedMotion;
  controls.autoRotateSpeed = 0.28;
  controls.target.copy(defaultTarget);

  const rand = mulberry32(20261212);

  // --- Soft Radial Texture for Nebula Clouds ---
  function makeNebulaTexture() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,0.75)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.28)');
    g.addColorStop(0.65, 'rgba(255,255,255,0.06)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  }
  const cloudTex = makeNebulaTexture();

  // --- Build Course Nebula Clouds + Passage Stars ---
  const starsPerCourse = 175;
  const totalStars = COURSES.length * starsPerCourse;

  const positions = new Float32Array(totalStars * 3);
  const colors = new Float32Array(totalStars * 3);
  const seeds = new Float32Array(totalStars);
  const courseIdx = new Float32Array(totalStars);
  const stabilityAttr = new Float32Array(totalStars);
  const ageAttr = new Float32Array(totalStars);
  const hitAttr = new Float32Array(totalStars);
  const muteAttr = new Float32Array(totalStars);

  const clouds = [];
  const starAnchorsByCourse = new Map();
  const tmpColor = new THREE.Color();

  COURSES.forEach((course, ci) => {
    const baseCol = new THREE.Color(course.hue);
    const anchors = [];

    // Create 3-4 sub-topic cluster hubs per course
    const subHubs = [];
    for (let h = 0; h < 4; h++) {
      const a = (h / 4) * Math.PI * 2 + rand() * 0.8;
      const dist = course.radius * (0.28 + rand() * 0.34);
      subHubs.push(
        new THREE.Vector3(
          course.pos[0] + Math.cos(a) * dist,
          course.pos[1] + (rand() - 0.5) * course.radius * 0.55,
          course.pos[2] + Math.sin(a) * dist,
        ),
      );
    }

    // Soft glowing nebula sprite per course
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: cloudTex,
        color: baseCol.clone(),
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    sprite.position.set(...course.pos);
    sprite.scale.setScalar(course.radius * 2.3);
    scene.add(sprite);
    clouds.push({ sprite, course, ci, baseCol });

    for (let s = 0; s < starsPerCourse; s++) {
      const i = ci * starsPerCourse + s;
      const hub = subHubs[s % subHubs.length];
      // Gaussian-like cluster dispersion
      const gx = (rand() + rand() + rand() - 1.5) * course.radius * 0.48;
      const gy = (rand() + rand() + rand() - 1.5) * course.radius * 0.36;
      const gz = (rand() + rand() + rand() - 1.5) * course.radius * 0.48;

      const px = hub.x + gx;
      const py = hub.y + gy;
      const pz = hub.z + gz;

      positions[i * 3] = px;
      positions[i * 3 + 1] = py;
      positions[i * 3 + 2] = pz;

      if (s < 8) {
        anchors.push(new THREE.Vector3(px, py, pz));
      }

      tmpColor.copy(baseCol).lerp(new THREE.Color('#ffffff'), rand() * 0.38);
      tmpColor.toArray(colors, i * 3);

      seeds[i] = rand();
      courseIdx[i] = ci;
      // Vary stability around course baseline so individual topics cool naturally
      stabilityAttr[i] = Math.max(4, course.stability * (0.65 + rand() * 0.85));
      ageAttr[i] = rand() * 6.0;
    }

    starAnchorsByCourse.set(course.id, anchors);
  });

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  starGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  starGeo.setAttribute('aCourse', new THREE.BufferAttribute(courseIdx, 1));
  starGeo.setAttribute('aStability', new THREE.BufferAttribute(stabilityAttr, 1));
  starGeo.setAttribute('aAge', new THREE.BufferAttribute(ageAttr, 1));
  starGeo.setAttribute('aHit', new THREE.BufferAttribute(hitAttr, 1));
  starGeo.setAttribute('aMute', new THREE.BufferAttribute(muteAttr, 1));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: 1 },
    uMemMode: { value: 0 },
    uDay: { value: 0 },
    uDim: { value: 0 },
    uFocusCourse: { value: -1 },
  };

  // Shader implements MADAD's FSRS-4.5 forgetting curve & stellar temperature ramp
  const starMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSeed;
      attribute float aCourse;
      attribute float aStability;
      attribute float aAge;
      attribute float aHit;
      attribute float aMute;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uMemMode;
      uniform float uDay;
      uniform float uDim;
      uniform float uFocusCourse;

      varying vec3 vColor;
      varying float vAlpha;

      // Exact FSRS-4.5 retrievability formula from MADAD architecture.md
      float fsrsRecall(float s, float t) {
        return pow(1.0 + (19.0 / 81.0) * max(t, 0.0) / max(s, 0.5), -0.5);
      }

      vec3 memoryHeat(float r) {
        vec3 ember = vec3(0.92, 0.34, 0.14);
        vec3 amber = vec3(0.98, 0.78, 0.44);
        vec3 ivory = vec3(0.95, 0.96, 1.00);
        vec3 blueW = vec3(0.60, 0.78, 1.00);
        vec3 c = mix(ember, amber, smoothstep(0.40, 0.68, r));
        c = mix(c, ivory, smoothstep(0.68, 0.84, r));
        return mix(c, blueW, smoothstep(0.84, 0.97, r));
      }

      void main() {
        vec3 p = position + 0.16 * sin(uTime * 0.65 + aSeed * vec3(29.0, 53.0, 81.0));
        float r = fsrsRecall(aStability, aAge + uDay);
        vec3 memCol = memoryHeat(r);

        float notFocused = step(-0.5, uFocusCourse) * step(0.5, abs(aCourse - uFocusCourse));
        float twinkle = 0.80 + 0.20 * sin(uTime * (1.2 + aSeed * 1.8) + aSeed * 40.0);

        vColor = mix(aColor, memCol, uMemMode);
        vColor = mix(vColor, vec3(1.0), aHit * 0.85);

        float baseAlpha = mix(0.62 + 0.38 * aSeed, 0.25 + 1.05 * smoothstep(0.35, 0.95, r), uMemMode);
        vAlpha = baseAlpha * twinkle * (1.0 - 0.84 * notFocused) * (1.0 - 0.90 * aMute) * (1.0 - 0.74 * uDim * (1.0 - aHit));
        vAlpha = mix(vAlpha, 1.15, aHit);

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uPixelRatio * (1.1 + 1.4 * aSeed + 2.8 * pow(aSeed, 8.0) + aHit * 3.0) * (58.0 / max(4.0, -mv.z)), 1.5, 22.0);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float core = exp(-d * d * 24.0);
        float glow = 0.32 * exp(-d * d * 4.0) + 0.92 * core;
        gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.45) * vAlpha * glow, 1.0);
      }
    `,
  });

  const starPoints = new THREE.Points(starGeo, starMat);
  scene.add(starPoints);

  // --- Background Ambient Dust Stars ---
  const bgCount = 600;
  const bgPos = new Float32Array(bgCount * 3);
  for (let i = 0; i < bgCount; i++) {
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const R = 75 + rand() * 65;
    const q = Math.sqrt(1 - u * u);
    bgPos[i * 3] = R * q * Math.cos(phi);
    bgPos[i * 3 + 1] = R * u;
    bgPos[i * 3 + 2] = R * q * Math.sin(phi);
  }
  const bgGeo = new THREE.BufferGeometry();
  bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
  scene.add(
    new THREE.Points(
      bgGeo,
      new THREE.PointsMaterial({ color: 0x627aa3, size: 0.45, transparent: true, opacity: 0.42 }),
    ),
  );

  // --- Constellation / Course Path Line Overlay ---
  const lineGeo = new THREE.BufferGeometry();
  const lineMat = new THREE.LineBasicMaterial({
    color: 0xe6f0ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const constellationLine = new THREE.Line(lineGeo, lineMat);
  constellationLine.frustumCulled = false;
  scene.add(constellationLine);

  // --- Course HTML Labels Projected Over 3D Clusters ---
  const labelNodes = [];
  if (labelsContainer) {
    labelsContainer.innerHTML = '';
    COURSES.forEach((course, ci) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'uni-star-label';
      btn.textContent = course.name;
      btn.style.setProperty('--label-hue', course.hue);
      btn.addEventListener('click', () => focusCourse(course.id));
      labelsContainer.appendChild(btn);
      labelNodes.push({
        el: btn,
        course,
        ci,
        world: new THREE.Vector3(course.pos[0], course.pos[1] + course.radius * 0.65, course.pos[2]),
      });
    });
  }

  // --- Course Quick-Select Index inside Inspector ---
  if (coursePillsContainer) {
    coursePillsContainer.innerHTML = '';
    COURSES.forEach((course) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'course-row';
      row.setAttribute('role', 'listitem');
      row.dataset.courseId = course.id;
      row.dataset.sem = String(course.semester);
      row.style.setProperty('--course-hue', course.hue);
      row.innerHTML = `<span class="course-dot" aria-hidden="true"></span><span class="course-name">${course.name}</span><span class="course-sem">S${course.semester}</span>`;
      row.addEventListener('click', () => {
        if (focusedCourseId === course.id) {
          setMode(currentMode);
        } else {
          focusCourse(course.id);
        }
      });
      coursePillsContainer.appendChild(row);
    });
  }

  // --- State & Camera Flight Tweening ---
  let currentMode = 'sky';
  let currentSemester = 'all';
  let focusedCourseId = null;
  let flightState = null;

  function flyTo(targetVec, camOffsetVec, durationMs = 1100) {
    if (reducedMotion) {
      controls.target.copy(targetVec);
      camera.position.copy(targetVec).add(camOffsetVec);
      controls.update();
      return;
    }
    flightState = {
      t0: performance.now(),
      duration: durationMs,
      fromTarget: controls.target.clone(),
      toTarget: targetVec.clone(),
      fromPos: camera.position.clone(),
      toPos: targetVec.clone().add(camOffsetVec),
    };
  }

  function updateCoursePillState() {
    if (resetBtn) {
      resetBtn.hidden = !focusedCourseId;
    }
    if (!coursePillsContainer) return;
    coursePillsContainer.querySelectorAll('.course-row').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.courseId === focusedCourseId);
    });
  }

  function setInspector(badge, title, body, metrics) {
    if (inspectorBadge) inspectorBadge.textContent = badge;
    if (inspectorTitle) inspectorTitle.textContent = title;
    if (inspectorBody) inspectorBody.textContent = body;
    if (inspectorMetrics && metrics) {
      inspectorMetrics.innerHTML = metrics
        .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
        .join('');
    }
  }

  function clearHighlights() {
    hitAttr.fill(0);
    starGeo.attributes.aHit.needsUpdate = true;
    lineMat.opacity = 0;
  }

  // Update nebula sprite colors and opacities cleanly across modes & FSRS horizon
  function syncCloudAppearance() {
    const day = uniforms.uDay.value;
    const isMem = uniforms.uMemMode.value > 0.5;
    const semNum = currentSemester === 'all' ? null : Number(currentSemester);

    clouds.forEach((cl) => {
      const muted = semNum && cl.course.semester !== semNum;
      if (isMem) {
        const r = Math.pow(1 + (19 / 81) * (day / cl.course.stability), -0.5);
        let targetHex = '#ff6a26';
        if (r > 0.88) targetHex = '#9cc4ff';
        else if (r > 0.78) targetHex = '#eef3ff';
        else if (r > 0.62) targetHex = '#ffcc7a';
        cl.sprite.material.color.set(targetHex);
        cl.sprite.material.opacity = muted ? 0.04 : 0.14 + 0.24 * Math.max(0, r - 0.25);
      } else {
        cl.sprite.material.color.copy(cl.baseCol);
        cl.sprite.material.opacity = muted ? 0.04 : 0.28;
      }
    });
  }

  function applySemesterFilter(sem) {
    currentSemester = sem;
    semButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.uniSem === sem);
    });

    const semNum = sem === 'all' ? null : Number(sem);
    for (let i = 0; i < totalStars; i++) {
      const c = COURSES[courseIdx[i]];
      muteAttr[i] = semNum && c.semester !== semNum ? 1 : 0;
    }
    starGeo.attributes.aMute.needsUpdate = true;

    syncCloudAppearance();

    labelNodes.forEach((node) => {
      const muted = semNum && node.course.semester !== semNum;
      node.el.classList.toggle('is-dim', Boolean(muted));
    });

    if (coursePillsContainer) {
      coursePillsContainer.querySelectorAll('.course-row').forEach((el) => {
        const muted = semNum && Number(el.dataset.sem) !== semNum;
        el.classList.toggle('is-dim', Boolean(muted));
      });
    }
  }

  function focusCourse(courseId) {
    const ci = COURSES.findIndex((c) => c.id === courseId);
    if (ci < 0) return;
    const course = COURSES[ci];
    focusedCourseId = courseId;
    uniforms.uFocusCourse.value = ci;
    updateCoursePillState();

    // Highlight anchors for the chosen course
    hitAttr.fill(0);
    for (let s = 0; s < 14; s++) {
      hitAttr[ci * starsPerCourse + s] = 1;
    }
    starGeo.attributes.aHit.needsUpdate = true;

    const target = new THREE.Vector3(...course.pos);
    flyTo(target, new THREE.Vector3(6, 5, course.radius * 2.5));

    setInspector(
      `SEMESTER ${course.semester}`,
      course.name,
      `Key topics: ${course.sampleTopics.join(', ')}.`,
      [
        ['Passages', course.passages.toLocaleString()],
        ['Topics', String(course.topics)],
        ['Stability', `${course.stability}d`],
      ],
    );
  }

  function setMode(mode) {
    currentMode = mode;
    modeButtons.forEach((btn) => {
      const active = btn.dataset.uniMode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    focusedCourseId = null;
    uniforms.uFocusCourse.value = -1;
    updateCoursePillState();
    clearHighlights();

    if (fsrsHud) {
      fsrsHud.hidden = mode !== 'memory';
    }

    if (mode === 'sky') {
      uniforms.uMemMode.value = 0;
      uniforms.uDim.value = 0;
      flyTo(defaultTarget, defaultCamPos.clone().sub(defaultTarget));
      setInspector(
        'SKY OVERVIEW',
        '11 Courses · 3 Semesters',
        'Semantic star clusters across your local library. Select a course below or drag to orbit.',
        [
          ['Passages', '38,959'],
          ['Topics', '101'],
          ['Files', '496'],
        ],
      );
      syncCloudAppearance();
    } else if (mode === 'ask') {
      uniforms.uMemMode.value = 0;
      uniforms.uDim.value = 0.72;
      const dbsCi = COURSES.findIndex((c) => c.id === 'dbs');
      const dbs = COURSES[dbsCi];
      const anchors = starAnchorsByCourse.get('dbs').slice(0, 4);
      const curvePts = new THREE.CatmullRomCurve3(anchors, false, 'centripetal', 0.25).getPoints(120);
      lineGeo.dispose();
      lineGeo.setFromPoints(curvePts);
      lineMat.color.setHex(0x9be2ff);
      lineMat.opacity = 0.92;

      for (let s = 0; s < 5; s++) {
        hitAttr[dbsCi * starsPerCourse + s] = 1;
      }
      starGeo.attributes.aHit.needsUpdate = true;
      flyTo(new THREE.Vector3(...dbs.pos), new THREE.Vector3(7, 5, 19));

      setInspector(
        'ASK CONSTELLATION',
        '“What is a primary key?”',
        'Retrieves verified passages and links supporting source stars inside Database Systems.',
        [
          ['Source', 'ERD.pdf p.15'],
          ['Checks', '58 / 60'],
          ['Latency', '2.0 ms'],
        ],
      );
      syncCloudAppearance();
    } else if (mode === 'path') {
      uniforms.uMemMode.value = 0;
      uniforms.uDim.value = 0.7;
      const oopCi = COURSES.findIndex((c) => c.id === 'oop');
      const oop = COURSES[oopCi];
      const anchors = starAnchorsByCourse.get('oop').slice(0, 7);
      const curvePts = new THREE.CatmullRomCurve3(anchors, false, 'centripetal', 0.35).getPoints(160);
      lineGeo.dispose();
      lineGeo.setFromPoints(curvePts);
      lineMat.color.setHex(0xf2cc8f);
      lineMat.opacity = 0.9;

      for (let s = 0; s < 8; s++) {
        hitAttr[oopCi * starsPerCourse + s] = 1;
      }
      starGeo.attributes.aHit.needsUpdate = true;
      flyTo(new THREE.Vector3(...oop.pos), new THREE.Vector3(6, 5, 20));

      setInspector(
        'COURSE PATH',
        'Object Oriented Programming',
        'Orders lectures from week one to finals into a continuous 11-stop study sequence.',
        [
          ['Stops', '11'],
          ['Est. Time', '~5h'],
          ['Files', '36'],
        ],
      );
      syncCloudAppearance();
    } else if (mode === 'memory') {
      uniforms.uMemMode.value = 1;
      uniforms.uDim.value = 0;
      flyTo(defaultTarget, defaultCamPos.clone().sub(defaultTarget));
      updateMemoryDay(Number(fsrsSlider?.value || 0));
      setInspector(
        'FSRS-4.5 HORIZON',
        'Exam Retention Forecast',
        'Scrub forward 60 days to watch stars cool from blue-white to amber as recall decays.',
        [
          ['Model', 'FSRS-4.5'],
          ['Window', '0–60d'],
          ['Session', '8m'],
        ],
      );
    }
  }

  function updateMemoryDay(day) {
    uniforms.uDay.value = day;
    syncCloudAppearance();
    // Compute mean recall across the 11 courses using MADAD's FSRS-4.5 formula
    let sum = 0;
    COURSES.forEach((c) => {
      sum += Math.pow(1 + (19 / 81) * (day / c.stability), -0.5);
    });
    const pct = Math.round((sum / COURSES.length) * 100);
    if (fsrsReadout) {
      fsrsReadout.textContent = day === 0 ? `Today · ~${pct}% Retained` : `In ${day} Days · ~${pct}% Retained`;
    }
  }

  // Bind UI Controls
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.uniMode));
  });
  semButtons.forEach((btn) => {
    btn.addEventListener('click', () => applySemesterFilter(btn.dataset.uniSem));
  });
  if (fsrsSlider) {
    fsrsSlider.addEventListener('input', (e) => {
      updateMemoryDay(Number(e.target.value));
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', () => setMode(currentMode));
  }
  canvas.addEventListener('dblclick', () => {
    setMode(currentMode);
  });

  // --- Resize & Label Projection ---
  let viewWidth = 1;
  let viewHeight = 1;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    viewWidth = Math.max(1, rect.width);
    viewHeight = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(viewWidth, viewHeight, false);
    camera.aspect = viewWidth / viewHeight;
    camera.updateProjectionMatrix();
    uniforms.uPixelRatio.value = dpr;
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Pause rendering when offscreen to protect laptop battery & thermals
  let isVisible = false;
  let rafId = 0;
  const startTime = performance.now();
  const projVec = new THREE.Vector3();

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
      if (isVisible && !rafId) {
        rafId = requestAnimationFrame(render);
      }
    },
    { threshold: 0.05 },
  );
  observer.observe(canvas);

  function projectLabels() {
    if (!labelNodes.length) return;
    const placed = [];
    const safeRight = viewWidth - 18;
    const safeLeft = 14;
    const safeTop = 18;
    const safeBottom =
      viewWidth > 1080 && currentMode === 'memory' ? viewHeight - 134 : viewHeight - 20;

    for (const node of labelNodes) {
      if (!node.w) {
        node.w = node.el.offsetWidth || 120;
        node.h = node.el.offsetHeight || 26;
      }
      const hw = node.w * 0.5 + 6;
      const hh = node.h * 0.5 + 4;

      projVec.copy(node.world).project(camera);
      const inFront = projVec.z < 1 && Math.abs(projVec.x) < 0.98 && Math.abs(projVec.y) < 0.98;
      if (!inFront) {
        node.el.style.opacity = '0';
        node.el.style.pointerEvents = 'none';
        continue;
      }
      const x = (projVec.x * 0.5 + 0.5) * viewWidth;
      const y = (-projVec.y * 0.5 + 0.5) * viewHeight;

      if (x - hw < safeLeft || x + hw > safeRight || y - hh < safeTop || y + hh > safeBottom) {
        node.el.style.opacity = '0';
        node.el.style.pointerEvents = 'none';
        continue;
      }

      // Collision avoidance so course labels never overlap each other
      const box = [x - hw, y - hh, x + hw, y + hh];
      const overlaps = placed.some(
        (b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1],
      );
      if (overlaps) {
        node.el.style.opacity = '0';
        node.el.style.pointerEvents = 'none';
      } else {
        placed.push(box);
        node.el.style.opacity = '';
        node.el.style.pointerEvents = 'auto';
        node.el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        node.el.classList.toggle('is-focused', node.course.id === focusedCourseId);
      }
    }
  }

  function render(now) {
    rafId = 0;
    const elapsed = (now - startTime) * 0.001;
    uniforms.uTime.value = reducedMotion ? 0 : elapsed;

    if (flightState) {
      const tRaw = Math.min(1, (now - flightState.t0) / flightState.duration);
      const t = 1 - Math.pow(1 - tRaw, 3);
      controls.target.lerpVectors(flightState.fromTarget, flightState.toTarget, t);
      camera.position.lerpVectors(flightState.fromPos, flightState.toPos, t);
      if (tRaw >= 1) flightState = null;
    }

    controls.update();
    projectLabels();
    renderer.render(scene, camera);

    if (isVisible) {
      rafId = requestAnimationFrame(render);
    }
  }

  // Initial synchronous frame + initial mode setup
  setMode('sky');
  render(performance.now());

  return () => {
    cancelAnimationFrame(rafId);
    observer.disconnect();
    window.removeEventListener('resize', resize);
    controls.dispose();
    renderer.dispose();
  };
}
