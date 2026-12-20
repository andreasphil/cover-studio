float layer(float u,float v,float r,float th,float a,float off,float w,float fr,float ph,float amp){
 float uu=max(u,0.);float d=v/(uu+.22)-off*.8;
 float I=band(d,w*2.2)*exp(-uu*fr*1.5)*smoothstep(-.08,.04,u)*clamp(w/.06,0.,1.);
 return 1.1*I*(1.-amp*.4+amp*.4*sin(v*30.*fr+ph));}
vec3 post(vec3 col,vec2 uv,float u,float v,float r,float th){
 float uu=max(u,0.);
 float cone=exp(-pow(v/(.11+uu*.45*uWidth),2.))*smoothstep(-.06,.04,u);
 col=screen(col,uC1*cone*exp(-uu*3.)*.75*uBright);
 col=screen(col,uC0*exp(-pow(v/(.18+uu*.35),2.))*exp(-uu*3.)*.16*uBright);
 float dens=pow(cone*exp(-uu*2.),1.3);
 vec3 sp=vec3(0.);
 for(int k=0;k<3;k++){
  float sc=k==0?60.:(k==1?140.:320.);
  vec2 g=uv*sc,id=floor(g),f=fract(g);
  float keep=step(hash(id+uSeed*.731+float(k)*17.3),dens*1.9*uFlow*(k==2?1.:.55));
  vec2 pos=.3+.4*vec2(hash(id+3.1+uSeed),hash(id+9.7+uSeed));
  float h2=hash(id+5.3+float(k));
  float rad=.1+.2*h2*h2;
  float pd=(1.-smoothstep(rad*.35,rad,length(f-pos)))*keep;
  vec3 pc=mix(uC1,uC3,step(.85,hash(id+11.1)));
  sp+=pc*pd*(.35+.9*hash(id+2.2))*(.4+.8*dens)*(k==2?.7:1.);
 }
 return screen(col,sp*uBright);}
