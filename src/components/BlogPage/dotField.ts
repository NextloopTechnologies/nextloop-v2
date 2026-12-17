/**
 * A plane of dots in perspective behind the blog hero. Plain WebGL, so the page
 * needs no 3D library. Returns null where WebGL is missing: the hero is
 * complete without it.
 */

export interface Pointer {
  x: number;
  y: number;
}

export interface DotField {
  resize(): void;
  ripple(): void;
  draw(seconds: number, pointer: Pointer): void;
  free(): void;
}

const VERTEX = `
  attribute vec2 p;
  uniform float t, age, aspect, dpr;
  uniform vec2 m;
  varying float heat;
  varying float fade;
  void main() {
    float x = p.x * 9.0 * min(1., aspect * .8);
    float z = 1.6 + p.y * 9.0;
    float y = sin(x * .8 + t * .55) * .17 + sin(z * .95 - t * .45 + x * .35) * .16;
    float dm = length(vec2(x - m.x * 4.5, (z - 4.2) * .9));
    float bump = exp(-dm * dm * .5);
    float dr = length(vec2(x - 2.2, z - 3.6)) - age * 7.0;
    float ring = exp(-dr * dr * 1.6) * exp(-age * 1.5);
    y += bump * .22 + ring * .75;
    vec2 c = vec2(x * 1.5 / aspect, (y - 1.25) * 1.9) / z + vec2(0., .1);
    gl_Position = vec4(c, 0., 1.);
    gl_PointSize = clamp(9.0 / z, 1.3, 4.2) * dpr;
    heat = clamp(bump * .55 + ring * 1.6 + max(y - .1, 0.) * 2.2, 0., 1.);
    fade = smoothstep(10.6, 4.0, z) * mix(.14, 1., smoothstep(-.3, .45, c.x));
  }`;

const FRAGMENT = `
  precision mediump float;
  varying float heat;
  varying float fade;
  void main() {
    float a = smoothstep(.5, .36, length(gl_PointCoord - .5));
    gl_FragColor = vec4(mix(vec3(.70, .69, .88), vec3(1., .5, .16), heat), 1.)
      * a * fade * mix(.72, 1., heat);
  }`;

const compile = (gl: WebGLRenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
};

/** Grid positions: x from -1 to 1, depth from 0 to 1, denser near the viewer. */
const gridPoints = (cols: number, rows: number) => {
  const points = new Float32Array(cols * rows * 2);
  let n = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      points[n] = (c / (cols - 1)) * 2 - 1;
      points[n + 1] = (r / (rows - 1)) ** 1.25;
      n += 2;
    }
  }
  return points;
};

export const createDotField = (canvas: HTMLCanvasElement): DotField | null => {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, 'p');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const small = window.innerWidth < 768;
  const cols = small ? 90 : 190;
  const rows = small ? 44 : 64;
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, gridPoints(cols, rows), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniform = {
    time: at('t'),
    age: at('age'),
    aspect: at('aspect'),
    dpr: at('dpr'),
    pointer: at('m'),
  };
  let rippledAt = -99;
  let now = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uniform.dpr, dpr);
    gl.uniform1f(uniform.aspect, canvas.width / canvas.height);
  };
  resize();

  return {
    resize,
    ripple() {
      rippledAt = now;
    },
    draw(seconds, pointer) {
      now = seconds;
      gl.uniform1f(uniform.time, seconds % 1000);
      gl.uniform1f(uniform.age, Math.min(Math.max(seconds - rippledAt, 0), 9));
      gl.uniform2f(uniform.pointer, pointer.x, pointer.y);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, cols * rows);
    },
    // Frees what was made here but keeps the context: a canvas hands back the
    // same context for life, so losing it would leave a remount with a dead one.
    free() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    },
  };
};
