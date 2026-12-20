float layer(float u,float v,float r,float th,float a,float off,float w,float fr,float ph,float amp){
 float d=v-off-amp*sin(u*fr+ph)-amp*.5*sin(u*fr*2.4+ph*1.7);return band(d,w)*(.78+.22*sin(u*fr*2.+v*3.+ph));}
vec3 post(vec3 col,vec2 uv,float u,float v,float r,float th){return col;}
