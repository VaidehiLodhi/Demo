export const vertexShader=`
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
`;

export const fragmentShader=`       
   uniform vec3 colors[16];

   varying vec2 vUv;

   vec3 getColor(int x, int y) {
        x = clamp(x, 0, 3);
        y = clamp(y, 0, 3);
        return colors[y*4+x];
   }

   vec3 cubicInterp(vec3 p0, vec3 p1, vec3 p2, vec3 p3, float t) {
        vec3 a = p1;
        vec3 b = 0.5 * (p2 - p0);
        vec3 c = p0 - 2.5 * p1 + 2.0 * p2 - 0.5 * p3;
        vec3 d = 0.5 * (p3-p0) + 1.5 * (p1-p2);
        return a+b*t+c*t*t+d*t*t*t;
   }

   vec3 bicubicGridColor(vec2 gridPos) {
        vec2 cell=floor(gridPos);
        vec2 t = fract(gridPos);

        vec3 rowResults[4];
        for(int row=-1; row<=2; row++) {
            int gy=int(cell.y) + row;
            vec3 c0 = getColor(int(cell.x)-1, gy);
            vec3 c1 = getColor(int(cell.x), gy);
            vec3 c2 = getColor(int(cell.x)+1, gy);
            vec3 c3 = getColor(int(cell.x)+2, gy);
            rowResults[row+1] = cubicInterp(c0, c1, c2, c3, t.x);
        }
        return cubicInterp(rowResults[0], rowResults[1], rowResults[2], rowResults[3], t.y);
   }

    void main() {
        vec2 uv = vUv;
        uv.y = 1.-uv.y;
        vec2 gridPos = uv * 3.;
        vec3 color = bicubicGridColor(gridPos);
        gl_FragColor = vec4(color, 1.0);
    }
`;