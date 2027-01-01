window.STBSlicer = {
  slice(mesh, opts) {
    const o = Object.assign({ layerHeight:0.2, lineWidth:0.42, walls:2, infill:0.15, speed:60, density:1.24, topLayers:4, bottomLayers:3, support:false, overhangArea:0, overhangMaxZ:0 }, opts||{});
    if (!mesh || !mesh.length) return null;
    if (mesh[0] && typeof mesh[0][0]==='number') { const t=[]; for(let i=0;i+2<mesh.length;i+=3)t.push([mesh[i],mesh[i+1],mesh[i+2]]); mesh=t; }
    let minZ=1e9,maxZ=-1e9; for(const tri of mesh)for(const v of tri){if(v[2]<minZ)minZ=v[2];if(v[2]>maxZ)maxZ=v[2];}
    const layers=Math.max(1,Math.ceil((maxZ-minZ)/o.layerHeight));
    let pathMm=0;
    for(let L=0;L<layers;L++){
      const z=minZ+(L+0.5)*o.layerHeight; let perim=0; const segs=[];
      for(const tri of mesh){ const pts=[];
        for(let i=0;i<3;i++){const a=tri[i],b=tri[(i+1)%3];
          if((a[2]-z)*(b[2]-z)<0){const t=(z-a[2])/(b[2]-a[2]);pts.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}}
        if(pts.length===2){perim+=Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]);segs.push(pts);} }
      // area via scanline even-odd at 1mm rows
      let area=0;
      if(segs.length){ let minY=1e9,maxY=-1e9; for(const s of segs)for(const p of s){if(p[1]<minY)minY=p[1];if(p[1]>maxY)maxY=p[1];}
        for(let y=minY+0.5;y<maxY;y+=1){ const xs=[];
          for(const s of segs){const [a,b]=s; if((a[1]-y)*(b[1]-y)<0){const t=(y-a[1])/(b[1]-a[1]);xs.push(a[0]+t*(b[0]-a[0]));}}
          xs.sort((a,b)=>a-b); for(let i=0;i+1<xs.length;i+=2) area+=xs[i+1]-xs[i]; } }
      const solid = L<o.bottomLayers || L>=layers-o.topLayers;
      const infillPath = area>0 ? area*(solid?1:o.infill)/o.lineWidth : 0;
      pathMm += perim*o.walls + infillPath;
    }
    let supportGrams=0;
    if(o.support && o.overhangArea>0){ const supVol=o.overhangArea*Math.min(o.overhangMaxZ||30,60)*0.08; supportGrams=supVol/1000*o.density; }
    const vol=pathMm*o.lineWidth*o.layerHeight, grams=vol/1000*o.density+supportGrams, sec=pathMm/o.speed*1.35;
    return {layers,pathMm:Math.round(pathMm),grams:Math.round(grams*10)/10,minutes:Math.round(sec/60)};
  }
};
