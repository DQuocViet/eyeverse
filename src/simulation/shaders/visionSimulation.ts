export const visionVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export const visionFragmentShader = /* glsl */ `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform int uCondition;
uniform float uSeverity;
uniform int uScene;
uniform float uCompare;
uniform float uBypassEffect;
/** 0–1 split in vUv.x across the content quad (set from canvas split + contain fit); ignored when compare off */
uniform float uCompareSplit;

varying vec2 vUv;

vec3 sampleRgb(vec2 uv) {
  return texture2D(uTexture, uv).rgb;
}

float myopiaFarWeight(int scene) {
  if (scene == 0) return 0.45;
  if (scene == 1) return 1.0;
  if (scene == 2) return 0.92;
  return 0.72;
}

float hyperopiaNearWeight(int scene) {
  if (scene == 0) return 1.0;
  if (scene == 1) return 0.32;
  if (scene == 2) return 0.52;
  return 0.58;
}

vec3 gaussianBlur(vec2 uv, vec2 direction, float sigmaPx) {
  vec2 off = direction / uResolution;
  vec3 acc = sampleRgb(uv) * 0.227027027;
  acc += sampleRgb(uv + off * 1.3846153846 * sigmaPx) * 0.3162162162;
  acc += sampleRgb(uv - off * 1.3846153846 * sigmaPx) * 0.3162162162;
  acc += sampleRgb(uv + off * 3.2307692308 * sigmaPx) * 0.0702702703;
  acc += sampleRgb(uv - off * 3.2307692308 * sigmaPx) * 0.0702702703;
  return acc;
}

vec3 blurIsotropic(vec2 uv, float radiusPx) {
  vec3 c = vec3(0.0);
  vec2 px = vec2(1.0) / uResolution;
  float wsum = 0.0;
  for (int y = -2; y <= 2; y++) {
    for (int x = -2; x <= 2; x++) {
      vec2 o = vec2(float(x), float(y));
      float w = exp(-dot(o, o) / 8.0);
      c += sampleRgb(uv + o * px * radiusPx) * w;
      wsum += w;
    }
  }
  return c / wsum;
}

/** Stronger astigmatism: directional smear, ortho blur, ghosts, edge emphasis */
vec3 astigmatism(vec2 uv, float strength) {
  float s = clamp(strength, 0.0, 1.0);
  if (s < 0.001) {
    return sampleRgb(uv);
  }
  vec2 dir1 = vec2(cos(1.12), sin(1.12));
  vec2 dir2 = vec2(-dir1.y, dir1.x);
  float sm = 2.2 + s * 11.0;
  float smOrtho = 1.1 + s * 5.8;
  vec3 smearMain = gaussianBlur(uv, dir1, sm);
  vec3 smearDiag = gaussianBlur(uv, normalize(dir1 * 0.72 + dir2 * 0.69), sm * 0.62);
  vec3 ortho = gaussianBlur(uv, dir2, smOrtho);
  vec3 base = sampleRgb(uv);
  vec3 hi = base - gaussianBlur(uv, dir1, 0.95 + s * 1.4);
  float edge = clamp(dot(abs(hi), vec3(0.34)), 0.0, 1.0);
  vec3 ghostA = sampleRgb(uv + dir1 * (0.002 + s * 0.0075));
  vec3 ghostB = sampleRgb(uv - dir1 * (0.0014 + s * 0.0055));
  vec3 ghostC = sampleRgb(uv + dir2 * (0.0011 + s * 0.0038));
  vec3 mixed = mix(base, smearMain, 0.48 + 0.44 * s);
  mixed = mix(mixed, ortho, 0.26 + 0.22 * s);
  mixed += smearDiag * (0.14 + 0.2 * s);
  mixed += ghostA * (0.11 + 0.26 * s);
  mixed += ghostB * (0.07 + 0.18 * s);
  mixed += ghostC * (0.05 + 0.12 * s);
  mixed += edge * vec3(0.055, 0.06, 0.065) * s * 2.2;
  return clamp(mixed, 0.0, 1.0);
}

/** Night scene: halos, streaks, bloom around bright sources */
vec3 nightBloom(vec2 uv, float s) {
  vec3 bloom = vec3(0.0);
  for (int i = 0; i < 8; i++) {
    float ang = float(i) * 0.78539816339;
    vec2 dir = vec2(cos(ang), sin(ang));
    vec2 o = dir * (0.005 + s * 0.022);
    vec3 c1 = sampleRgb(uv + o);
    bloom += max(c1 - vec3(0.07), 0.0) * (0.18 + s * 0.42);
  }
  bloom /= 8.0;
  vec3 streak = vec3(0.0);
  vec2 sd = normalize(vec2(0.68, 0.38));
  for (int j = 1; j <= 5; j++) {
    float fj = float(j);
    streak += sampleRgb(uv + sd * 0.0038 * fj * (1.15 + s * 2.2)) * exp(-fj * 0.48) * (0.11 + s * 0.28);
  }
  vec3 star = vec3(0.0);
  vec2 sd2 = normalize(vec2(-0.55, 0.72));
  for (int k = 1; k <= 4; k++) {
    float fk = float(k);
    star += sampleRgb(uv + sd2 * 0.0028 * fk * (1.0 + s * 1.8)) * exp(-fk * 0.55) * (0.08 + s * 0.22);
  }
  return (bloom + streak + star) * (0.55 + s * 0.45);
}

void main() {
  vec2 uv = vUv;
  float cmpOn = step(0.5, uCompare);
  float bypass = step(0.5, uBypassEffect);
  float sp = clamp(uCompareSplit, 0.02, 0.98);

  vec2 simUv = (cmpOn > 0.5 && uv.x >= sp)
    ? vec2((uv.x - sp) / (1.0 - sp), uv.y)
    : uv;

  vec3 color;

  if (bypass > 0.5) {
    if (cmpOn > 0.5 && uv.x < sp) {
      color = sampleRgb(vec2(uv.x / sp, uv.y));
    } else if (cmpOn > 0.5) {
      color = sampleRgb(vec2((uv.x - sp) / (1.0 - sp), uv.y));
    } else {
      color = sampleRgb(uv);
    }
  } else if (cmpOn > 0.5 && uv.x < sp) {
    color = texture2D(uTexture, vec2(uv.x / sp, uv.y)).rgb;
  } else {
    float s = clamp(uSeverity, 0.0, 1.0);

    if (uCondition == 0) {
      float w = myopiaFarWeight(uScene);
      float vertical = 1.0 - simUv.y;
      float readingMask = uScene == 0 ? mix(0.14, 1.0, pow(vertical, 1.85)) : 1.0;
      float radius = s * 10.5 * w * readingMask;
      color = blurIsotropic(simUv, radius);
    } else if (uCondition == 1) {
      float w = hyperopiaNearWeight(uScene);
      float vertical = simUv.y;
      float readingMask = uScene == 0 ? mix(0.12, 1.0, pow(vertical, 1.7)) : 1.0;
      float radius = s * 9.2 * w * readingMask;
      color = blurIsotropic(simUv, radius);
    } else {
      color = astigmatism(simUv, s);
    }

    if (uScene == 2) {
      color += nightBloom(simUv, s);
      color = clamp(color, 0.0, 1.0);
    }
  }

  if (cmpOn > 0.5 && abs(uv.x - sp) < 0.0028) {
    color = mix(color, vec3(0.25, 0.92, 0.99), 0.94);
  }

  gl_FragColor = vec4(color, 1.0);
}
`
