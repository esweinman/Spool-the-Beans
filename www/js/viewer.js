import * as THREE from './three.module.min.js';
// Viewer copied from Printproof (MIT, github.com/SamiSalah221/3mf-to-glb):
// model coordinates unchanged, camera from -Y toward +Y, Z up, fov 35,
// NoToneMapping, ambient 0.75 + directional 0.45/0.2, XYZ gizmo
// (#E5484D/#46A758/#3E8FDD), perspective/orthographic toggle, Orient reset.
window.STBViewer = {
  render(cv, mesh, ax, ay, zoom, colors, palette) {
    try {
      const w = cv.clientWidth || 300, h = cv.clientHeight || 300;
      if (!cv._three || cv._threeMesh !== mesh) {
        cv._threeMesh = mesh;
        const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
        renderer.setPixelRatio(window.devicePixelRatio || 1);
        renderer.toneMapping = THREE.NoToneMapping;
        const scene = new THREE.Scene();
        let mn = [1e9,1e9,1e9], mx = [-1e9,-1e9,-1e9];
        for (const v of mesh) for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], v[i]); mx[i] = Math.max(mx[i], v[i]); }
        const c = mn.map((v, i) => (v + mx[i]) / 2);
        const span = Math.max(mx[0]-mn[0], mx[1]-mn[1], mx[2]-mn[2]) || 1;
        const scale = 3 / span; // DISPLAY_FRAME = 3
        const pos = new Float32Array(mesh.length * 3);
        const col = new Float32Array(mesh.length * 3);
        const pal = (palette && palette.length ? palette : ['#14b8a6']).map(hx => new THREE.Color(hx));
        for (let i = 0; i < mesh.length; i++) {
          const v = mesh[i];
          pos[i*3] = (v[0]-c[0]) * scale;
          pos[i*3+1] = (v[1]-c[1]) * scale;
          pos[i*3+2] = (v[2]-c[2]) * scale;
          const rgb = pal[Math.min(colors ? (colors[Math.floor(i/3)] || 0) : 0, pal.length - 1)];
          col[i*3] = rgb.r; col[i*3+1] = rgb.g; col[i*3+2] = rgb.b;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        geo.computeVertexNormals();
        const obj = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
        scene.add(obj);
        scene.add(new THREE.AmbientLight(0xffffff, 0.75));
        const d1 = new THREE.DirectionalLight(0xffffff, 0.45); d1.position.set(5,5,5); scene.add(d1);
        const d2 = new THREE.DirectionalLight(0xffffff, 0.2); d2.position.set(-4,3,-2); scene.add(d2);
        // XYZ gizmo scene
        const gScene = new THREE.Scene();
        const axisCols = ['#E5484D', '#46A758', '#3E8FDD'];
        const dirs = [new THREE.Vector3(1,0,0), new THREE.Vector3(0,1,0), new THREE.Vector3(0,0,1)];
        dirs.forEach((dir, i) => {
          const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), dir]);
          gScene.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: axisCols[i] })));
          const sph = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), new THREE.MeshBasicMaterial({ color: axisCols[i] }));
          sph.position.copy(dir); gScene.add(sph);
        });
        const gCam = new THREE.OrthographicCamera(-1.6, 1.6, 1.6, -1.6, 0.1, 100);
        cv._three = { renderer, scene, obj, gScene, gCam, ortho: false };
      }
      const T = cv._three;
      T.renderer.setSize(w, h, false);
      const dist = 7 / (zoom || 1);
      // orbit: ay around Z, ax elevation; home = from -Y, Z up
      const theta = ay - 0.7, phi = Math.max(-1.4, Math.min(1.4, ax - 0.9));
      const camPos = new THREE.Vector3(
        Math.sin(theta) * Math.cos(phi) * dist,
        -Math.cos(theta) * Math.cos(phi) * dist,
        Math.sin(phi) * dist);
      let cam;
      if (T.ortho) {
        const vh = 2 * 7 * Math.tan(35 * Math.PI / 180 / 2) / (zoom || 1);
        cam = new THREE.OrthographicCamera(-vh*w/h/2, vh*w/h/2, vh/2, -vh/2, 0.01, 100);
      } else {
        cam = new THREE.PerspectiveCamera(35, w / h, 0.01, 100);
      }
      cam.up.set(0, 0, 1);
      cam.position.copy(camPos);
      cam.lookAt(0, 0, 0);
      T.renderer.render(T.scene, cam);
      // gizmo top-right
      const gs = Math.min(110, w * 0.3) * (window.devicePixelRatio || 1);
      T.renderer.setScissorTest(true);
      T.renderer.setScissor(cv.width - gs, cv.height - gs, gs, gs);
      T.renderer.setViewport(cv.width - gs, cv.height - gs, gs, gs);
      T.gCam.up.set(0, 0, 1);
      T.gCam.position.copy(camPos).normalize().multiplyScalar(10);
      T.gCam.lookAt(0, 0, 0);
      T.renderer.render(T.gScene, T.gCam);
      T.renderer.setScissorTest(false);
      T.renderer.setViewport(0, 0, cv.width, cv.height);
      return true;
    } catch (e) { return false; }
  },
  toggleProjection(cv) { if (cv._three) cv._three.ortho = !cv._three.ortho; return cv._three ? cv._three.ortho : false; }
};
