import{i as e,t}from"./jsx-runtime-DUAcabCT.js";import{T as n,p as r}from"./index-wj9_k4ss.js";var i=e(n(),1),a=`
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`,o=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

#define MAX_BLOBS 10

const float FS = 1.0 / 64.0; // field-space scale, see note above

uniform vec3  uBlobs[MAX_BLOBS]; // xy = position (device px, origin bottom-left), z = radius
uniform int   uCount;
uniform vec3  uBg;
uniform vec3  uDrop;
uniform vec3  uHighlight;
uniform vec3  uLightDir;    // normalized on the JS side
uniform float uThreshold;   // ~1.0
uniform float uEdge;        // ~0.12 edge softness (field units)
uniform float uPixel;       // mosaic cell size in device px (0 = off)
uniform float uGrain;       // background grain amplitude (0 = off)
uniform float uGrainCell;   // grain cell size in device px
uniform float uNormalZ;     // bulge: lower = flatter drops
uniform float uSpecPower;   // specular exponent
uniform float uSheen;       // broad sheen amount on the lit side
uniform float uRim;         // rim darkening amount

// x = field value, yz = field gradient (in field-space units)
vec3 fieldAt(vec2 p) {
  vec3 acc = vec3(0.0);
  for (int i = 0; i < MAX_BLOBS; i++) {
    if (i >= uCount) break;
    vec2 d = p - uBlobs[i].xy * FS;
    float r = uBlobs[i].z * FS;
    // q is clamped from below: only affects fragments within ~6 device px of
    // a blob core (mask/body already saturated there) and keeps -2g/q finite
    // on fp16 hardware.
    float q = max(dot(d, d) + FS * FS, 1e-2);
    float g = min((r * r) / q, 64.0);
    acc.x += g;
    acc.yz += (-2.0 * g / q) * d;
  }
  return acc;
}

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  if (uPixel > 1.0) {
    frag = (floor(frag / uPixel) + 0.5) * uPixel; // optional mosaic
  }

  vec3 fg = fieldAt(frag * FS);
  float f = fg.x;
  float mask = smoothstep(uThreshold - uEdge, uThreshold + uEdge, f);

  // Fake normal from the field gradient. ×FS converts the gradient back to
  // per-device-pixel units; ×3.0 matches the reference central-difference
  // sampling with e = 1.5.
  vec3 n = normalize(vec3(-fg.yz * FS * 3.0, uNormalZ));

  vec3 L = uLightDir;
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), uSpecPower);

  // f grows quickly towards the blob core: use it to darken the rim band.
  float body = smoothstep(uThreshold, uThreshold * 2.3, f);

  vec3 dropCol = uDrop * (0.35 + 0.8 * diff);
  dropCol += uHighlight * pow(diff, 3.0) * uSheen;   // broad soft sheen
  dropCol *= mix(1.0 - uRim, 1.0, body);             // darker edges
  dropCol += uHighlight * spec * 0.9;                // glassy white dot

  // Subtle blocky grain on the light background (two octaves). Cells tile
  // every 64 units so the hash input stays inside mediump range.
  vec2 cell = mod(floor(gl_FragCoord.xy / uGrainCell), 64.0);
  float g1 = hash21(cell) - 0.5;
  float g2 = hash21(floor(cell / 3.0) + 17.0) - 0.5;
  vec3 bg = uBg + (g1 + g2 * 1.6) * uGrain;

  gl_FragColor = vec4(mix(bg, dropCol, mask), 1.0);
}
`,s={bg:`#F0F0F0`,drop:`#2C2C2C`,highlight:`#FFFFFF`,lightDir:[-.4,.6,.7],threshold:1,edge:.12,normalZ:.65,specPower:26,sheen:.26,rimDark:.35,pixelation:`soft`,grain:.022,cursorRadius:55,clusterStart:{x:.42,y:.55},clusterDrops:[{dx:-70,dy:28,r:95},{dx:62,dy:52,r:82},{dx:-4,dy:-62,r:74}],ambientDrops:[{x:.14,y:.78,r:62},{x:.86,y:.34,r:76}],clusterRadius:160,attractRadius:320,attractPull:.03,breakSpeed:1100,breakMargin:40,breakImpulse:600,springK:.06,damping:.9,driftAmp:30,mergeRadius:180,mergePull:.08,softPush:1,ambientAnchorK:.008,reclusterDelay:4,reclusterPull:.006,dprMax:2},c=(e,t,n)=>e<t?t:e>n?n:e;function l(e){return c(e/1280,.55,1)}function u(e,t,n){let r=l(t),i=[{x:t/2,y:n/2,vx:0,vy:0,r:0,baseR:e.cursorRadius*r,kind:`cursor`,bound:!1,home:{x:0,y:0},phase:0}];return e.clusterDrops.forEach((a,o)=>i.push({x:t*e.clusterStart.x+a.dx*r,y:n*e.clusterStart.y+a.dy*r,vx:0,vy:0,r:a.r*r,baseR:a.r*r,kind:`cluster`,bound:!0,home:{x:a.dx*r,y:a.dy*r},phase:o*2.39})),e.ambientDrops.forEach((e,a)=>i.push({x:t*e.x,y:n*e.y,vx:0,vy:0,r:e.r*r,baseR:e.r*r,kind:`ambient`,bound:!1,home:{x:e.x,y:e.y},phase:1.31+a*3.07})),i}function d(e,t,n){return{cx:t*e.clusterStart.x,cy:n*e.clusterStart.y,t:0,quietFor:0}}function f(e,t){return{tx:e/2,ty:t/2,active:!1,snap:!1,speed:0}}var p=3500;function m(e,t,n,r,i,a,o){let s=Math.min(e*60,2),l=t[0];if(n.snap)l.x=n.tx,l.y=n.ty,n.snap=!1,n.speed=0;else{let t=l.x,r=l.y,i=1-.8**s;l.x+=(n.tx-l.x)*i,l.y+=(n.ty-l.y)*i,n.speed=Math.hypot(l.x-t,l.y-r)/e}let u=n.active?l.baseR:0;l.r+=(u-l.r)*(1-.88**s),n.active||(n.tx+=(a/2-n.tx)*.01*s,n.ty+=(o/2-n.ty)*.01*s),r.t+=e,r.cx+=(Math.sin(r.t*.13)+.5*Math.sin(r.t*.31+1.7))*i.driftAmp*e,r.cy+=(Math.cos(r.t*.11)+.5*Math.sin(r.t*.23+.4))*i.driftAmp*e,r.cx+=(a*.45-r.cx)*.002*s,r.cy+=(o*.52-r.cy)*.002*s;let d=t.some(e=>e.kind===`cluster`&&e.bound);if(n.active){let e=l.x-r.cx,a=l.y-r.cy,o=Math.hypot(e,a);if(o<i.attractRadius&&(r.cx+=e*i.attractPull*s,r.cy+=a*i.attractPull*s),o<i.clusterRadius+i.breakMargin&&d&&n.speed>i.breakSpeed){let e=i.breakImpulse*Math.min(n.speed/i.breakSpeed,2.5);for(let n of t)if(n.kind===`cluster`&&n.bound){n.bound=!1;let t=n.x-l.x,r=n.y-l.y,i=Math.hypot(t,r)||1;n.vx+=t/i*e+(Math.random()-.5)*e*.4,n.vy+=r/i*e+(Math.random()-.5)*e*.4}r.quietFor=0}}for(let e of t)if(e.kind!==`cursor`)if(e.kind===`cluster`&&e.bound)e.vx+=(r.cx+e.home.x-e.x)*i.springK*s,e.vy+=(r.cy+e.home.y-e.y)*i.springK*s;else{if(n.active){let t=l.x-e.x,n=l.y-e.y,r=Math.hypot(t,n);if(r<i.mergeRadius){let a=i.mergePull*(1-r/i.mergeRadius)*s;e.vx+=t*a,e.vy+=n*a}}if(e.kind===`ambient`){let t=e.home.x*a+Math.sin(r.t*.17+e.phase)*14,n=e.home.y*o+Math.cos(r.t*.14+e.phase)*12;e.vx+=(t-e.x)*i.ambientAnchorK*s,e.vy+=(n-e.y)*i.ambientAnchorK*s}else r.quietFor>i.reclusterDelay&&(e.vx+=(r.cx+e.home.x-e.x)*i.reclusterPull*s,e.vy+=(r.cy+e.home.y-e.y)*i.reclusterPull*s)}if(t.some(e=>e.kind===`cluster`&&!e.bound)&&(r.quietFor=n.speed<120?r.quietFor+e:0,r.quietFor>i.reclusterDelay)){let e=t.filter(e=>e.kind===`cluster`&&!e.bound&&(!n.active||Math.hypot(l.x-e.x,l.y-e.y)>i.mergeRadius*.7));if(e.length&&!d){let t=0,n=0;for(let r of e)t+=r.x-r.home.x,n+=r.y-r.home.y;r.cx=t/e.length,r.cy=n/e.length}for(let t of e)Math.hypot(r.cx+t.home.x-t.x,r.cy+t.home.y-t.y)<300&&(t.bound=!0)}for(let e=0;e<t.length;e++)for(let n=e+1;n<t.length;n++){let r=t[e],a=t[n];if(r.r<1||a.r<1)continue;let o=a.x-r.x,s=a.y-r.y,c=Math.hypot(o,s)||1,l=(r.r+a.r)*.8;if(c<l){let e=(l-c)/c*.5*i.softPush;r.kind===`cursor`?(a.x+=o*e*2,a.y+=s*e*2):a.kind===`cursor`?(r.x-=o*e*2,r.y-=s*e*2):(r.x-=o*e,r.y-=s*e,a.x+=o*e,a.y+=s*e)}}let f=i.damping**+s;for(let n of t){if(n.kind===`cursor`)continue;n.vx*=f,n.vy*=f;let t=Math.hypot(n.vx,n.vy);t>p&&(n.vx=n.vx/t*p,n.vy=n.vy/t*p),n.x+=n.vx*e,n.y+=n.vy*e,n.vx+=(c(n.x,n.r,a-n.r)-n.x)*.02*s,n.vy+=(c(n.y,n.r,o-n.r)-n.y)*.02*s,n.x=c(n.x,-200,a+200),n.y=c(n.y,-200,o+200)}}var h=t(),g={off:0,soft:7,strong:14};function _(e){let t=e.replace(`#`,``);t.length===3&&(t=t[0]+t[0]+t[1]+t[1]+t[2]+t[2]);let n=parseInt(t,16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}function v(e,t,n){let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(console.error(`DropletField shader error:`,e.getShaderInfoLog(r)),e.deleteShader(r),null)):null}function y({params:e,className:t}){let n=(0,i.useRef)(null),c=(0,i.useRef)(null),l=r(),p=(0,i.useMemo)(()=>({...s,...e}),[e]),y=(0,i.useRef)(p);return(0,i.useEffect)(()=>{y.current=p},[p]),(0,i.useEffect)(()=>{let e=n.current,t=c.current;if(!e||!t)return;let r=t.getContext(`webgl`,{alpha:!1,depth:!1,stencil:!1,antialias:!1,powerPreference:`high-performance`})??t.getContext(`experimental-webgl`);if(!r)return;let i=()=>{let e=v(r,r.VERTEX_SHADER,a),t=v(r,r.FRAGMENT_SHADER,o);if(!e||!t)return null;let n=r.createProgram();if(!n)return null;if(r.attachShader(n,e),r.attachShader(n,t),r.bindAttribLocation(n,0,`aPos`),r.linkProgram(n),!r.getProgramParameter(n,r.LINK_STATUS))return console.error(`DropletField link error:`,r.getProgramInfoLog(n)),null;r.useProgram(n);let i=r.createBuffer();if(!i)return null;r.bindBuffer(r.ARRAY_BUFFER,i),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,2,r.FLOAT,!1,0,0);let s=e=>r.getUniformLocation(n,e);return{prog:n,vs:e,fs:t,buf:i,loc:{blobs:s(`uBlobs[0]`),count:s(`uCount`),bg:s(`uBg`),drop:s(`uDrop`),highlight:s(`uHighlight`),lightDir:s(`uLightDir`),threshold:s(`uThreshold`),edge:s(`uEdge`),pixel:s(`uPixel`),grain:s(`uGrain`),grainCell:s(`uGrainCell`),normalZ:s(`uNormalZ`),specPower:s(`uSpecPower`),sheen:s(`uSheen`),rim:s(`uRim`)}}},s=i();if(!s)return;let p=1,h=1,b=1,x={left:0,top:0,width:1,height:1},S=y.current,C=u(S,p,h),w=d(S,p,h),T=f(p,h),E=new Float32Array(30),D=new Map,O=e=>{let t=D.get(e);return t||(t=_(e),D.set(e,t)),t},k=0,A=0,j=!0,M=!1,N=!1,P=()=>{if(!s||N)return;let e=s.loc;S=y.current;let t=0;for(let e of C)e.r<.5||t>=10||(E[t*3]=e.x*b,E[t*3+1]=e.y*b,E[t*3+2]=e.r*b,t++);let[n,i,a]=S.lightDir,o=Math.hypot(n,i,a)||1,c=g[S.pixelation]*b;r.uniform3fv(e.blobs,E),r.uniform1i(e.count,t),r.uniform3fv(e.bg,O(S.bg)),r.uniform3fv(e.drop,O(S.drop)),r.uniform3fv(e.highlight,O(S.highlight)),r.uniform3f(e.lightDir,n/o,i/o,a/o),r.uniform1f(e.threshold,S.threshold),r.uniform1f(e.edge,S.edge),r.uniform1f(e.pixel,c),r.uniform1f(e.grain,S.grain),r.uniform1f(e.grainCell,Math.max(c,8*b)),r.uniform1f(e.normalZ,S.normalZ),r.uniform1f(e.specPower,S.specPower),r.uniform1f(e.sheen,S.sheen),r.uniform1f(e.rim,S.rimDark),r.drawArrays(r.TRIANGLES,0,3)},F=()=>{let n=p===1,i=e.getBoundingClientRect();if(x={left:i.left,top:i.top,width:i.width,height:i.height},p=Math.max(1,i.width),h=Math.max(1,i.height),b=Math.min(window.devicePixelRatio||1,y.current.dprMax),t.width=Math.max(1,Math.round(p*b)),t.height=Math.max(1,Math.round(h*b)),r.viewport(0,0,t.width,t.height),n)C=u(y.current,p,h),w=d(y.current,p,h),T.tx=p/2,T.ty=h/2;else for(let e of C)e.x=Math.min(Math.max(e.x,e.r),p-e.r),e.y=Math.min(Math.max(e.y,e.r),h-e.r);P()},I=e=>{if(k=requestAnimationFrame(I),!A){A=e;return}let t=(e-A)/1e3;A=e,!(t<=0)&&(t>.25&&(T.snap=!0),m(Math.min(t,1/30),C,T,w,y.current,p,h),P())},L=()=>{let e=!M&&!N&&!document.hidden&&j&&!l;e&&!k?(A=0,k=requestAnimationFrame(I)):!e&&k&&(cancelAnimationFrame(k),k=0)},R=e=>{T.tx=Math.min(Math.max(e.clientX-x.left,-80),x.width+80),T.ty=Math.min(Math.max(x.height-(e.clientY-x.top),-80),x.height+80),T.active||(T.active=!0,T.snap=!0)},z=()=>{T.active=!1},B=()=>{let t=e.getBoundingClientRect();x={left:t.left,top:t.top,width:t.width,height:t.height}},V=e=>{e.preventDefault(),N=!0,L()},H=()=>{s=i(),N=!s,F(),L()};t.addEventListener(`webglcontextlost`,V),t.addEventListener(`webglcontextrestored`,H);let U,W=new ResizeObserver(()=>{clearTimeout(U),U=setTimeout(F,120)});W.observe(e);let G=new IntersectionObserver(e=>{j=e[0]?.isIntersecting??!0,L()});G.observe(e);let K=()=>L();return F(),l?P():(window.addEventListener(`pointermove`,R,{passive:!0}),window.addEventListener(`pointerdown`,R,{passive:!0}),window.addEventListener(`blur`,z),document.documentElement.addEventListener(`pointerleave`,z),window.addEventListener(`scroll`,B,{passive:!0}),document.addEventListener(`visibilitychange`,K),L()),()=>{M=!0,k&&cancelAnimationFrame(k),k=0,clearTimeout(U),W.disconnect(),G.disconnect(),t.removeEventListener(`webglcontextlost`,V),t.removeEventListener(`webglcontextrestored`,H),window.removeEventListener(`pointermove`,R),window.removeEventListener(`pointerdown`,R),window.removeEventListener(`blur`,z),document.documentElement.removeEventListener(`pointerleave`,z),window.removeEventListener(`scroll`,B),document.removeEventListener(`visibilitychange`,K),s&&(r.deleteBuffer(s.buf),r.deleteProgram(s.prog),r.deleteShader(s.vs),r.deleteShader(s.fs))}},[l]),(0,h.jsx)(`div`,{ref:n,className:t,"aria-hidden":`true`,style:{position:`absolute`,inset:0,zIndex:0,overflow:`hidden`,pointerEvents:`none`},children:(0,h.jsx)(`canvas`,{ref:c,style:{width:`100%`,height:`100%`,display:`block`}})})}var b={hero:`_hero_1qcpr_5`,content:`_content_1qcpr_27`,kicker:`_kicker_1qcpr_67`,title:`_title_1qcpr_91`,label:`_label_1qcpr_111`,labelLeft:`_labelLeft_1qcpr_131`,labelRight:`_labelRight_1qcpr_139`},x=`SLASH — EXPERIMENT LAB`,S=`EXPERIMENTS`,C=`OLTRE L'INTERFACCIA`,w=`PROTOTIPI / R&D`,T=`DAL 2025`;function E(){return(0,i.useEffect)(()=>{let e=document.title;return document.title=`Slash — Experiment Lab`,()=>{document.title=e}},[]),(0,h.jsx)(`main`,{children:(0,h.jsxs)(`section`,{className:b.hero,children:[(0,h.jsx)(y,{}),(0,h.jsxs)(`div`,{className:b.content,children:[(0,h.jsx)(`p`,{className:b.kicker,children:x}),(0,h.jsxs)(`h1`,{className:b.title,children:[S,(0,h.jsx)(`br`,{}),C]}),(0,h.jsx)(`p`,{className:`${b.label} ${b.labelLeft}`,children:w}),(0,h.jsx)(`p`,{className:`${b.label} ${b.labelRight}`,children:T})]})]})})}export{E as default};