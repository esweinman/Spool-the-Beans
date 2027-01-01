import * as THREE from './three.module.min.js';
// Printproof viewer copied exactly (MIT): parse3MF + buildSceneFromPlate,
// camera from -Y Z-up fov35 dist7, NoToneMapping, ambient .75 dir .45/.2,
// grid floor, XYZ gizmo (#E5484D/#46A758/#3E8FDD), perspective/ortho, orient.
window.STBViewer = {
  render(cv, mesh, ax, ay, zoom, colors, palette, pp) {
    try {
      const w = cv.clientWidth || 300, h = cv.clientHeight || 300;
      const key = pp || mesh;
      if (!cv._three || cv._threeKey !== key) {
        cv._threeKey = key;
        const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
        renderer.setPixelRatio(window.devicePixelRatio || 1);
        renderer.toneMapping = THREE.NoToneMapping;
        renderer.toneMappingExposure = 1;
        const scene = new THREE.Scene();
        scene.add(new THREE.AmbientLight(0xffffff, 0.75));
        const d1 = new THREE.DirectionalLight(0xffffff, 0.45); d1.position.set(5,5,5); scene.add(d1);
        const d2 = new THREE.DirectionalLight(0xffffff, 0.2); d2.position.set(-4,3,-2); scene.add(d2);
        let target = new THREE.Vector3(0,0,0);
        if (pp && window.STBPrintproof) {
          const group = window.STBPrintproof.buildSceneFromPlate(pp.plate.meshChunks, pp.filaments, { unitToMeters: pp.unitToMeters, sourceUnit: pp.sourceUnit });
          const ud = group.userData || {};
          const dims = ud.dimensions;
          let scale = 1;
          if (dims && dims.m) { const md = Math.max(dims.m.x, dims.m.y, dims.m.z); scale = md > 0 ? 3 / md : 1; }
          const wrap = new THREE.Group(); wrap.scale.setScalar(scale); wrap.add(group); scene.add(wrap);
          if (ud.bboxCenterM) target = new THREE.Vector3(ud.bboxCenterM[0]*scale, ud.bboxCenterM[1]*scale, ud.bboxCenterM[2]*scale);
          // grid floor at bbox min z
          if (dims && ud.bboxMinM) {
            const bed = Math.max(dims.m.x, dims.m.y) * 1.6;
            const grid = new THREE.GridHelper(bed, Math.max(10, Math.round(bed*1000/10)), 0x3a4552, 0x232b34);
            grid.rotation.x = Math.PI/2;
            grid.position.set(ud.bboxCenterM[0], ud.bboxCenterM[1], ud.bboxMinM[2] - 0.0005);
            wrap.add(grid);
            // contact shadow (drei ContactShadows equivalent: radial gradient plane)
            const sc = document.createElement('canvas'); sc.width = sc.height = 256;
            const sctx = sc.getContext('2d');
            const grad = sctx.createRadialGradient(128,128,10,128,128,128);
            grad.addColorStop(0,'rgba(0,0,0,0.55)'); grad.addColorStop(1,'rgba(0,0,0,0)');
            sctx.fillStyle = grad; sctx.fillRect(0,0,256,256);
            const shadow = new THREE.Mesh(new THREE.PlaneGeometry(bed*0.9, bed*0.9),
              new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
            shadow.position.set(ud.bboxCenterM[0], ud.bboxCenterM[1], ud.bboxMinM[2] - 0.0002);
            wrap.add(shadow);
          }
        } else {
          return false;
        }
        // gizmo with labels
        const gScene = new THREE.Scene();
        const cols = ['#E5484D','#46A758','#3E8FDD'], labels = ['X','Y','Z'];
        const dirs = [new THREE.Vector3(1,0,0), new THREE.Vector3(0,1,0), new THREE.Vector3(0,0,1)];
        dirs.forEach((dir,i) => {
          gScene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), dir]),
            new THREE.LineBasicMaterial({ color: cols[i] })));
          const sph = new THREE.Mesh(new THREE.SphereGeometry(0.32,16,16), new THREE.MeshBasicMaterial({ color: cols[i] }));
          sph.position.copy(dir); gScene.add(sph);
          const cnv = document.createElement('canvas'); cnv.width = cnv.height = 64;
          const ctx = cnv.getContext('2d'); ctx.fillStyle = '#ffffff'; ctx.font = 'bold 44px sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(labels[i], 32, 32);
          const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cnv), depthTest: false }));
          spr.scale.setScalar(0.42); spr.position.copy(dir).multiplyScalar(1.02); gScene.add(spr);
        });
        dirs.forEach((dir,i) => {
          const neg = new THREE.Mesh(new THREE.SphereGeometry(0.2,16,16), new THREE.MeshBasicMaterial({ color: cols[i] }));
          neg.position.copy(dir).multiplyScalar(-1); gScene.add(neg);
        });
        const gCam = new THREE.OrthographicCamera(-1.9,1.9,1.9,-1.9,0.1,100);
        cv._three = { renderer, scene, target, gScene, gCam, ortho: cv._ortho || false };
      }
      const T = cv._three;
      T.renderer.setSize(w, h, false);
      const dist = (T.ortho ? 7 : 4.2) / (zoom || 1);
      if (T.sAx === undefined) { T.sAx = ax; T.sAy = ay; }
      T.sAx += (ax - T.sAx) * 0.35; T.sAy += (ay - T.sAy) * 0.35; // OrbitControls dampingFactor 0.1 feel
      const theta = T.sAy - 0.7, phi = Math.max(-1.4, Math.min(1.4, T.sAx - 0.9));
      const camPos = new THREE.Vector3(
        T.target.x + Math.sin(theta)*Math.cos(phi)*dist,
        T.target.y - Math.cos(theta)*Math.cos(phi)*dist,
        T.target.z + Math.sin(phi)*dist);
      let cam;
      if (T.ortho) {
        const vh = 2*7*Math.tan(35*Math.PI/180/2)/(zoom||1);
        cam = new THREE.OrthographicCamera(-vh*w/h/2, vh*w/h/2, vh/2, -vh/2, 0.01, 100);
      } else cam = new THREE.PerspectiveCamera(55, w/h, 0.01, 100);
      cam.up.set(0,0,1); cam.position.copy(camPos); cam.lookAt(T.target);
      T.renderer.render(T.scene, cam);
      const dpr = window.devicePixelRatio || 1; const gs = Math.min(150, w*0.38) * dpr; const W = w*dpr, H = h*dpr; T.renderer.autoClear = false; T.renderer.clearDepth();
      T.renderer.setScissorTest(true);
      T.renderer.setScissor(W-gs, H-gs, gs, gs);
      T.renderer.setViewport(W-gs, H-gs, gs, gs);
      T.gCam.up.set(0,0,1);
      T.gCam.position.copy(camPos).sub(T.target).normalize().multiplyScalar(10);
      T.gCam.lookAt(0,0,0);
      T.renderer.render(T.gScene, T.gCam);
      T.renderer.autoClear = true; T.renderer.setScissorTest(false);
      T.renderer.setViewport(0,0,W,H);
      return true;
    } catch(e) { return false; }
  },
  toggleProjection(cv){ cv._ortho=!cv._ortho; if(cv._three) cv._three.ortho=cv._ortho; return cv._ortho; }
};
