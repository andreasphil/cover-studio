float layer(float u,float v,float r,float th,float a,float off,float w,float fr,float ph,float amp){
 vec2 q=vec2(u,v*1.18);float rr=length(q),t=atan(q.y,q.x),s=.5+.5*sin(t);float R=.34+off+amp*sin(t*floor(fr+.5)+ph);
 return band(rr-R,w*(1.+uFlow*2.2*s*s))*(1.-.3*s)+.25*uFlow*s*s*(1.-smoothstep(R-.02,R+.02,rr))*smoothstep(R-.42,R,rr);}
vec3 post(vec3 col,vec2 uv,float u,float v,float r,float th){
 vec2 q=vec2(u,v*1.18);float rr=length(q),t=atan(q.y,q.x),s=.5+.5*sin(t);
 float R=.34+uL[0].x+uM[0].z*uFlow*sin(t*floor(uL[0].z+.5)+uL[0].w);
 return screen(col,uC3*band(rr-R,.006*uWidth*(1.+uFlow*2.*s))*(.95-.45*s)*uBright);}
