import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  turbopack: {
    rules: {
       '*.{vert,frag,glsl}': {
        loaders: ['raw-loader'],
        as: '*.js',
      },
    }
  }
};

export default nextConfig;
