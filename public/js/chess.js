/* Chess render: a ray-marched studio scene. One pawn steps out of the row, turns orange and grows into a king.
   Draws into <canvas id="chess"> and does nothing on pages without one. Used by the home hero and the admin sign in. */
(function(){
  const cv = document.getElementById('chess'); if (!cv) return;
  const gl = cv.getContext('webgl', { antialias:false, alpha:false, powerPreference:'high-performance' });
  if (!gl) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
precision highp float;
uniform vec2 R;uniform float T,M,C,F,RY,OY,FOC,CK;uniform vec3 CP,CT;
#define S 1.3
#define HX 2.6
float sdRC(vec2 q,float r,float h,float rr){vec2 d=vec2(q.x-r+rr,abs(q.y)-h+rr);return min(max(d.x,d.y),0.)+length(max(d,0.))-rr;}
float sdCone(vec2 q,float y0,float r0,float y1,float r1){float h=(y1-y0)*.5;vec2 p=vec2(q.x,q.y-(y0+h));vec2 k1=vec2(r1,h),k2=vec2(r1-r0,2.*h);
 vec2 ca=vec2(p.x-min(p.x,(p.y<0.)?r0:r1),abs(p.y)-h);vec2 cb=p-k1+k2*clamp(dot(k1-p,k2)/dot(k2,k2),0.,1.);
 float s=(cb.x<0.&&ca.y<0.)?-1.:1.;return s*sqrt(min(dot(ca,ca),dot(cb,cb)));}
float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float base(vec2 q){float d=sdRC(vec2(q.x,q.y-.07),.52,.07,.03);return smin(d,sdRC(vec2(q.x,q.y-.19),.43,.06,.03),.04);}
float pawn(vec3 p){vec2 q=vec2(length(p.xz),p.y);float d=base(q);
 d=smin(d,sdCone(q,.22,.37,.88,.16),.06);d=smin(d,sdRC(vec2(q.x,q.y-.9),.29,.04,.02),.04);
 return smin(d,length(vec2(q.x,q.y-1.17))-.27,.05);}
float king(vec3 p){vec2 q=vec2(length(p.xz),p.y);float d=base(q);
 d=smin(d,sdCone(q,.22,.39,1.5,.19),.06);d=smin(d,sdRC(vec2(q.x,q.y-1.55),.33,.04,.02),.04);
 d=smin(d,sdRC(vec2(q.x,q.y-1.64),.26,.03,.015),.03);d=smin(d,sdCone(q,1.66,.2,1.98,.31),.04);
 d=smin(d,sdRC(vec2(q.x,q.y-2.01),.3,.035,.02),.03);d=smin(d,length(vec2(q.x,q.y-2.06))-.15,.04);
 float c=min(sdBox(p-vec3(0.,2.36,0.),vec3(.05,.2,.05)),sdBox(p-vec3(0.,2.42,0.),vec3(.17,.05,.05)));
 return smin(d,c,.02);}
const vec3 CB=vec3(.36,.1,.17);
vec3 cq(vec3 p,vec3 c,float yaw,float tilt){vec3 q=p-vec3(c.x,c.y*CK,c.z);float cs=cos(yaw),sn=sin(yaw);q.xz=mat2(cs,-sn,sn,cs)*q.xz;cs=cos(tilt);sn=sin(tilt);q.xy=mat2(cs,-sn,sn,cs)*q.xy;return q;}
float cd(vec3 q){float k=max(CK,.001);return (sdBox(q/k,CB-.012)-.012)*k;}
// four stacks of notes, two on each side of the king, some lying flat and some leaning
vec3 Q0(vec3 p){return cq(p,vec3(HX-.9,.1,F+.35),.5,0.);}
vec3 Q1(vec3 p){return cq(p,vec3(HX-1.18,.24,F+.05),.75,.38);}
vec3 Q2(vec3 p){return cq(p,vec3(HX+.92,.1,F-.05),-.45,0.);}
vec3 Q3(vec3 p){return cq(p,vec3(HX+1.12,.24,F+.38),-.8,-.38);}
float cash(vec3 p){return min(min(cd(Q0(p)),cd(Q1(p))),min(cd(Q2(p)),cd(Q3(p))));}
vec2 map(vec3 p){
 vec2 r=vec2(p.y,0.);
 // two rows of black pawns
 float best=1e9;
 for(int k=0;k<2;k++){
  float zr=-2.7*float(k),ox=float(k)*S*.5;
  vec3 q=p-vec3(ox,0.,zr);
  // every pawn in a row fits inside a slab 1.5 high and 1.2 deep: far from it, its distance is a safe step and the pawns are skipped
  float d=max(q.y-1.5,abs(q.z)-.6);
  if(d<.15){
   float id=clamp(floor(q.x/S+.5),-8.,40.);
   if(k==0&&abs(id-2.)<.5){d=min(pawn(q-vec3((id-1.)*S,0.,0.)),pawn(q-vec3((id+1.)*S,0.,0.)));}
   else d=pawn(q-vec3(id*S,0.,0.));
  }
  best=min(best,d);
 }
 if(best<r.x)r=vec2(best,1.);
 // the hero piece
 vec3 h=p-vec3(HX,0.,F);float cs=cos(RY),sn=sin(RY);h.xz=mat2(cs,-sn,sn,cs)*h.xz;
 float bb=length(h-vec3(0.,1.2,0.))-1.5;
 float dh=bb>.3?bb:M<.001?pawn(h):M>.999?king(h):mix(pawn(h),king(h),M);
 if(dh<r.x)r=vec2(dh,2.);
 if(CK>.01&&length(p.xz-vec2(HX,F))<2.2){float dc=cash(p);if(dc<r.x)r=vec2(dc,4.);}
 return r;}
vec3 nor(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec2 march(vec3 ro,vec3 rd,float mx,int N){float t=.02;vec2 h=vec2(0.);
 for(int i=0;i<160;i++){if(i>=N)break;vec3 p=ro+rd*t;if(p.y>2.9&&rd.y>0.)return vec2(-1.);h=map(p);if(abs(h.x)<.0008*t)return vec2(t,h.y);t+=h.x*.85;if(t>mx)break;}
 return vec2(-1.);}
float shadow(vec3 ro,vec3 rd){float r=1.,t=.03;for(int i=0;i<40;i++){float h=map(ro+rd*t).x;r=min(r,10.*h/t);t+=clamp(h,.02,.3);if(r<.002||t>9.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<6;i++){float h=.05*float(i);o+=(h-map(p+n*h).x)*s;s*=.7;}return clamp(1.-2.2*o,0.,1.);}
vec3 env(vec3 d){vec3 c=vec3(.003)+vec3(.012)*max(d.y,0.);
 c+=vec3(1.)*4.*smoothstep(.86,.97,dot(d,normalize(vec3(-.35,1.,.45))));
 c+=vec3(1.,.96,.92)*2.*smoothstep(.94,.985,dot(d,normalize(vec3(.9,.35,-.3))));
 c+=vec3(.6)*smoothstep(.9,.99,dot(d,normalize(vec3(-1.,.25,.2))));
 return c;}
const vec3 OR=vec3(.776,.095,.027);
vec3 shade(vec3 p,vec3 rd,float m,bool full){
 vec3 n=m<.5?vec3(0.,1.,0.):nor(p);
 vec3 L=normalize(vec3(-.45,.95,.55));
 vec3 alb;
 vec2 hp=p.xz-vec2(HX,F);float pool=exp(-dot(hp,hp)*.55)*C;
 if(m>3.5){
  vec3 q=Q0(p);float bd=cd(q);vec3 t1=Q1(p);float d1=cd(t1);if(d1<bd){bd=d1;q=t1;}t1=Q2(p);d1=cd(t1);if(d1<bd){bd=d1;q=t1;}t1=Q3(p);d1=cd(t1);if(d1<bd){bd=d1;q=t1;}
  q/=max(CK,.001);
  // GH₵200 notes: brown and red, light border, portrait on one end, watermark and silver thread on the other
  vec3 br=vec3(.085,.028,.01),rd=vec3(.2,.025,.014),bg=vec3(.32,.2,.1);
  if(abs(q.y)>CB.y-.02){
   float e=max(abs(q.x)/CB.x,abs(q.z)/CB.z);
   alb=mix(br,rd,smoothstep(-.3,.3,q.x)*.8+.1*sin(q.z*60.+q.x*25.));
   if(e>.93)alb=bg;
   if(length((q.xz-vec2(-.19,0.))/vec2(.09,.11))<1.)alb=vec3(.09,.035,.015);
   if(length((q.xz-vec2(.25,0.))/vec2(.06,.09))<1.)alb=vec3(.55,.42,.27);
   if(abs(q.x-.15)<.008)alb=vec3(.6);
  }
  else{float s=step(.5,fract(q.y*95.));alb=mix(br*1.2,bg*.7,s*.5);}
  if(abs(q.x)<.045)alb=OR*.85;
 }
 else if(m<.5){vec2 g=floor((p.xz+S*.5)/S);float ch=mod(g.x+g.y,2.);alb=mix(vec3(.010),vec3(.0035),ch);}
 else if(m<1.5)alb=vec3(.006);
 else alb=mix(vec3(.006),OR,C);
 float sh=full?shadow(p+n*.01,L):1.;
 float a=full?ao(p,n):1.;
 float dif=clamp(dot(n,L),0.,1.)*sh;
 vec3 col=alb*(dif*vec3(2.6,2.45,2.3)+a*vec3(.12));
 // orange spotlight on the chosen piece and the floor around it
 col+=alb*pool*vec3(1.6,.75,.45)*a*1.4;
 col+=OR*pool*.06*a*(m<.5?1.:.4);
 if(m>.5){
  float mt=m>3.5?.15:1.;
  float fr=.04+.96*pow(1.-clamp(dot(n,-rd),0.,1.),5.);
  vec3 h=normalize(L-rd);float sp=pow(clamp(dot(n,h),0.,1.),120.)*sh;
  col+=sp*vec3(3.)*(m>1.5?1.:.8)*mt;
  float k=(m>1.5)?mix(.5,.35,C):.6;
  col+=env(reflect(rd,n))*(fr+k*.12)*a*(full?1.:.6)*mt;
 }
 return col;}
vec3 ACES(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;uv.y+=OY;
 vec3 ww=normalize(CT-CP),uu=normalize(cross(ww,vec3(0.,1.,0.))),vv=cross(uu,ww);
 vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww),ro=CP;
 vec3 bg=vec3(.0012);
 vec3 col=bg;
 vec2 h=march(ro,rd,60.,150);
 if(h.x>0.){
  vec3 p=ro+rd*h.x;
  col=shade(p,rd,h.y,true);
  if(h.y<.5){
   vec3 r=reflect(rd,vec3(0.,1.,0.));
   float fr=.06+.94*pow(1.-clamp(-rd.y,0.,1.),5.);
   vec2 h2=march(p+vec3(0.,.002,0.),r,8.,70);
   vec3 rc=h2.x>0.?shade(p+r*h2.x,r,h2.y,false)*exp(-h2.x*.35):env(r)*.15;
   col+=rc*(fr*.85+.12);
  }
  col=mix(col,bg,1.-exp(-.0016*h.x*h.x));
 }
 col=ACES(col*1.15);
 vec2 q=gl_FragCoord.xy/R;col*=.35+.65*pow(16.*q.x*q.y*(1.-q.x)*(1.-q.y),.18);
 col=pow(col,vec3(1./2.2));
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
 gl_FragColor=vec4(col,1.);
}`;
  function sh(t, s){ const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return null; } return o; }
  const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS); if (!v || !f) return;
  const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['R','T','M','C','F','RY','OY','FOC','CP','CT','CK'].forEach(k => U[k] = gl.getUniformLocation(pr, k));

  let scale = .7, W = 0, H = 0, mob = false;
  function size(){
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    mob = r.width < 760;
    const cap = 1000000, px = r.width * r.height * d * d * scale * scale, k = px > cap ? Math.sqrt(cap / px) : 1;
    W = Math.max(1, Math.round(r.width * d * scale * k)); H = Math.max(1, Math.round(r.height * d * scale * k));
    if (cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
  }
  size(); addEventListener('resize', size);

  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const back = x => { x = Math.min(1, Math.max(0, x)); const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const lerp = (a, b, k) => a + (b - a) * k;
  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive:true });

  let start = null, vis = true, last = 0, slow = 0;
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) requestAnimationFrame(loop); }, { threshold:0 }).observe(cv);

  function draw(t){
    const s = reduce ? 9 : t;
    const F = lerp(0, .95, ease((s - 1.0) / .9));
    const C = ease((s - 1.7) / 1.0);
    const M = Math.min(1, back((s - 2.6) / 1.1));
    const RY = -.55 + Math.sin(Math.max(0, s - 3.7) * .35) * .18 * ease((s - 3.7) / 1.5);
    mx += (tx - mx) * .05; my += (ty - my) * .05;
    const dolly = ease(s / 4.5);
    let cp, ct, oy, foc;
    if (mob){ cp = [lerp(-4.6, -4.0, dolly) + mx * .4, 2.1 - my * .2, lerp(8.4, 7.6, dolly)]; ct = [2.8, 1.05, -0.4]; oy = -.02; foc = 1.75; }
    else { cp = [lerp(-6.6, -6.0, dolly) + mx * .6, lerp(1.9, 1.75, dolly) - my * .25, lerp(6.4, 5.8, dolly)]; ct = [0.2, 1.0, -0.4]; oy = .1; foc = 2.0; }
    gl.uniform2f(U.R, W, H); gl.uniform1f(U.T, s); gl.uniform1f(U.M, M); gl.uniform1f(U.C, C); gl.uniform1f(U.F, F); gl.uniform1f(U.RY, RY);
    gl.uniform1f(U.CK, Math.max(.001, back((s - 3.2) / .9)));
    gl.uniform1f(U.OY, oy); gl.uniform1f(U.FOC, foc); gl.uniform3fv(U.CP, cp); gl.uniform3fv(U.CT, ct);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(ms){
    if (!vis || document.hidden || window.__chessHold) return;
    if (start === null) start = ms;
    const t = (ms - start) / 1000, dt = ms - last;
    // after the intro, 30 fps is plenty
    if (t > 5 && dt < 30){ requestAnimationFrame(loop); return; }
    // too slow for this device: draw fewer pixels (the scene is dark and soft, so it barely shows).
    // During the intro aim for about 25 fps; after it, frames are spaced at 30 fps, so allow a little more.
    if (last && dt < 500){ slow = slow * .9 + (dt > (t < 5 ? 40 : 55) ? 1 : 0) * .1; if (slow > .5 && scale > .45){ scale -= .1; size(); slow = 0; } }
    last = ms;
    draw(t);
    if (!cv.classList.contains('on')) cv.classList.add('on');
    if (reduce) return;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.__chessDraw = draw;
})();
