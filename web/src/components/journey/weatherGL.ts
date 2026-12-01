/**
 * WebGL2 frame renderer with physically-guided weather, driven by a per-frame distance pass.
 *
 * Depth texture (from 3d/scripts/encode_depth.py): R = sqrt(distance / FAR), sky = 1;
 * G = 1 where the view passes through glass. Combined with "is the camera indoors" this gives an
 * open-air mask, so mist and light rays only appear outside while rooms stay bright and true.
 */

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uImg, uD0, uD1;
uniform float uDMix, uHasDepth, uFar;
uniform vec2 uScale;          // cover-fit: screen uv -> image uv
uniform vec2 uRes;            // canvas pixels
uniform float uMist, uSun, uNight, uTime, uIndoor;
uniform vec2 uSunPos;         // screen uv of the sun (y up), may sit just off screen

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

vec2 toImg(vec2 suv) { return 0.5 + (vec2(suv.x, 1.0 - suv.y) - 0.5) * uScale; }
vec2 depthAt(vec2 iuv) { return mix(texture(uD0, iuv).rg, texture(uD1, iuv).rg, uDMix); }
// how much open sky a screen point shows: from the distance pass, or from brightness when there is none
float skyAt(vec2 suv) {
  vec2 iuv = toImg(suv);
  if (any(lessThan(iuv, vec2(0.0))) || any(greaterThan(iuv, vec2(1.0)))) return 1.0;
  if (uHasDepth > 0.5) return smoothstep(0.975, 0.995, depthAt(iuv).r);
  vec3 c = texture(uImg, iuv).rgb;
  return smoothstep(0.72, 0.92, dot(c, vec3(0.2126, 0.7152, 0.0722)));
}

void main() {
  vec2 suv = vUv;
  vec2 iuv = toImg(suv);
  float aspect = uRes.x / uRes.y;
  vec3 c = texture(uImg, iuv).rgb;
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));

  // ---- where is this pixel: open air outside, or the room around the walker ----
  vec2 d = uHasDepth > 0.5 ? depthAt(iuv) : vec2(0.6, 0.0);
  float dist = uFar * d.r * d.r;
  float sky = uHasDepth > 0.5 ? smoothstep(0.975, 0.995, d.r) : 0.0;
  float glass = step(0.5, d.g);
  float open, inside;
  if (uHasDepth > 0.5) { open = uIndoor > 0.5 ? glass : 1.0 - glass; inside = uIndoor > 0.5 ? 1.0 - glass : 0.0; }
  else { open = 0.0; inside = uIndoor; }

  if (uNight < 0.5) {
    // ---- rooms stay bright and true: a gentle exposure lift, shadows opened a little ----
    vec3 lifted = pow(c * 1.08, vec3(0.9));
    c = mix(c, lifted, inside * 0.85);

    // ---- morning mist outside: distance fog that drifts, clear up close ----
    if (uMist > 0.001) {
      float drift = 0.75 + 0.5 * fbm(vec2(suv.x * aspect * 1.2 + uTime * 0.015, suv.y * 2.5 - uTime * 0.004));
      vec3 mistCol = mix(vec3(0.84, 0.87, 0.87), vec3(0.95, 0.95, 0.93), suv.y);
      float fog;
      if (uHasDepth > 0.5) fog = max((1.0 - exp(-dist * 0.085 * drift)) * open, sky * open * 0.85);
      else fog = (1.0 - inside) * smoothstep(0.35, 1.0, suv.y) * 0.35 * drift;   // no distance pass: a high, soft veil
      c = mix(c, mistCol, fog * uMist);
    }

    // ---- sunshine: warm highlights outside, and shafts of light from the sun through gaps in the trees ----
    if (uSun > 0.001) {
      vec3 warm = c * vec3(1.06, 1.02, 0.93) + vec3(0.02, 0.012, 0.0);
      c = mix(c, warm, uSun * (1.0 - inside * 0.6));
      vec2 toSun = uSunPos - suv;
      float rays = 0.0, w = 1.0;
      for (int i = 0; i < 28; i++) {
        vec2 p = suv + toSun * (float(i) / 28.0);
        rays += skyAt(p) * w;
        w *= 0.955;
      }
      rays /= 14.0;
      float fall = exp(-length(toSun * vec2(aspect, 1.0)) * 1.6);
      float shimmer = 0.92 + 0.08 * sin(uTime * 0.6 + suv.x * 3.0);
      c += uSun * rays * fall * shimmer * vec3(1.0, 0.86, 0.58) * 0.42 * (1.0 - inside * 0.5);
    }
  } else {
    // ---- night: the render carries the lights and the moon; the stars twinkle ----
    float star = sky * step(0.55, lum);
    float tw = 0.75 + 0.25 * sin(uTime * (2.0 + 3.0 * hash(floor(iuv * 900.0))) + hash(floor(iuv * 900.0)) * 6.283);
    c *= mix(1.0, tw, star);
  }

  // gentle vignette
  vec2 v = suv - 0.5;
  c *= 1.0 - dot(v, v) * (uNight > 0.5 ? 0.3 : 0.16);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

export type Weather = { mist: number; sun: number; night: boolean };

export class WeatherGL {
  private gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private tex: WebGLTexture[];
  private u: Record<string, WebGLUniformLocation | null> = {};
  private imgW = 16;
  private imgH = 9;
  private lastImg: ImageBitmap | null = null;
  private lastD: [ImageBitmap | null, ImageBitmap | null] = [null, null];
  hasDepth = false;
  dMix = 0;
  far = 80;

  static create(canvas: HTMLCanvasElement): WeatherGL | null {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, premultipliedAlpha: false });
    if (!gl) return null;
    try {
      return new WeatherGL(gl);
    } catch {
      return null;
    }
  }

  private constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
    this.prog = p;
    gl.useProgram(p);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["uImg", "uD0", "uD1", "uDMix", "uHasDepth", "uFar", "uScale", "uRes", "uMist", "uSun", "uNight", "uTime", "uIndoor", "uSunPos"])
      this.u[n] = gl.getUniformLocation(p, n);
    this.tex = [0, 1, 2].map((unit) => {
      const t = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      return t;
    });
    gl.uniform1i(this.u.uImg, 0);
    gl.uniform1i(this.u.uD0, 1);
    gl.uniform1i(this.u.uD1, 2);
  }

  private upload(unit: number, bmp: ImageBitmap) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, this.tex[unit]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
  }

  /** returns true when the image actually changed */
  setImage(bmp: ImageBitmap) {
    if (bmp === this.lastImg) return false;
    this.upload(0, bmp);
    this.lastImg = bmp;
    this.imgW = bmp.width;
    this.imgH = bmp.height;
    return true;
  }

  setDepth(a: ImageBitmap | null, b: ImageBitmap | null, mix: number) {
    if (!a) {
      this.hasDepth = false;
      return;
    }
    if (a !== this.lastD[0]) this.upload(1, a);
    const bb = b ?? a;
    if (bb !== this.lastD[1]) this.upload(2, bb);
    this.lastD = [a, bb];
    this.hasDepth = true;
    this.dMix = b ? mix : 0;
  }

  render(w: Weather, time: number, indoor: boolean) {
    const gl = this.gl;
    const cw = gl.canvas.width, ch = gl.canvas.height;
    gl.viewport(0, 0, cw, ch);
    const s = Math.max(cw / this.imgW, ch / this.imgH);
    gl.uniform2f(this.u.uScale, cw / (this.imgW * s), ch / (this.imgH * s));
    gl.uniform2f(this.u.uRes, cw, ch);
    gl.uniform1f(this.u.uDMix, this.dMix);
    gl.uniform1f(this.u.uHasDepth, this.hasDepth ? 1 : 0);
    gl.uniform1f(this.u.uFar, this.far);
    gl.uniform1f(this.u.uMist, w.mist);
    gl.uniform1f(this.u.uSun, w.sun);
    gl.uniform1f(this.u.uNight, w.night ? 1 : 0);
    gl.uniform2f(this.u.uSunPos, 0.82, 1.05);
    gl.uniform1f(this.u.uTime, time);
    gl.uniform1f(this.u.uIndoor, indoor ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy() {
    const gl = this.gl;
    this.tex.forEach((t) => gl.deleteTexture(t));
    gl.deleteProgram(this.prog);
  }
}

/** Day mode: morning mist on arrival that burns off into sunshine and light rays. p = journey progress 0..1 */
export function dayWeather(p: number): Weather {
  const t = Math.min(1, Math.max(0, (p - 0.22) / 0.22));
  const sun = t * t * (3 - 2 * t);
  return { mist: 1 - sun * 0.85, sun, night: false };
}

export const NIGHT: Weather = { mist: 0, sun: 0, night: true };
