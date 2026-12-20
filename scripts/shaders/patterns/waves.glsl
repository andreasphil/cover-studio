float layer(float u,float v,float r,float th,float a,float off,float w,float fr,float ph,float amp){
 float d=v-off-amp*sin(u*fr*3.14159+ph);return band(d,w)*smoothstep(-.8,.1,u);}
vec3 post(vec3 col,vec2 uv,float u,float v,float r,float th){return col;}
