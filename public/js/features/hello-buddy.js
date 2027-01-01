"use strict";
/* ============================================================
   HELLO BUDDY (v70) — the little three.js cartoon boy on the
   welcome (home) screen. He STROLLS back and forth along his
   runway (walk cycle: hips, knees, swinging arms, body bob),
   pauses at each end to wave at the viewer, blinks, and cycles
   a new welcome message every 5 seconds. Touch him and he
   LAUGHS (head back, happy arched eyes, arms flung up, open
   mouth) with a giggle and says "Let's learn with fun!".

   Rules of the house:
   - Lazy: the scene is built the first time the welcome screen
     becomes active (it is active at boot, so effectively now).
   - Economical: the render loop is CANCELLED whenever the user
     navigates away or the tab is hidden — zero GPU on game
     screens. Message rotation rides the RAF clock, so it
     pauses with the loop automatically.
   - Framed: the camera leaves headroom above the hair, so the
     FULL body stays visible even at the laugh-jump apex
     (__buddy.headroom() proves no pixels touch the top edge).
   - Graceful: no THREE / no WebGL → .no-webgl on the wrapper,
     CSS swaps in the 🧒 emoji fallback. The greeting text is
     plain HTML and always readable.
   - Respectful: prefers-reduced-motion → static waving pose,
     one frame, no loop, no rotation; tap just swaps the text.

   CHARACTER SHEET (v70 — keep every feature consistent in all
   scenes/renders): a ~5-6 y.o. boy with child proportions (big
   head), ROUND full face. The FACE IS DRAWN (canvas texture,
   drawFace) — never solid spheres stuck proud of the head: big
   glossy brown eyes with double sparkles, gentle arched brows,
   a soft button nose, a warm wide smile (middle dips below the
   corners), rosy drawn blush — and NO 3D cheek puffs (a puff proud
    of the head would cover the blush). Fluffy
   dark-brown hair swept back at the brow line (skull-hugging
   cap + brow-height fringe + temple tufts + cowlick — never a
   floating rim or a second dome over the face; the forehead must
   stay clearly visible). Outfit:
   blue tee with teal + grape stripes and a gold star;
   full-length navy trousers with ankle cuffs; white socks;
   red/white sneakers; coral backpack (lighter pocket, front
   straps); smartwatch on the RIGHT wrist (dark band, glowing
   face). Skin 0xFFD2A8.
   ============================================================ */
(function () {
  const wrap = document.getElementById("hello-buddy");
  const stage = document.getElementById("buddy-stage");
  const canvas = document.getElementById("buddy-canvas");
  const msgEl = document.getElementById("buddy-msg");
  const screen = document.getElementById("screen-welcome");
  if (!wrap || !stage || !canvas || !screen) return;
  const bubbleEl = wrap.querySelector(".buddy-bubble");

  const reduceMotion = !!(window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* --- tunables --- */
  const BOY_SCALE = 1.5;                /* v65: the boy is 1.5× taller/bigger */
  const CAM_DIST = 10.8;                /* camera z; zoomed out so the 1.5× boy
                                           keeps headroom on the short landscape stages */
  const CAM_Y = 2.9;                    /* camera/lookAt height — biases the frame
                                           upward so the head never nears the top */
  const HOP_APEX = 0.32;                /* max rise the probe tests — must stay under the frame top */
  const LAUGH_DUR = 1.05;
  const WALK_SPEED = 1.2;               /* world units / s */
  const STEP_OMEGA = 5.0;               /* walk-cycle phase rad / s */
  const PAUSE_DUR = 1.6;                /* stand + wave at each runway end */
  const TURN_DUR = 0.4;
  const FACE_R = 1.0;                   /* rad — 3/4 view while walking right */
  const MSG_INTERVAL = 5;               /* seconds between welcome messages */
  const MSGS = [
    "Hello! Welcome! 👋",
    "Welcome, little learner! ⭐",
    "Ready to play? 🎈",
    "Let's learn with fun! 🎉",
  ];
  const TAP_MSG = "Let's learn with fun! 🎉";

  let renderer = null, scene = null, camera = null;
  let kid = null, headGroup = null, armR = null, armL = null, starMesh = null;
  let legL = null, legR = null, kneeL = null, kneeR = null;
  let shadowMesh = null;
  let faceCtx = null, faceTex = null, faceMode = "";   /* v70 drawn face */
  let ready = false, running = false, raf = 0;
  let t = 0, last = 0;
  let blinkNext = 2.2;
  let laughStart = -1;
  let walkX = 0, walkDir = 1, wState = "walk", stateT = 0, ph = 0, walkHalf = 4;
  let walkSpeed = WALK_SPEED, stepOmega = STEP_OMEGA;
  let lastMsg = "", overrideMsg = "", overrideUntil = -1;

  function fail() { wrap.classList.add("no-webgl"); }

  const MAT = (color, opts) => new THREE.MeshStandardMaterial(
    Object.assign({ color, roughness: 0.92, metalness: 0 }, opts || {}));

  function starGeometry(outer, inner, depth) {
    const shape = new THREE.Shape();
    const steps = 10;
    for (let i = 0; i < steps; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    geo.center();
    return geo;
  }

  /* --- v70: the face is DRAWN, not sculpted -------------------------------
     The old features were solid spheres and a torus stuck PROUD of the
     head: bulging white eyeballs with protruding iris beads, a floating
     smile arc that never touched the curved surface, capsule brows and a
     protruding nose bead. From the 3/4 walking angle they read as objects
     glued onto a ball — uncanny. A cartoon face drawn on a canvas texture
     lies flat on the skin instead: clean shapes, big sparkly eyes, soft
     blush, a warm smile — cute at any size. Blinks and the laugh are just
     redraws of the same texture (setFace).

     Layout: 1024x512 equirectangular canvas on the head sphere — u=0.25 is
     the face front (canvas x 256), canvas top = top of the head (flipY
     default). The 3D hairline sits at ≈y145, so the face lives at y
     228-438:  eyes y290 x 256±66 (72x80) · nose y356 · smile y396-430
     (middle dips BELOW the corners — a smile, never a frown) · blush
     y356 x 256±104. Modes: "open" | "blink" | "laugh". */
  const FACE_W = 1024, FACE_H = 512, FCX = 256;

  function drawFace(c, mode) {
    /* skin base — same hex as the body skin so head and neck blend */
    c.fillStyle = "#FFD2A8";
    c.fillRect(0, 0, FACE_W, FACE_H);

    const EX = 66, EY = 290, ERX = 36, ERY = 40;   /* eye centres + radii */

    /* rosy blush — soft radial ovals (drawn, never protruding spheres).
       The gradient is built AFTER the translate/scale so its centre sits
       at the local origin — a gradient defined pre-transform lands offset
       and paints nothing (that is exactly how v70 first shipped: no blush). */
    [-1, 1].forEach((s) => {
      const bx = FCX + 104 * s, by = 356;
      c.save();
      c.translate(bx, by);
      c.scale(1, 0.62);
      const g = c.createRadialGradient(0, 0, 4, 0, 0, 30);
      g.addColorStop(0, "rgba(255,118,152,0.50)");
      g.addColorStop(1, "rgba(255,118,152,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, 30, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });

    /* eyes: open = big white + glossy brown iris + double sparkle;
       blink = closed lids; laugh = happy arched eyes */
    if (mode === "open") {
      [-1, 1].forEach((s) => {
        const ex = FCX + EX * s;
        c.fillStyle = "#FFFFFF";
        c.beginPath();
        c.ellipse(ex, EY, ERX, ERY, 0, 0, Math.PI * 2);
        c.fill();
        const ir = c.createRadialGradient(ex, EY + 2, 3, ex, EY + 2, 24);
        ir.addColorStop(0, "#9A6A3E");              /* warm brown, big and */
        ir.addColorStop(0.72, "#7A4A26");           /* glossy, fills most */
        ir.addColorStop(1, "#4A2A12");              /* of the eye */
        c.fillStyle = ir;
        c.beginPath();
        c.arc(ex, EY + 2, 24, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(255,255,255,0.96)";     /* big sparkle */
        c.beginPath(); c.arc(ex - 9, EY - 8, 8, 0, Math.PI * 2); c.fill();
        c.fillStyle = "rgba(255,255,255,0.80)";     /* small sparkle */
        c.beginPath(); c.arc(ex + 9, EY + 11, 3.8, 0, Math.PI * 2); c.fill();
      });
    } else {
      c.strokeStyle = "#6B4226";
      c.lineWidth = 9;
      c.lineCap = "round";
      [-1, 1].forEach((s) => {
        const ex = FCX + EX * s;
        c.beginPath();
        if (mode === "blink") {                     /* lids: gentle dip */
          c.moveTo(ex - 31, EY - 2);
          c.quadraticCurveTo(ex, EY + 13, ex + 31, EY - 2);
        } else {                                    /* laugh: happy arch */
          c.moveTo(ex - 31, EY + 7);
          c.quadraticCurveTo(ex, EY - 23, ex + 31, EY + 7);
        }
        c.stroke();
      });
    }

    /* eyebrows — gentle arcs, never heavy bars */
    c.strokeStyle = "#6B4226";
    c.lineWidth = 7;
    c.lineCap = "round";
    [-1, 1].forEach((s) => {
      const ex = FCX + EX * s;
      c.beginPath();
      c.moveTo(ex - 28, 242);
      c.quadraticCurveTo(ex, 228, ex + 28, 242);
      c.stroke();
    });

    /* nose — a soft drawn button (the protruding sphere read as a wart) */
    c.save();
    c.globalAlpha = 0.8;
    const ng = c.createRadialGradient(FCX, 355, 2, FCX, 356, 13);
    ng.addColorStop(0, "#F5BE93");
    ng.addColorStop(1, "#E8A87C");
    c.fillStyle = ng;
    c.beginPath();
    c.ellipse(FCX, 356, 12, 10, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.fillStyle = "rgba(255,240,225,0.85)";
    c.beginPath(); c.arc(FCX - 3, 352, 3.4, 0, Math.PI * 2); c.fill();

    /* mouth */
    if (mode === "laugh") {
      /* wide open laugh: warm dark mouth + tongue (clipped inside) */
      c.fillStyle = "#7E3B2A";
      c.beginPath();
      c.ellipse(FCX, 408, 38, 30, 0, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.beginPath();
      c.ellipse(FCX, 408, 38, 30, 0, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = "#E8736B";
      c.beginPath();
      c.ellipse(FCX, 426, 25, 14, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    } else {
      /* warm closed smile — corners y396, middle ≈y419 (dips below) */
      c.strokeStyle = "#96522F";
      c.lineWidth = 10;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(FCX - 44, 396);
      c.quadraticCurveTo(FCX, 430, FCX + 44, 396);
      c.stroke();
    }
  }

  /* swap the drawn expression — redraws the one canvas, flags the texture */
  function setFace(mode) {
    if (mode === faceMode || !faceCtx) return;
    faceMode = mode;
    drawFace(faceCtx, mode);
    faceTex.needsUpdate = true;
  }

  function buildKid() {
    const skin = MAT(0xFFD2A8), hair = MAT(0x6B4226),
      shirt = MAT(0x4D9DE0),
      stripeTeal = MAT(0x3FBFAD), stripeGrape = MAT(0x9B6BD6),
      trousers = MAT(0x3E5C99), shoeUp = MAT(0xE4573D),
      sole = MAT(0xFFF6EC, { roughness: 0.6 }), dark = MAT(0x4A2E1C),
      gold = MAT(0xFFD23F, { roughness: 0.55 }),
      packMat = MAT(0xE4573D, { roughness: 0.85 }), packPocket = MAT(0xF2836B),
      strapMat = MAT(0xD14A33),
      watchBand = MAT(0x2E3440, { roughness: 0.6 }),
      watchFace = MAT(0x16222E, { emissive: 0x6FC9FF, emissiveIntensity: 0.55, roughness: 0.3 });

    kid = new THREE.Group();

    /* ================= head ================= */
    headGroup = new THREE.Group();
    headGroup.position.y = 2.28;

    /* v70: the face is a canvas texture drawn flat on the skin (drawFace) */
    const faceCanvas = document.createElement("canvas");
    faceCanvas.width = FACE_W; faceCanvas.height = FACE_H;
    faceCtx = faceCanvas.getContext("2d");
    faceTex = new THREE.CanvasTexture(faceCanvas);
    faceMode = "";
    setFace("open");
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.54, 40, 28),
      MAT(0xFFFFFF, { map: faceTex }));
    head.position.y = 0.5;
    head.scale.set(1.02, 1, 0.95);   /* v69: round, full face — like a real child */
    headGroup.add(head);

    /* hair: cap + nape mass + fringe + side tufts + cowlick.
       v69: the cap HUGS the skull (scale matches the head) and sweeps back
       so its rim sits on the UPPER forehead (≈y 0.84, rim offset from the
       head surface ≈0.001 — no floating brim): a clear forehead stays
       visible between the brows and the hairline. Before, a low floating rim
       + fringe hung over the eyes and read as a brown pad/cap covering the
       face. The sheen shell is gone (a second brown dome read as yet another
       object on the head). */
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.575, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), hair);
    hairCap.position.y = 0.5;
    hairCap.rotation.x = -0.45;                  /* swept back: forehead + face clear */
    hairCap.scale.set(0.98, 0.96, 0.91);         /* hugs the head — no floating brim */
    headGroup.add(hairCap);
    const nape = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 16), hair);
    nape.position.set(0, 0.32, -0.2);
    nape.scale.set(0.95, 0.82, 0.78);
    headGroup.add(nape);
    [[-0.22, 0.95, 0.3, 0.14], [0.02, 0.99, 0.32, 0.15], [0.26, 0.94, 0.28, 0.135]]
      .forEach((b) => {
        const bang = new THREE.Mesh(new THREE.SphereGeometry(b[3], 12, 10), hair);
        bang.position.set(b[0], b[1], b[2]);
        headGroup.add(bang);
      });
    [-1, 1].forEach((s) => {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), hair);
      tuft.position.set(0.46 * s, 0.7, 0.05);   /* v69: temples, above the eyes */
      tuft.scale.set(0.8, 1.15, 0.9);
      headGroup.add(tuft);
    });
    const cowlick = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), hair);
    cowlick.position.set(0.07, 1.0, 0.02);
    cowlick.scale.set(0.9, 1.55, 0.9);
    cowlick.rotation.z = -0.35;
    headGroup.add(cowlick);

    /* ears */
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), skin);
      ear.position.set(0.53 * s, 0.46, 0.02);
      ear.scale.set(0.55, 1, 0.75);
      headGroup.add(ear);
    });

    /* v70: eyes, brows, nose, smile and blush are ALL drawn in the face
       texture (see drawFace) — no protruding feature spheres, and no 3D
       cheek puffs either: a puff sitting proud of the head would COVER
       the drawn blush and re-introduce the lumpy "objects glued to a
       ball" look. The round head sphere + drawn blush is the cute look. */

    kid.add(headGroup);

    /* neck */
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.16, 14), skin);
    neck.position.y = 2.26;
    kid.add(neck);

    /* ================= body: colourful blue tee + gold star ================= */
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.5, 6, 18), shirt);
    body.position.y = 1.66;
    body.scale.set(1.16, 1, 0.9);
    kid.add(body);
    /* teal + grape stripes hugging the torso (open cylinders, just proud
       of the shirt surface — reads as a colourful striped tee) */
    const stripeGeo = new THREE.CylinderGeometry(0.435, 0.435, 0.075, 26, 1, true);
    const st1 = new THREE.Mesh(stripeGeo, stripeTeal);
    st1.position.y = 1.52;
    st1.scale.set(1.16, 1, 0.9);
    kid.add(st1);
    const st2 = new THREE.Mesh(stripeGeo, stripeGrape);
    st2.position.y = 1.64;
    st2.scale.set(1.16, 1, 0.9);
    kid.add(st2);
    const chestStar = new THREE.Mesh(starGeometry(0.13, 0.055, 0.03), gold);
    chestStar.position.set(0, 1.78, 0.385);
    chestStar.rotation.x = -0.1;
    kid.add(chestStar);

    /* ================= coral backpack (front straps + back pack) =================
       The pack itself rides on the back — visible as a hump above the
       shoulders and in full when he turns at the runway ends — while the
       two strap segments on the chest make it readable from the front. */
    const pack = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 16), packMat);
    pack.position.set(0, 1.78, -0.5);
    pack.scale.set(1.15, 1.3, 0.62);
    kid.add(pack);
    const pocket = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), packPocket);
    pocket.position.set(0, 1.66, -0.62);
    pocket.scale.set(1.2, 0.9, 0.55);
    kid.add(pocket);
    [-1, 1].forEach((s) => {
      const strap = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.34, 4, 10), strapMat);
      strap.position.set(0.25 * s, 1.82, 0.355);
      strap.rotation.x = 0.18;               /* tops lean back over the shoulders */
      kid.add(strap);
    });

    /* ================= navy trousers (comfortable, full length) =================
       v68: the old denim shorts became trousers — the legs below wear the
       same navy, and each ankle cuff lives on its knee pivot so it swings
       with the leg (the old static cuffs would float mid-thigh). */
    const waist = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 0.16, 6, 16), trousers);
    waist.position.y = 1.16;
    waist.scale.set(1.14, 1, 0.92);
    kid.add(waist);

    /* ================= legs: hip pivot → thigh → knee pivot → shin + sneaker ================= */
    function makeLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(0.2 * side, 1.06, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.3, 4, 12), trousers);
      thigh.position.y = -0.24;
      hip.add(thigh);
      const knee = new THREE.Group();
      knee.position.y = -0.46;
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.26, 4, 12), trousers);
      shin.position.y = -0.2;
      knee.add(shin);
      const cuff = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.05, 4, 10), trousers);
      cuff.position.y = -0.31;               /* trouser cuff, just above the sock */
      knee.add(cuff);
      const sock = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.05, 4, 10), sole);
      sock.position.y = -0.36;
      knee.add(sock);
      const shoe = new THREE.Group();
      shoe.position.y = -0.44;
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), sole);
      s1.position.set(0, -0.06, 0.045);
      s1.scale.set(1.05, 0.4, 1.5);
      shoe.add(s1);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), shoeUp);
      s2.position.set(0, 0.01, 0.01);
      s2.scale.set(1, 0.72, 1.1);
      shoe.add(s2);
      const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), sole);
      s3.position.set(0, -0.02, 0.15);
      s3.scale.set(0.95, 0.62, 0.75);
      shoe.add(s3);
      knee.add(shoe);
      hip.add(knee);
      kid.add(hip);
      return { hip: hip, knee: knee };
    }
    const l = makeLeg(-1), r = makeLeg(1);
    legL = l.hip; kneeL = l.knee;
    legR = r.hip; kneeR = r.knee;

    /* ================= arms: shoulder pivots; left hand keeps the star ================= */
    function makeArm(side) {
      const g = new THREE.Group();
      g.position.set(0.52 * side, 2.04, 0);
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.12, 4, 12), shirt);
      sleeve.position.y = -0.1;
      g.add(sleeve);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.22, 4, 12), skin);
      arm.position.y = -0.3;
      g.add(arm);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), skin);
      hand.position.y = -0.5;
      g.add(hand);
      if (side > 0) {                        /* v68: smartwatch on the right wrist */
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.028, 8, 18), watchBand);
        band.position.y = -0.42;
        band.rotation.x = Math.PI / 2;       /* ring wraps the arm (axis along Y) */
        g.add(band);
        const face = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.065, 0.035), watchFace);
        face.position.set(0, -0.42, 0.125);  /* glowing screen on the band's front */
        g.add(face);
      }
      kid.add(g);
      return g;
    }
    armL = makeArm(-1);
    armR = makeArm(1);
    starMesh = new THREE.Mesh(starGeometry(0.24, 0.105, 0.07), gold);
    starMesh.position.set(0, -0.62, 0.09);
    armL.add(starMesh);

    kid.scale.setScalar(BOY_SCALE);   /* v65: the boy stands 1.5× taller */
    scene.add(kid);

    /* soft ground shadow — follows the walker, shrinks mid-hop (scaled to the boy) */
    shadowMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.8, 28),
      new THREE.MeshBasicMaterial({ color: 0x344B73, transparent: true, opacity: 0.13, depthWrite: false }));
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.012;
    shadowMesh.scale.set(1.05 * BOY_SCALE, 0.72 * BOY_SCALE, 1);
    scene.add(shadowMesh);
  }

  function init() {
    if (ready) return;
    if (typeof THREE === "undefined") { fail(); return; }
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setClearColor(0x000000, 0);
    } catch (e) { fail(); return; }

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(33, 1, 0.1, 60);
    camera.position.set(0, CAM_Y, CAM_DIST);
    camera.lookAt(0, CAM_Y, 0);

    scene.add(new THREE.HemisphereLight(0xFFF6E8, 0xFFD9B8, 1.05));
    const sun = new THREE.DirectionalLight(0xFFFFFF, 0.85);
    sun.position.set(2.5, 5, 4);
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xCFE8FF, 0.3);
    fill.position.set(-3, 2, -2);
    scene.add(fill);

    try {
      buildKid();
    } catch (e) { fail(); return; }

    if (reduceMotion) {                 /* static waving pose, forever */
      armR.rotation.x = -2.15;
      armR.rotation.z = 0.32;
      armL.rotation.z = -0.12;
      headGroup.rotation.z = 0.055;     /* keep the signature tilt in the static pose too */
    }

    fit();
    ready = true;
    wrap.classList.add("buddy-live");
  }

  function fit() {
    if (!renderer) return;
    /* clientWidth/Height = layout box, immune to the entrance animation's
       transforms. A getBoundingClientRect snapshot taken mid-animation would
       stick in the buffer: the layout box never changes afterwards, so
       ResizeObserver never re-fires to correct it. */
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    /* walking range: whole body must stay inside the frame at both ends
       (margin covers the 1.5× boy's width + the star in his hand, including
       the wave and laugh arm-flap extents — worst case ≈1.44 world units) */
    const visH = 2 * Math.tan((camera.fov * Math.PI / 180) / 2) * CAM_DIST;
    walkHalf = Math.max(0.6, (visH * camera.aspect) / 2 - 1.5);
    /* speed scales with the runway so a wide desktop stage doesn't turn the
       stroll into a 20-second crawl; step cadence follows the speed */
    walkSpeed = Math.min(2.4, Math.max(1.1, walkHalf * 0.19));
    stepOmega = STEP_OMEGA * (walkSpeed / WALK_SPEED);
    walkX = Math.max(-walkHalf, Math.min(walkHalf, walkX));
    if (kid) { kid.position.x = walkX; shadowMesh.position.x = walkX; }
    /* v67 follow mode mirrors the CSS layout: column layouts track the boy;
       desktop's row-reverse bubble sits beside the runway and stays put */
    const fd = getComputedStyle(wrap).flexDirection;
    bubbleFollow = fd === "column" || fd === "column-reverse";
    if (!bubbleFollow && bubbleEl) {
      bubbleEl.style.translate = "";
      bubbleEl.style.removeProperty("--tail-x");
    }
    placeBubble();
    if (reduceMotion) renderFrame();  /* setSize cleared the canvas; no loop runs to redraw it */
  }

  /* --- v67: the greeting bubble follows the walking boy ---
     The camera looks straight ahead, so the boy's screen x is linear in
     walkX across the visible world width (visW). The bubble slides with
     the CSS `translate` property — never `transform`, which kid-pop
     animates — and its tail aims at him via --tail-x. Near the runway
     ends the bubble body clamps inside the stage while the tail keeps
     pointing at the boy. */
  let bubbleFollow = true;
  function placeBubble() {
    if (!bubbleEl || !bubbleFollow || !camera) return;
    const cw = stage.clientWidth;
    if (cw < 4) return;                       /* hidden (568x320) */
    const visW = 2 * Math.tan((camera.fov * Math.PI / 180) / 2) * CAM_DIST * camera.aspect;
    const boyX = (cw / 2) * (1 + walkX / (visW / 2));
    const W = bubbleEl.offsetWidth;
    const C = Math.max(W / 2 + 2, Math.min(cw - W / 2 - 2, boyX));
    bubbleEl.style.translate = (C - cw / 2).toFixed(1) + "px";
    const tailX = Math.max(16, Math.min(W - 16, boyX - (C - W / 2)));
    bubbleEl.style.setProperty("--tail-x", tailX.toFixed(1) + "px");
  }

  function renderFrame() {
    if (scene && camera && renderer) renderer.render(scene, camera);
  }

  /* --- walk state machine: walk → pause (wave at viewer) → turn → walk … --- */
  function stepWalk(dt) {
    stateT += dt;
    const facing = walkDir > 0 ? FACE_R : -FACE_R;
    if (wState === "walk") {
      walkX += walkDir * walkSpeed * dt;
      ph += dt * stepOmega;
      if ((walkDir > 0 && walkX >= walkHalf) || (walkDir < 0 && walkX <= -walkHalf)) {
        walkX = Math.max(-walkHalf, Math.min(walkHalf, walkX));
        wState = "pause"; stateT = 0;
      }
    } else if (wState === "pause") {
      if (stateT >= PAUSE_DUR) { wState = "turn"; stateT = 0; walkDir *= -1; }
    } else if (stateT >= TURN_DUR) { wState = "walk"; stateT = 0; }

    const swing = wState === "walk" ? 1 : (wState === "turn" ? 0.3 : 0);
    legL.rotation.x = Math.sin(ph) * 0.55 * swing;
    legR.rotation.x = Math.sin(ph + Math.PI) * 0.55 * swing;
    kneeL.rotation.x = Math.max(0, Math.sin(ph - 1.15)) * 0.85 * swing;
    kneeR.rotation.x = Math.max(0, Math.sin(ph + Math.PI - 1.15)) * 0.85 * swing;
    armL.rotation.x = Math.sin(ph + Math.PI) * 0.42 * swing;
    armL.rotation.z = -0.12;
    armR.rotation.z = 0.12;
    if (wState === "pause") {
      armR.rotation.x = -2.15 + Math.sin(t * 8.5) * 0.33;   /* wave at the viewer! */
      armR.rotation.z = 0.32;
    } else {
      armR.rotation.x = Math.sin(ph) * 0.42 * swing;
    }
    const faceTarget = wState === "pause" ? 0 : facing;
    kid.rotation.y += (faceTarget - kid.rotation.y) * Math.min(1, dt * 8);
    kid.rotation.x = wState === "walk" ? 0.035 : 0.01;
    kid.position.x = walkX;
    shadowMesh.position.x = walkX;
    headGroup.rotation.x = -0.02 + Math.sin(ph * 2) * 0.02 * swing;
    headGroup.rotation.y = Math.sin(t * 0.65) * 0.09;
    headGroup.rotation.z = 0.055 + Math.sin(t * 1.1) * 0.03;  /* v68: signature slight tilt */

    /* blink every few seconds — swaps the drawn face texture.
       v70: reschedule on the FIRST frame past the blink duration. The old
       code only rescheduled inside a 10 ms window, so on slow renderers
       (~25 fps) the window was missed and blinking stopped for good. */
    if (t >= blinkNext + 0.12) {
      setFace("open");
      blinkNext = t + 1.8 + Math.random() * 2.6;
    } else if (t >= blinkNext) {
      setFace("blink");
    } else {
      setFace("open");
    }
    starMesh.rotation.y += dt * 1.6;
    return wState === "walk" ? Math.abs(Math.sin(ph)) * 0.05 : Math.sin(t * 2.1) * 0.028;
  }

  /* --- laugh pose while a tap plays out (walk freezes mid-stride) --- */
  function applyLaughPose(c) {
    legL.rotation.x = -0.08 * c; legR.rotation.x = 0.08 * c;
    kneeL.rotation.x = 0.25 * c; kneeR.rotation.x = 0.25 * c;
    armL.rotation.x = -1.9 + Math.sin(t * 15) * 0.3;
    armR.rotation.x = -1.9 + Math.sin(t * 15 + 0.8) * 0.3;
    armL.rotation.z = -0.5; armR.rotation.z = 0.5;
    headGroup.rotation.x = -0.3 * c;               /* head thrown back */
    headGroup.rotation.y = 0;
    headGroup.rotation.z = Math.sin(t * 12) * 0.05 * c;
    setFace("laugh");                              /* arched eyes + open mouth */
    kid.rotation.x = -0.06 * c;                    /* lean back */
    starMesh.rotation.y += 0.05;
  }

  /* --- rotating welcome messages (5 s), tap override wins --- */
  function cycleMsg() {
    if (!msgEl) return;               /* markup guard: never crash the loop */
    const idx = ((Math.floor(t / MSG_INTERVAL) % MSGS.length) + MSGS.length) % MSGS.length;
    const desired = t < overrideUntil ? overrideMsg : MSGS[idx];
    if (desired !== lastMsg) {
      lastMsg = desired;
      msgEl.textContent = desired;
      if (msgEl.animate) msgEl.animate(
        [{ transform: "scale(.75)", opacity: 0.3 }, { transform: "scale(1)", opacity: 1 }],
        { duration: 280, easing: "cubic-bezier(.34,1.56,.64,1)" });
    }
  }

  function loop(now) {
    if (!running) return;
    /* dt must never be negative: the first RAF timestamp can predate the
       performance.now() taken in buddyStart (headless Chrome can be far
       worse) — a negative dt would run time, the walk and the message
       clock BACKWARDS (MSGS[floor(negative)] → undefined bubble text). */
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
    last = now;
    t += dt;

    let hop = 0, bob = 0;
    if (laughStart >= 0) {
      const p = (t - laughStart) / LAUGH_DUR;
      if (p >= 1) {
        laughStart = -1;
        setFace("open");
      } else {
        const c = Math.sin(Math.PI * p);
        hop = c * 0.3;
        applyLaughPose(c);
      }
    }
    if (laughStart < 0) bob = stepWalk(dt);
    kid.position.y = bob + hop;
    const shrink = 1 - Math.min(0.35, hop * 0.55);
    shadowMesh.scale.set(1.05 * BOY_SCALE * shrink, 0.72 * BOY_SCALE * shrink, 1);

    cycleMsg();
    placeBubble();   /* after cycleMsg: a message swap changes the bubble width,
                        and offsetWidth reflows synchronously — placing in the
                        same frame avoids a stale translate at the edges */
    renderFrame();
    raf = requestAnimationFrame(loop);
  }

  function isActive() { return screen.classList.contains("active"); }

  function buddyStart() {
    if (!ready || running || !isActive() || document.hidden) return;
    if (reduceMotion) { renderFrame(); return; }  /* static pose: one frame, never a loop */
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
  function buddyStop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  /* --- giggle: three rising notes (respects the app sound toggle) --- */
  function giggle() {
    try {
      if (typeof ensureAudio === "function") ensureAudio();
      if (typeof tone === "function") {
        tone(740, 0, 0.07, "triangle", 0.17);
        tone(930, 0.09, 0.07, "triangle", 0.17);
        tone(1130, 0.18, 0.09, "triangle", 0.17);
      } else if (typeof sndPop === "function") { sndPop(); }
    } catch (e) { /* audio is a bonus, never a blocker */ }
  }

  /* --- wiring --- */
  stage.addEventListener("pointerdown", () => {
    if (!ready) return;
    if (reduceMotion) {              /* no animation: just the words + a pop */
      msgEl.textContent = TAP_MSG;
      giggle();
      return;
    }
    laughStart = t;
    overrideMsg = TAP_MSG;
    overrideUntil = t + 3.4;
    giggle();
  });

  if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);
  window.addEventListener("resize", fit);
  document.addEventListener("visibilitychange", () => { if (document.hidden) buddyStop(); else buddyStart(); });

  /* init lazily on first welcome activation; at boot welcome is already up */
  new MutationObserver(() => {
    if (isActive()) { init(); buddyStart(); } else { buddyStop(); }
  }).observe(screen, { attributes: true, attributeFilter: ["class"] });
  if (isActive()) { init(); buddyStart(); }

  /* tiny test hooks (used by the CDP probe; harmless in production) */
  window.__buddy = {
    isReady: () => ready,
    isRunning: () => running,
    isFallback: () => wrap.classList.contains("no-webgl"),
    state: () => ({
      x: +walkX.toFixed(2), dir: walkDir, st: wState,
      msg: lastMsg, laughing: laughStart >= 0, half: +walkHalf.toFixed(2),
    }),
    /* v70: expose the drawn face so probes can verify the layout directly
       (mode: open | blink | laugh) without a 3D readback */
    drawFaceTo: (ctx, mode) => { drawFace(ctx, mode || "open"); },
    faceMode: () => faceMode,
    /* render one frame synchronously, then report how many canvas pixels
       were actually drawn — proves the scene renders, not just exists */
    pixelCheck: () => {
      if (!ready) return { ok: false, why: "not ready" };
      renderFrame();
      const o = document.createElement("canvas");
      o.width = canvas.width; o.height = canvas.height;
      const x = o.getContext("2d");
      x.drawImage(canvas, 0, 0);
      const d = x.getImageData(0, 0, o.width, o.height).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 8) n++;
      return { ok: true, w: o.width, h: o.height, drawn: n };
    },
    /* v68: verify the character-sheet colors are actually drawn — probes
       count matching pixels per target. Exact-hue targets work for dark/
       saturated colors; the stripes are counted as HUE FAMILIES because the
       scene lighting sums >1.0 on front faces and renders mid-tones much
       brighter than their base hex (grape → light lavender). */
    colorCheck: () => {
      if (!ready) return { ok: false, why: "not ready" };
      renderFrame();
      const o = document.createElement("canvas");
      o.width = canvas.width; o.height = canvas.height;
      const x = o.getContext("2d");
      x.drawImage(canvas, 0, 0);
      const d = x.getImageData(0, 0, o.width, o.height).data;
      const targets = [
        ["trousersNavy", 0x3E, 0x5C, 0x99],
        ["redFamily", 0xE4, 0x57, 0x3D],     /* sneakers + backpack + straps */
        ["sockWhite", 0xFF, 0xF6, 0xEC],
        ["skin", 0xFF, 0xD2, 0xA8],
        ["hairBrown", 0x6B, 0x42, 0x26],
      ];
      const counts = { tealBand: 0, grapeBand: 0 };
      targets.forEach((tg) => { counts[tg[0]] = 0; });
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 200) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        if (g > r + 40 && g > b + 8) { counts.tealBand++; continue; }     /* lit teal stripe */
        if (b > r + 8 && r > g + 25) { counts.grapeBand++; continue; }   /* lit grape stripe */
        for (const tg of targets) {
          if (Math.abs(r - tg[1]) < 42 && Math.abs(g - tg[2]) < 42 &&
              Math.abs(b - tg[3]) < 42) { counts[tg[0]]++; break; }
        }
      }
      return { ok: true, counts };
    },
    /* prove the FULL body fits at the hop apex: render with the maximum
       rise and count pixels in the top 2 rows — must be zero (no clipping) */
    headroom: () => {
      if (!ready || !kid) return { ok: false, why: "not ready" };
      const y0 = kid.position.y;
      kid.position.y = y0 + HOP_APEX;
      renderFrame();
      const o = document.createElement("canvas");
      o.width = canvas.width; o.height = canvas.height;
      const x = o.getContext("2d");
      x.drawImage(canvas, 0, 0);
      const d = x.getImageData(0, 0, o.width, o.height).data;
      let topBand = 0, drawn = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 8) {
          drawn++;
          if (Math.floor((i / 4) / o.width) < 2) topBand++;
        }
      }
      kid.position.y = y0;
      return { ok: true, w: o.width, h: o.height, drawn, topBand };
    },
    /* vertical extent of the drawn boy at rest: top/bottom drawn rows + his
       pixel height and the headroom above him (top rows of empty space) */
    bounds: () => {
      if (!ready || !kid) return { ok: false, why: "not ready" };
      renderFrame();
      const o = document.createElement("canvas");
      o.width = canvas.width; o.height = canvas.height;
      const x = o.getContext("2d");
      x.drawImage(canvas, 0, 0);
      const d = x.getImageData(0, 0, o.width, o.height).data;
      let top = -1, bottom = -1;
      for (let row = 0; row < o.height; row++) {
        let rowHas = false;
        for (let col = 0; col < o.width; col++) {
          if (d[(row * o.width + col) * 4 + 3] > 8) { rowHas = true; break; }
        }
        if (rowHas) { if (top < 0) top = row; bottom = row; }
      }
      return {
        ok: top >= 0, h: o.height, top, bottom,
        boyPx: bottom - top + 1,
        headroomPx: top,                 /* empty rows above the head */
        fillPct: top >= 0 ? Math.round(((bottom - top + 1) / o.height) * 100) : 0,
      };
    },
  };
})();