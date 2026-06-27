varying vec2 vQuadUV;

void main() {
    //this converts position into a 0->1 UV range
    //the quad's vertices ahve positions like (-1,-1),(1,-1),(1,1),(-1,1) - corners of a square centered at origin, going from -1 to 1
    //but you want UV in the standard 0->1 range, where (0,0) is bottom left and (1,1) is top right
    //vQuadUV gets passed to fragment shader, to gifure out where on the texture to sample
    vQuadUV = position.xy * .5 + .5;
    gl_Position = vec4(position.xy, 0., 1.);
}