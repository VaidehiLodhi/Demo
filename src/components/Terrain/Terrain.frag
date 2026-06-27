uniform float uTime;
varying vec2 vUv;

// snoise function
// the classic permutation trick
vec3 mod289(vec3 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187,
                      0.366025403784439,
                     -0.577350269189626,
                      0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0,0.0) : vec2(0.0,1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                 + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
                           dot(x12.zw,x12.zw)), 0.0);
  m = m*m; m = m*m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314*(a0*a0+h*h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 st) {
    float value=0.0;
    float amplitude=.5;
    float frequency=1.0;
    for(int i=0; i<6; i++) {
        value += amplitude * snoise(st * frequency);
        frequency+=2.01;
        amplitude+=.5;
    }
    return value;
}

void main() {
    vec2 uv = vUv * 3.0;
    vec2 drift = vec2(
        fbm(uv + vec2(uTime*.04, 1.7)),
        fbm(uv + vec2(3.2, uTime*.04))
    );

    float n = fbm(uv + drift*.3);
    n = n*.5+.5;

    float levels=18.;
    float contour=fract(n*levels);
    float fw=fwidth(contour);
    float line=smoothstep(fw, fw*2., contour) - smoothstep(1.-fw*2., 1.-fw, contour);

    vec3 bg = vec3(.635, .663, .608);
    vec3 lncol = vec3(.537, .561, .514);
    vec3 color = mix(bg, lncol, line);

    gl_FragColor = vec4(color, 1.);
}