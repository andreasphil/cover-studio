float layer(float u,float v,float r,float th,float a,float off,float w,float fr,float ph,float amp){
 float d=v-off-amp*sin(u*fr+ph);return band(d,w)*smoothstep(-.9,.35,u);}
vec3 post(vec3 col,vec2 uv,float u,float v,float r,float th){return col;}
