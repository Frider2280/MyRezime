// Sweep individual optical fibres around a trefoil's moving orthonormal frame.
// Upload geometry once. All subsequent rotations and light pulses run on the GPU.
function geometry() {
  const tau = Math.PI * 2
  const {sin, cos} = Math
  const unit = a => a.map(x => x / Math.hypot(...a))
  const cross = ([x,y,z], [a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a]
  const steps = 400
  const frames = Array.from({length:steps+1}, (_,i) => {
    const t = tau*i/steps
    const center = [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.24*sin(3*t)]
    const T = unit([cos(t)+4*cos(2*t), -sin(t)+4*sin(2*t),-3.72*cos(3*t)])
    const A = unit(cross(T,[0,0,1]))
    return {t,center,A,B:cross(A,T)}
  })
  let seed = 43
  const rnd = () => (seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296
  const strands = 324
  const data = new Float32Array(strands*(steps+1)*6)
  let n = 0
  for (let j=0;j<strands;j++) {
    const b=rnd()*tau, phase=rnd()*tau
    const radius=j<300 ? .72*(.62+.38*rnd()**.34) : .76+.28*rnd()
    const intensity=(.11+.95*rnd()**3)*(j<300?1:.4)
    for (const {t,center,A,B} of frames) {
      const a=b+3*t+.57*sin(6*t)+.06*sin(9*t+phase)
      const r=radius*(1+.11*sin(5*t+b)+.08*cos(4*t+phase))
      const u=r*cos(a),v=r*sin(a)
      for (let k=0;k<3;k++) data[n++]=center[k]+A[k]*u+B[k]*v
      data[n++]=t
      data[n++]=phase
      // Invisible end points separate strands inside one LINE_STRIP.
      data[n++]=(t===0 || t===tau) ? 0 : intensity*(.17+.83*(.5+.5*cos(8*t+b))**2)
    }
  }
  return data
}

const vertex = `
attribute vec3 position;
attribute vec3 param;
uniform vec3 angle;
uniform float time;
uniform float exposure;
varying vec3 color;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main() {
  vec3 p=position;
  p.xy=rot(-.82+angle.z)*p.xy;
  float hue=clamp(.47+.185*p.x+.105*p.y+.16*sin(param.x*4.+.4),0.,1.);
  p.yz=rot(angle.x)*p.yz;
  p.xz=rot(angle.y)*p.xz;
  float depth=clamp(.55+p.z*.22,.08,1.1);
  float zoom=1./(4.58-.115*p.z);
  gl_Position=vec4((p.xy-vec2(.09,.06))*vec2(1.055,-1.)*zoom,p.z*.2,1.);
  vec3 tint=mix(vec3(.58,.14,1.),vec3(.11,.16,1.),smoothstep(0.,.56,hue));
  tint=mix(tint,vec3(.03,.85,1.),smoothstep(.46,1.,hue));
  float glint=pow(.5+.5*cos(param.x*6.-time*1.35+param.y*.28),12.);
  float light=(.48+.38*sin(param.x*12.+param.y)+.72*glint)*depth;
  color=(tint+vec3(.22,.19,.24)*glint)*param.z*light*exposure;
}`
const fragment = `precision mediump float;
varying vec3 color;
void main(){gl_FragColor=vec4(color,1.);}`

export function mountKnot(holder) {
  const canvas=holder.querySelector('canvas'), button=holder.querySelector('button')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let gl, program, count, angle, time, exposure
  let pitch=0, yaw=0, goalX=0, goalY=0, clock=0, last=0, raf=0
  let visible=true, paused=reduced.matches, drag=null
  function stop() {
    cancelAnimationFrame(raf)
    raf=0
    last=0
  }
  function fallback() {
    stop()
    holder.classList.remove('ready')
    button.hidden=true
    canvas.removeAttribute('tabindex')
    gl=null
  }
  function draw(now) {
    raf=0
    if (!gl || !visible || document.hidden) return
    const dt=last ? Math.min((now-last)/1000,.065) : .016
    last=now
    if (!paused && !drag) clock+=dt
    const ease=(reduced.matches || drag) ? 1 : 1-Math.exp(-dt*9)
    pitch+=(goalX-pitch)*ease
    yaw+=(goalY-yaw)*ease
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform3f(angle,pitch+.32*Math.sin(clock*.51),yaw+.52*Math.sin(clock*.38),.09*Math.sin(clock*.43))
    gl.uniform1f(time,clock)
    gl.drawArrays(gl.LINE_STRIP,0,count)
    holder.classList.add('ready')
    if (!paused || Math.abs(goalX-pitch)+Math.abs(goalY-yaw)>.001) schedule()
  }
  function schedule() {
    if (gl && visible && !document.hidden && !raf) raf=requestAnimationFrame(draw)
  }
  function resize() {
    if (!gl) return
    const size=Math.max(1,Math.min(1200,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))))
    if (canvas.width!==size) canvas.width=canvas.height=size
    gl.viewport(0,0,size,size)
    gl.uniform1f(exposure,size/480)
    schedule()
  }
  function control() {
    button.classList.toggle('paused',paused)
    const label=paused?'Запустить анимацию':'Приостановить анимацию'
    button.setAttribute('aria-label',label)
    button.title=label
    if (paused) stop()
    else schedule()
  }
  function init() {
    try {
      gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:false,powerPreference:'low-power'})
      if (!gl) return fallback()
      program=gl.createProgram()
      for (const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
        const shader=gl.createShader(type)
        gl.shaderSource(shader,src)
        gl.compileShader(shader)
        if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return fallback()
        gl.attachShader(program,shader)
        gl.deleteShader(shader)
      }
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return fallback()
      gl.useProgram(program)
      const data=geometry()
      count=data.length/6
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
      for (const [i,key] of ['position','param'].entries()) {
        const attr=gl.getAttribLocation(program,key)
        gl.enableVertexAttribArray(attr)
        gl.vertexAttribPointer(attr,3,gl.FLOAT,false,24,i*12)
      }
      angle=gl.getUniformLocation(program,'angle')
      time=gl.getUniformLocation(program,'time')
      exposure=gl.getUniformLocation(program,'exposure')
      gl.clearColor(0,0,0,1)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE,gl.ONE)
      canvas.tabIndex=0
      button.hidden=false
      control()
      resize()
    } catch { fallback() }
  }
  canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); fallback() })
  canvas.addEventListener('webglcontextrestored',init)
  button.addEventListener('click',()=>{paused=!paused;control()})
  reduced.addEventListener('change',()=>{paused=reduced.matches;control()})
  canvas.addEventListener('pointerdown',e=>{
    if (!gl || !e.isPrimary) return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,a:pitch,b:yaw}
  })
  canvas.addEventListener('pointermove',e=>{
    if (!drag || !e.isPrimary) return
    goalX=drag.a+(e.clientY-drag.y)*.009
    goalY=drag.b+(e.clientX-drag.x)*.009
    schedule()
  })
  canvas.addEventListener('lostpointercapture',()=>{drag=null;schedule()})
  canvas.addEventListener('keydown',e=>{
    const change={ArrowUp:[-.2,0],ArrowDown:[.2,0],ArrowLeft:[0,-.2],ArrowRight:[0,.2]}[e.key]
    if (!change) return
    e.preventDefault()
    goalX+=change[0]
    goalY+=change[1]
    schedule()
  })
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    if (visible) schedule()
    else stop()
  }).observe(canvas)
  document.addEventListener('visibilitychange',()=>document.hidden?stop():schedule())
  init()
}
