float layer(float u,float v,float r,float th,float a,float off,float w,float fr,float ph,float amp){
 float arm=.5+.5*cos(th+fr*uFlow*r+ph+a);arm=pow(arm,.5/max(w,.02));return arm*exp(-pow(r/(.35+off),2.));}
vec3 post(vec3 col,vec2 uv,float u,float v,float r,float th){return screen(col,uC3*exp(-pow(r/.08,2.))*.55*uBright);}
