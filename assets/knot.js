// A closed tube with an integer number of moving ribs. The centreline
// stays fixed, so the surface flows continuously through each crossing.
function ribbedKnot(host, motion) {
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl) return
  const program=gl.createProgram()
  function shader(type,source){
    const s=gl.createShader(type)
    gl.shaderSource(s,source)
    gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(program,s)
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
    precision highp float;
    uniform float phase;
    uniform int form;
    out vec3 normal, tangent;
    out float rib,depth;
    vec3 curve(float t){
      if(form==1) return vec3(2.38*sin(t),1.52*sin(2.*t),1.31*cos(t));
      if(form==2){
        float radius=2.+.56*cos(7.*t);
        return vec3(radius*cos(t),radius*sin(t),1.15*sin(7.*t));
      }
      float r=2.+.91*cos(3.*t);
      return vec3(r*cos(2.*t+.32),r*sin(2.*t+.32),1.18*sin(3.*t));
    }
    void main(){
      float t=6.28318530718*float(gl_VertexID/49)/2088.;
      float u=6.28318530718*float(gl_VertexID%49)/48.;
      tangent=normalize(curve(t+.001)-curve(t-.001));
      vec3 side=normalize(cross(tangent,vec3(0,0,1)));
      normal=side*cos(u)+cross(tangent,side)*sin(u);
      float ribs=form==1?132.:(form==2?150.:174.);
      float thickness=form==1?.84:(form==2?.71:.76);
      rib=t*ribs-phase;
      vec3 p=curve(t)+normal*(thickness+.037*cos(rib));
      depth=p.z;
      gl_Position=vec4(p.xy*vec2(.264,-.264),-p.z*.35,1.);
    }`)
  shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec3 normal,tangent;
    in float rib,depth;
    out vec4 color;
    void main(){
      vec3 n=normalize(normal+tangent*.65*sin(rib));
      float l=max(0.,dot(n,vec3(-.36,-.68,.63)));
      float g=pow(max(0.,dot(n,vec3(-.31,-.43,.846))),17.)
             +.7*pow(max(0.,dot(n,vec3(.75,.24,.615))),24.);
      float v=(.55+.45*l)*(.85+.15*cos(rib))*(.87+.1*depth);
      vec3 c=min(vec3(255.),(vec3(7,19,166)+vec3(32,79,166)*l+vec3(162,138,60)*g)*v);
      float a=1.+dot(c,vec3(.25,.46,.33));
      color=vec4((a*vec3(.14,.45,2.72)+max(vec3(0),a-vec3(134,126,0))*vec3(1.37,.92,0))/255.,1.);
    }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const indices=new Uint32Array(2088*48*6)
  let k=0
  for(let row=0;row<2088;row++)for(let col=0;col<48;col++){
    const a=row*49+col
    indices.set([a,a+1,a+49,a+1,a+50,a+49],k)
    k+=6
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
  const phase=gl.getUniformLocation(program,'phase')
  const form=gl.getUniformLocation(program,'form')
  gl.enable(gl.DEPTH_TEST)
  let visible=false,frame=0
  function draw(now){
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform1f(phase,(now%7000)/7000*2*Math.PI*21)
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0)
    frame=requestAnimationFrame(draw)
  }
  function sync(){
    cancelAnimationFrame(frame)
    const image=host.querySelector('img')
    const selected=image?.src.match(/form([012])\.png$/)
    const active=visible&&!motion.matches&&!document.hidden&&selected&&!gl.isContextLost()
    if(active)gl.uniform1i(form,Number(selected[1]))
    host.classList.toggle('flowing',!!active)
    if(!active){canvas.remove();return}
    if(!canvas.isConnected)host.append(canvas)
    const size=Math.min(1200,Math.ceil(host.clientWidth*Math.min(2,devicePixelRatio)))
    if(canvas.width!==size){
      canvas.width=canvas.height=size
      gl.viewport(0,0,size,size)
    }
    frame=requestAnimationFrame(draw)
  }
  new IntersectionObserver(([item])=>{visible=item.isIntersecting;sync()}).observe(host)
  new ResizeObserver(sync).observe(host)
  new MutationObserver(sync).observe(host,{childList:true})
  motion.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  canvas.addEventListener('webglcontextlost',sync)
}
ribbedKnot(document.querySelector('#sculpture'),matchMedia('(prefers-reduced-motion: reduce)'))

