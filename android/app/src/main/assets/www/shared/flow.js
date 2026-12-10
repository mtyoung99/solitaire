/* Flow table: swirling liquid, like marbled ink drifting under the cards.
   A small picture of a warped colour field is redrawn about 30 times a second and stretched
   smoothly to fill the screen, which keeps it light on the phone. */
const FLOWFX=(()=>{
  const DAY=['#0b2337','#114e68','#18807d','#2a9f98','#2f45a0','#68379a','#185c99','#0b2337'];
  const NIGHT=['#040e17','#0a2c3c','#0f514c','#18706c','#1f2a68','#42225a','#0f3b61','#040e17'];
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const lut=stops=>{const c=stops.map(hex),n=c.length-1,o=new Uint8ClampedArray(256*3);
    for(let i=0;i<256;i++){const f=i/255*n,k=Math.min(n-1,f|0),u=f-k,s=u*u*(3-2*u);for(let j=0;j<3;j++)o[i*3+j]=c[k][j]+(c[k+1][j]-c[k][j])*s}return o};
  const L={day:lut(DAY),night:lut(NIGHT)};
  let cv=null,ctx=null,img=null,W=0,H=0,raf=0,t=Math.random()*200,last=0,on=false,moving=true,pal=L.day;
  function size(){
    const w=48,h=Math.max(48,Math.round(w*innerHeight/Math.max(1,innerWidth)));
    if(w===W&&h===H)return;W=w;H=h;cv.width=W;cv.height=H;img=ctx.createImageData(W,H);
  }
  function draw(){
    const d=img.data,sx=3.2/W,sy=3.2/W,S=Math.sin,C=Math.cos,a=t*.21,b=t*.17,c=t*.13;
    let p=0;
    for(let j=0;j<H;j++){const y=j*sy;
      for(let i=0;i<W;i++){const x=i*sx;
        // two rounds of warping bend the stripes into swirls that slowly fold over each other
        const qx=S(x*1.3+S(y*1.7+a)*1.2-b)+C(y*.9-c),qy=C(y*1.1+S(x*1.5-b)*1.2+a)+S(x*.8+c);
        const rx=x+qx*.95,ry=y+qy*.95;
        const v=S(rx*1.6+C(ry*1.9+b)*1.1+a*.7)*.5+S(ry*1.2-rx*.6-c)*.5;
        let k=((v*.5+.5)*255)|0;k=k<0?0:k>255?255:k;k*=3;
        d[p]=pal[k];d[p+1]=pal[k+1];d[p+2]=pal[k+2];d[p+3]=255;p+=4;
      }
    }
    ctx.putImageData(img,0,0);
  }
  function loop(now){
    raf=0;if(!on)return;
    if(now-last>=32){t+=Math.min(now-last,100)/1250;last=now;draw()}
    if(moving&&!document.hidden)raf=requestAnimationFrame(loop);
  }
  function kick(){if(on&&moving&&!raf&&!document.hidden){last=performance.now();raf=requestAnimationFrame(loop)}}
  addEventListener('resize',()=>{if(on){size();draw()}});
  document.addEventListener('visibilitychange',kick);
  return{
    /* show: whether the Flow table is chosen; move: whether it moves; night: darker colours */
    set(show,move,night){
      if(!cv){cv=document.getElementById('flowCv');ctx=cv.getContext('2d')}
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
      on=show;moving=move&&!reduce;pal=night?L.night:L.day;
      if(!on){if(raf)cancelAnimationFrame(raf);raf=0;return}
      size();draw();kick();
    },
    /* a still picture of the current colours, for the preview in the Style screen */
    snap(night){
      const c=document.createElement('canvas');c.width=24;c.height=16;const x=c.getContext('2d'),im=x.createImageData(24,16),P=night?L.night:L.day,d=im.data,S=Math.sin,C=Math.cos;
      let p=0;for(let j=0;j<16;j++)for(let i=0;i<24;i++){const X=i*.12,Y=j*.12,qx=S(X*1.3+S(Y*1.7)*1.2)+C(Y*.9),qy=C(Y*1.1+S(X*1.5)*1.2)+S(X*.8),rx=X+qx*.95,ry=Y+qy*.95,v=S(rx*1.6+C(ry*1.9)*1.1)*.5+S(ry*1.2-rx*.6)*.5;
        let k=((v*.5+.5)*255)|0;k=Math.max(0,Math.min(255,k))*3;d[p]=P[k];d[p+1]=P[k+1];d[p+2]=P[k+2];d[p+3]=255;p+=4}
      x.putImageData(im,0,0);return c.toDataURL();
    }
  };
})();
