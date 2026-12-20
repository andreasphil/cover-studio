float layer(float u,float v,float r,float th,float a,float off,float w,float fr,float ph,float amp){
 float d=u-off-v*off*.5*uFlow-amp*.3*sin(v*fr+ph);return band(d,w)*smoothstep(-.75,.3,v);}
vec3 post(vec3 col,vec2 uv,float u,float v,float r,float th){return col;}
