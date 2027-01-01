import * as THREE from './three.module.min.js';
// three.js viewer (MIT), same renderer Printproof uses.
// mesh: flat vertex array [[x,y,z],...] triangles; colors: per-triangle palette index; palette: hex strings
window.STBViewer = {
  render(cv, mesh, ax, ay, zoom, colors, palette) {
    try {
      const w = cv.clientWidth || 300, h = cv.clientHeight || 300;
      if (!cv._three || cv._threeMesh !== mesh) {
        cv._threeMesh = mesh;
        const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
        renderer.setPixelRatio(window.devicePixelRatio || 1);
        const scene = new THREE.Scene();
        const geo = new THREE.BufferGeometry();
        let mn = [1e9,1e9,1e9], mx = [-1e9,-1e9,-1e9];
        for (const v of mesh) for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], v[i]); mx[i] = Math.max(mx[i], v[i]); }
        const c = mn.map((v, i) => (v + mx[i]) / 2);
        const span = Math.max(mx[0]-mn[0], mx[1]-mn[1], mx[2]-mn[2]) || 1;
        const pos = new Float32Array(mesh.length * 3);
        const col = new Float32Array(mesh.length * 3);
        const pal = (palette && palette.length ? palette : ['#14b8a6']).map(hx => new THREE.Color(hx));
        for (let i = 0; i < mesh.length; i++) {
          const v = mesh[i];
          pos[i*3] = (v[0]-c[0]) / span * 2;
          pos[i*3+1] = (v[2]-c[2]) / span * 2;   // model Z up
          pos[i*3+2] = -(v[1]-c[1]) / span * 2;
          const rgb = pal[Math.min(colors ? (colors[Math.floor(i/3)] || 0) : 0, pal.length - 1)];
          col[i*3] = rgb.r; col[i*3+1] = rgb.g; col[i*3+2] = rgb.b;
        }
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        geo.computeVertexNormals();
        const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
        const obj = new THREE.Mesh(geo, mat);
        scene.add(obj);
        scene.add(new THREE.AmbientLight(0xffffff, 0.75));
        const dl = new THREE.DirectionalLight(0xffffff, 1.6);
        dl.position.set(0.4, 0.6, 0.8); scene.add(dl);
        const cam = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
        cv._three = { renderer, scene, cam, obj };
      }
      const { renderer, scene, cam, obj } = cv._three;
      renderer.setSize(w, h, false);
      cam.aspect = w / h; cam.updateProjectionMatrix();
      obj.rotation.set(0, 0, 0);
      obj.rotateY(ay); obj.rotateX(ax - Math.PI / 2 + 0.9);
      cam.position.set(0, 0, 4.2 / (zoom || 1));
      cam.lookAt(0, 0, 0);
      renderer.render(scene, cam);
      return true;
    } catch (e) { return false; }
  }
};
