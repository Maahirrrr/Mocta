export interface SkyTearConfig {
  mode: 'hero' | 'night';
  skyUrl: string;
  underUrl: string;
  handUrl?: string;
  onFirstMove?: () => void;
  onReady?: () => void;
  onUnsupported?: () => void;
}

interface TearPoint {
  x: number;
  y: number;
  maxR: number;
  bornAt: number;
  life: number;
}

const VERT_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;

  varying vec2 v_uv;

  uniform vec2 u_res;
  uniform float u_time;
  uniform int u_mode;
  uniform float u_open;
  uniform float u_handDrop;
  uniform float u_splitSweep;
  uniform vec2 u_ptr;
  uniform float u_ptrActive;
  uniform vec2 u_ptrNorm;
  uniform vec4 u_tears[18];

  uniform sampler2D u_sky;
  uniform sampler2D u_under;
  uniform sampler2D u_hand;
  uniform vec2 u_skySize;
  uniform vec2 u_underSize;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float snoise(vec2 p) {
    return vnoise(p) * 2.0 - 1.0;
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += amp * snoise(p);
      p = rot * p * 2.04 + 17.1;
      amp *= 0.5;
    }
    return v;
  }

  float smax(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(a, b, h) + k * h * (1.0 - h);
  }

  vec2 coverUv(vec2 uv, vec2 screenSize, vec2 texSize, float zoom, vec2 offset) {
    float screenAsp = screenSize.x / max(screenSize.y, 1.0);
    float texAsp = texSize.x / max(texSize.y, 1.0);
    vec2 centered = uv - 0.5;
    if (screenAsp > texAsp) {
      centered.y *= texAsp / screenAsp;
    } else {
      centered.x *= screenAsp / texAsp;
    }
    centered = centered / zoom + 0.5 + offset;
    return clamp(centered, 0.001, 0.999);
  }

  void main() {
    float aspect = u_res.x / max(u_res.y, 1.0);
    vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0);

    // Base hole or night split field
    float field = -1.0;
    vec2 holeCenter = vec2(0.0, 0.01);

    if (u_mode == 0) {
      vec2 rel = p - holeCenter;
      vec2 squeezed = vec2(rel.x / 1.16, rel.y / 0.88);
      float baseRadius = 0.245 * max(u_open, 0.0);
      float irreg = 0.048 * fbm(p * 3.4 + vec2(3.7, 1.9));
      if (u_open > 0.001) {
        field = (baseRadius + irreg) - length(squeezed);
      } else {
        field = -1.0;
      }
    } else {
      // Night band vertical slanted tear around 60% across
      float targetX = (0.60 - 0.5) * aspect - 0.08 * (v_uv.y - 0.5);
      float splitX = mix(aspect * 0.65, targetX, u_splitSweep);
      float macroNoise = 0.17 * fbm(vec2(p.y * 2.4 + 2.1, p.x * 1.4));
      field = (p.x - splitX) + macroNoise;
    }

    // Up to 18 cursor/click tears
    for (int i = 0; i < 18; i++) {
      vec4 t = u_tears[i];
      if (t.z > 0.001) {
        float age = clamp(t.w, 0.0, 1.0);
        float grow = smoothstep(0.0, 0.07, age);
        float heal = 1.0 - smoothstep(0.07, 1.0, age);
        float r = t.z * grow * heal;
        if (r > 0.001) {
          float cf = r - length(p - t.xy);
          field = smax(field, cf, 0.045);
        }
      }
    }

    // Live active cursor tear circle
    if (u_ptrActive > 0.01) {
      float lf = (0.075 * u_ptrActive) - length(p - u_ptr);
      field = smax(field, lf, 0.045);
    }

    // Three octaves of ragged ripped-paper noise
    float edgeNoise = (u_mode == 0)
      ? (0.034 * snoise(p * 12.0) + 0.016 * snoise(p * 36.0 + vec2(5.2, 8.3)) + 0.005 * snoise(p * 110.0 + vec2(11.4, 2.7)))
      : (0.050 * snoise(p * 13.0) + 0.022 * snoise(p * 42.0 + vec2(5.2, 8.3)) + 0.006 * snoise(p * 120.0 + vec2(11.4, 2.7)));
    field += edgeNoise;

    // Sky paper texture UVs
    float drift = 0.012 * sin(u_time * 0.052359877);
    vec2 flow = vec2(
      snoise(v_uv * 2.2 + vec2(u_time * 0.03, 0.0)),
      snoise(v_uv * 2.2 + vec2(4.1, u_time * 0.025))
    ) * 0.006;
    vec2 skyOffset = vec2(drift, 0.0) + flow + u_ptrNorm * 0.006;
    vec2 skyUv = coverUv(v_uv, u_res, u_skySize, 1.06, skyOffset);
    vec3 skyCol = texture2D(u_sky, skyUv).rgb;

    // Under layer (Baroque painting or Starry night sky)
    vec2 underOffset = (u_mode == 0) ? (vec2(0.0, -0.015) - u_ptrNorm * 0.016) : (-u_ptrNorm * 0.010);
    float underZoom = (u_mode == 0) ? 1.14 : 1.06;
    vec2 underUv = coverUv(v_uv, u_res, u_underSize, underZoom, underOffset);
    vec3 underCol = texture2D(u_under, underUv).rgb;

    // Darken underneath at the rim to cast depth shadow into the hole
    float holeShade = mix(0.38, 1.0, smoothstep(0.0, 0.085, max(field, 0.0)));
    underCol *= holeShade;

    // Torn paper curl & shaded ivory backing around the hole
    float dist = max(-field, 0.0);
    float rimBias = (u_mode == 0) ? (1.0 + 0.75 * smoothstep(-0.18, 0.24, -p.x * 0.7 + p.y * 0.6)) : 1.0;
    float coreW = mix(0.008, 0.026, vnoise(p * 24.0 + vec2(9.1, 3.4))) * rimBias;
    float fibre = vnoise(p * 185.0) * 0.05 + vnoise(p * 420.0) * 0.03;
    float paperCrease = (u_mode == 0) ? (snoise(p * 28.0 + vec2(p.y * 4.5, 2.1)) * 0.14 + vnoise(p * 9.0) * 0.08) : 0.0;
    vec3 paperCore = vec3(0.915, 0.905, 0.885) - vec3(fibre * 0.75) + vec3(paperCrease);
    // Subtle dark edge right at the torn mouth
    float mouthRim = smoothstep(0.0045, 0.0, dist);
    paperCore *= mix(1.0, 0.76, mouthRim);

    // Printed sky lifted lip shadow & crisp rim highlight just before the curl
    float lipShadow = 1.0 - ((u_mode == 0) ? 0.22 : 0.13) * (1.0 - smoothstep(coreW, coreW + 0.055, dist));
    float lipHighlight = smoothstep(coreW + 0.011, coreW, dist) * 0.045;
    vec3 skyWithLip = clamp(skyCol * lipShadow + lipHighlight, 0.0, 1.0);

    float coreMask = 1.0 - smoothstep(coreW - 0.0018, coreW + 0.0018, dist);
    vec3 paperLayer = mix(skyWithLip, paperCore, coreMask);

    // Anti-aliased tear boundary
    float aa = max(0.0015, 1.5 / max(u_res.y, 1.0));
    float holeAlpha = smoothstep(-aa, aa, field);
    vec3 col = mix(paperLayer, underCol, holeAlpha);

    // Hand cut-out overlay in hero mode
    if (u_mode == 0 && u_open > 0.45) {
      float handAppear = smoothstep(0.45, 0.88, u_open);
      vec2 handCenter = holeCenter + vec2(0.018, -0.118 + 0.05 * (1.0 - u_handDrop));
      float handScale = 0.54;
      vec2 handUv = (p - handCenter) / handScale + 0.5;

      // Soft cast shadow onto torn paper lip (offset slightly down-left)
      vec2 shUv = (p - (handCenter + vec2(0.014, -0.016))) / handScale + 0.5;
      if (shUv.x >= 0.0 && shUv.x <= 1.0 && shUv.y >= 0.0 && shUv.y <= 1.0) {
        vec4 shSample = texture2D(u_hand, shUv);
        float shWristFade = 1.0 - smoothstep(1.05, 1.62, shUv.x + shUv.y);
        float shAlpha = shSample.a * shWristFade * handAppear * (1.0 - holeAlpha);
        col *= 1.0 - 0.48 * shAlpha;
      }

      if (handUv.x >= 0.0 && handUv.x <= 1.0 && handUv.y >= 0.0 && handUv.y <= 1.0) {
        vec4 handSample = texture2D(u_hand, handUv);
        // Wrist enters top-right (handUv.x -> 1, handUv.y -> 1): melt smoothly into painting
        float wristFade = 1.0 - smoothstep(1.05, 1.62, handUv.x + handUv.y);
        float hAlpha = handSample.a * wristFade * handAppear;
        // Knuckles stay warmly lit across the torn paper lip
        float handLight = mix(1.0, 0.84, holeAlpha);
        col = mix(col, handSample.rgb * handLight, hAlpha);
      }
    }

    // Subtle animated film grain +-0.9%
    float grain = (hash21(v_uv * u_res + vec2(u_time * 31.7, u_time * 19.3)) - 0.5) * 0.018;
    col = clamp(col + grain, 0.0, 1.0);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function loadTexture(
  gl: WebGLRenderingContext,
  url: string,
  unit: number
): Promise<{ tex: WebGLTexture; w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tex = gl.createTexture();
      if (!tex) {
        reject(new Error('Failed to create WebGL texture'));
        return;
      }
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      resolve({ tex, w: img.naturalWidth || 1600, h: img.naturalHeight || 900 });
    };
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = url;
  });
}

function createEmptyTexture(gl: WebGLRenderingContext, unit: number): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([0, 0, 0, 0])
  );
  return tex;
}

/** Smooth quartic ease-out with slight overshoot for the torn sky opening */
function easeOutOvershoot(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  if (x < 0.78) {
    const k = x / 0.78;
    return (1 - Math.pow(1 - k, 4)) * 1.06;
  }
  const s = (x - 0.78) / 0.22;
  return 1.06 - 0.06 * (s * s * (3 - 2 * s));
}

export function mountSkyTearCanvas(canvas: HTMLCanvasElement, config: SkyTearConfig): () => void {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  });

  if (!gl) {
    config.onUnsupported?.();
    return () => {};
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) {
    config.onUnsupported?.();
    return () => {};
  }

  const program = gl.createProgram();
  if (!program) {
    config.onUnsupported?.();
    return () => {};
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    config.onUnsupported?.();
    return () => {};
  }
  gl.useProgram(program);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, 'u_res');
  const uTime = gl.getUniformLocation(program, 'u_time');
  const uMode = gl.getUniformLocation(program, 'u_mode');
  const uOpen = gl.getUniformLocation(program, 'u_open');
  const uHandDrop = gl.getUniformLocation(program, 'u_handDrop');
  const uSplitSweep = gl.getUniformLocation(program, 'u_splitSweep');
  const uPtr = gl.getUniformLocation(program, 'u_ptr');
  const uPtrActive = gl.getUniformLocation(program, 'u_ptrActive');
  const uPtrNorm = gl.getUniformLocation(program, 'u_ptrNorm');
  const uTears = gl.getUniformLocation(program, 'u_tears');
  const uSkyLoc = gl.getUniformLocation(program, 'u_sky');
  const uUnderLoc = gl.getUniformLocation(program, 'u_under');
  const uHandLoc = gl.getUniformLocation(program, 'u_hand');
  const uSkySize = gl.getUniformLocation(program, 'u_skySize');
  const uUnderSize = gl.getUniformLocation(program, 'u_underSize');

  const isHero = config.mode === 'hero';
  gl.uniform1i(uMode, isHero ? 0 : 1);
  gl.uniform1i(uSkyLoc, 0);
  gl.uniform1i(uUnderLoc, 1);
  gl.uniform1i(uHandLoc, 2);

  let destroyed = false;
  let ready = false;
  let visible = true;
  let rafId = 0;
  let openStartPerf = 0;
  let firstMoved = false;

  const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = calmQuery.matches;

  const tears: TearPoint[] = [];
  let tearWriteIdx = 0;
  const tearBuffer = new Float32Array(18 * 4);

  let ptrX = 0;
  let ptrY = 0;
  let ptrNormX = 0;
  let ptrNormY = 0;
  let smoothNormX = 0;
  let smoothNormY = 0;
  let ptrActive = 0;
  let ptrTargetActive = 0;
  let lastSpawnX = 999;
  let lastSpawnY = 999;

  let skyInfo = { w: 2400, h: 1350 };
  let underInfo = { w: 2400, h: 1350 };
  const ownedTextures: WebGLTexture[] = [];

  const MAX_DPR = (() => {
    const isMobileOrTouch = window.matchMedia('(max-width: 859px), (pointer: coarse)').matches;
    const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 8;
    if (cores <= 4 && (isMobileOrTouch || cores <= 2)) return 1.0;
    return isMobileOrTouch ? 1.25 : 1.5;
  })();

  const syncSize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };

  const toAspectCoords = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = 1 - ((clientY - rect.top) / Math.max(rect.height, 1)) * 2;
    const aspect = rect.width / Math.max(rect.height, 1);
    return {
      x: (nx * 0.5) * aspect,
      y: ny * 0.5,
      normX: nx,
      normY: ny,
    };
  };

  const pushTear = (x: number, y: number, maxR: number, life: number) => {
    const item: TearPoint = {
      x,
      y,
      maxR,
      bornAt: performance.now(),
      life,
    };
    if (tears.length < 18) {
      tears.push(item);
    } else {
      tears[tearWriteIdx % 18] = item;
      tearWriteIdx++;
    }
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (!firstMoved) {
      firstMoved = true;
      config.onFirstMove?.();
    }
    const coords = toAspectCoords(clientX, clientY);
    ptrX = coords.x;
    ptrY = coords.y;
    ptrNormX = coords.normX;
    ptrNormY = coords.normY;
    ptrTargetActive = 1;

    if (reducedMotion) return;

    const dx = coords.x - lastSpawnX;
    const dy = coords.y - lastSpawnY;
    if (Math.hypot(dx, dy) >= 0.055) {
      lastSpawnX = coords.x;
      lastSpawnY = coords.y;
      const radius = 0.085 + Math.random() * 0.03;
      pushTear(coords.x, coords.y, radius, isHero ? 2800 : 3600);
    }
  };

  const onMouseMove = (e: MouseEvent) => handlePointerMove(e.clientX, e.clientY);
  const onMouseLeave = () => {
    ptrTargetActive = 0;
  };
  const onClick = (e: MouseEvent) => {
    if (!firstMoved) {
      firstMoved = true;
      config.onFirstMove?.();
    }
    if (reducedMotion) return;
    const coords = toAspectCoords(e.clientX, e.clientY);
    pushTear(coords.x, coords.y, 0.17, 4200);
  };
  const onTouchMove = (e: TouchEvent) => {
    const touch = e.touches[0];
    if (touch) handlePointerMove(touch.clientX, touch.clientY);
  };
  const onTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    const coords = toAspectCoords(touch.clientX, touch.clientY);
    lastSpawnX = coords.x;
    lastSpawnY = coords.y;
    ptrX = coords.x;
    ptrY = coords.y;
    ptrTargetActive = 1;
    if (!firstMoved) {
      firstMoved = true;
      config.onFirstMove?.();
    }
  };
  const onTouchEnd = () => {
    ptrTargetActive = 0;
  };

  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mouseleave', onMouseLeave);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('touchstart', onTouchStart, { passive: true });
  canvas.addEventListener('touchmove', onTouchMove, { passive: true });
  canvas.addEventListener('touchend', onTouchEnd, { passive: true });

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        visible = entry.isIntersecting;
        if (visible && ready && !rafId) {
          rafId = requestAnimationFrame(render);
        }
      }
    },
    { threshold: 0.02 }
  );
  io.observe(canvas);

  const ro = new ResizeObserver(syncSize);
  ro.observe(canvas);

  const onMotionChange = () => {
    reducedMotion = calmQuery.matches;
    if (ready && !rafId && visible) rafId = requestAnimationFrame(render);
  };
  calmQuery.addEventListener('change', onMotionChange);

  const onVisibilityChange = () => {
    if (!document.hidden && visible && ready && !rafId) {
      rafId = requestAnimationFrame(render);
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  const render = (now: number) => {
    rafId = 0;
    if (destroyed || !visible || document.hidden || !ready) return;

    syncSize();
    gl.useProgram(program);

    ptrActive += (ptrTargetActive - ptrActive) * 0.14;
    smoothNormX += (ptrNormX - smoothNormX) * 0.08;
    smoothNormY += (ptrNormY - smoothNormY) * 0.08;

    let openFactor = 1.0;
    let handDrop = 1.0;
    let splitSweep = 1.0;

    if (!reducedMotion) {
      const sinceOpen = now - openStartPerf;
      if (isHero) {
        if (sinceOpen < 350) {
          openFactor = 0.0;
          handDrop = 0.0;
        } else {
          const progress = Math.min(1, (sinceOpen - 350) / 1500);
          openFactor = easeOutOvershoot(progress);
          const dropRaw = Math.max(0, Math.min(1, (progress - 0.45) / 0.5));
          handDrop = 1 - Math.pow(1 - dropRaw, 3);
        }
      } else {
        const splitP = Math.min(1, Math.max(0, sinceOpen / 1150));
        splitSweep = 1 - Math.pow(1 - splitP, 3);
      }
    }

    tearBuffer.fill(0);
    for (let i = 0; i < tears.length && i < 18; i++) {
      const item = tears[i];
      const ageRatio = (now - item.bornAt) / item.life;
      if (ageRatio <= 1.0) {
        tearBuffer[i * 4] = item.x;
        tearBuffer[i * 4 + 1] = item.y;
        tearBuffer[i * 4 + 2] = item.maxR;
        tearBuffer[i * 4 + 3] = ageRatio;
      }
    }

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, reducedMotion ? 0 : now * 0.001);
    gl.uniform1f(uOpen, openFactor);
    gl.uniform1f(uHandDrop, handDrop);
    gl.uniform1f(uSplitSweep, splitSweep);
    gl.uniform2f(uPtr, ptrX, ptrY);
    gl.uniform1f(uPtrActive, reducedMotion ? 0 : ptrActive);
    gl.uniform2f(uPtrNorm, smoothNormX, smoothNormY);
    gl.uniform4fv(uTears, tearBuffer);
    gl.uniform2f(uSkySize, skyInfo.w, skyInfo.h);
    gl.uniform2f(uUnderSize, underInfo.w, underInfo.h);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    if (!reducedMotion) {
      rafId = requestAnimationFrame(render);
    }
  };

  const loaders: Promise<void>[] = [
    loadTexture(gl, config.skyUrl, 0).then((res) => {
      skyInfo = { w: res.w, h: res.h };
      ownedTextures.push(res.tex);
    }),
    loadTexture(gl, config.underUrl, 1).then((res) => {
      underInfo = { w: res.w, h: res.h };
      ownedTextures.push(res.tex);
    }),
  ];

  if (config.handUrl) {
    loaders.push(
      loadTexture(gl, config.handUrl, 2).then((res) => {
        ownedTextures.push(res.tex);
      })
    );
  } else {
    const empty = createEmptyTexture(gl, 2);
    if (empty) ownedTextures.push(empty);
  }

  Promise.all(loaders)
    .then(() => {
      if (destroyed) return;
      ready = true;
      openStartPerf = performance.now();
      syncSize();
      config.onReady?.();
      if (visible) {
        rafId = requestAnimationFrame(render);
      }
    })
    .catch(() => {
      if (!destroyed) config.onUnsupported?.();
    });

  return () => {
    destroyed = true;
    cancelAnimationFrame(rafId);
    io.disconnect();
    ro.disconnect();
    calmQuery.removeEventListener('change', onMotionChange);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    canvas.removeEventListener('mousemove', onMouseMove);
    canvas.removeEventListener('mouseleave', onMouseLeave);
    canvas.removeEventListener('click', onClick);
    canvas.removeEventListener('touchstart', onTouchStart);
    canvas.removeEventListener('touchmove', onTouchMove);
    canvas.removeEventListener('touchend', onTouchEnd);
    ownedTextures.forEach((t) => gl.deleteTexture(t));
    gl.deleteBuffer(quad);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  };
}
