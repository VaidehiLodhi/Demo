export const particleVertexShader = `
  uniform sampler2D uPositions;
  varying vec3 vPos;
  void main() {
    vec3 pos = texture2D(uPositions, position.xy).rgb;
    vPos = pos; // pass position to fragment shader
    vec4 modelPosition = modelMatrix * vec4(pos, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = 2.0;
  }
`;

export const particleFragmentShader = `
    varying vec3 vPos;

    vec3 hsl2rgb(float h) {
    vec3 rgb = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
        return rgb;
    }

    void main() {
        //float dist = length(vPos); // distance from origin
        //float maxDist = 0.8;
        //float t = clamp(dist/maxDist, 0.0, 1.0);

        // hue: 0.0 = red, 0.66 = blue/violet
        //float hue = t * 0.66;

            // atan gives angle in xz plane, ranges -PI to PI
        float angle = atan(vPos.z, vPos.x);
        // normalize to 0->1
        float hue = (angle + 3.14159) / (2.0 * 3.14159);

        vec3 color = hsl2rgb(hue);

        //normalize position into 0-1 range for color
        // vec3 color = normalize(abs(vPos));
        gl_FragColor = vec4(color, 1.0);

        //gl_FragColor = vec4(step(0.5, dist), step(0.5, dist) * step(dist, 1.0), step(1.0, dist), 1.0);
    }
`;