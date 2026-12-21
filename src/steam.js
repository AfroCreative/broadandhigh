// Slow steam over the dish in the header. The page is complete without it.
const FRAGMENT = `
precision mediump float;
uniform vec2 size; uniform float time; uniform float strength;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){
  vec2 u=gl_FragCoord.xy/size;
  vec2 p=vec2(u.x*2.4,u.y*1.7-time*.11);
  p.x+=(fbm(p*1.1+time*.03)-.5)*1.5*u.y;
  float wisp=smoothstep(.44,.82,fbm(p*vec2(2.1,1.05)));
  float spread=mix(.13,.36,u.y);
  float mask=exp(-pow((u.x-.5)/spread,2.))*smoothstep(0.,.16,u.y)*(1.-smoothstep(.35,.97,u.y));
  float a=wisp*mask*strength;
  gl_FragColor=vec4(vec3(1.)*a,a);
}`;

export function startSteam() {
  const canvas = document.getElementById("steam");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return;
  const shader = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s; };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}"));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const at = (n) => gl.getUniformLocation(program, n);
  const size = at("size"), time = at("time"), strength = at("strength");

  // Steam is soft, so a small canvas is enough
  canvas.width = 260; canvas.height = 300;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(size, canvas.width, canvas.height);

  // Keep it over the lasagna, wherever the picture is cropped (picture is 1920 x 1200)
  const still = canvas.parentElement;
  new ResizeObserver(() => {
    const w = still.clientWidth, h = still.clientHeight, s = Math.max(w / 1920, h / 1200);
    canvas.style.width = `${720 * s}px`;
    canvas.style.height = `${640 * s}px`;
    canvas.style.left = `${w - (1920 - 1330 + 360) * s}px`;
    canvas.style.top = `${h - (1200 - 590 + 640) * s}px`;
  }).observe(still);

  let visible = false, raf = 0;
  const draw = (now) => {
    raf = visible ? requestAnimationFrame(draw) : 0;
    gl.uniform1f(time, now / 1000);
    gl.uniform1f(strength, document.documentElement.dataset.theme === "dark" ? 0.62 : 0.8);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(draw);
  }).observe(still);
}
