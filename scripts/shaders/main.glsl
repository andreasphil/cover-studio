precision highp float;
uniform vec2 uRes,uTile;uniform float uAlign,uFull,uN,uAngle,uWidth,uFlow,uBright,uDark,uGrain,uSeed,uOut;
uniform vec2 uCenter;uniform vec3 uBase,uC0,uC1,uC2,uC3;uniform vec4 uL[6];uniform vec4 uM[6];
vec3 pick(float i){if(i<.5)return uC0;if(i<1.5)return uC1;if(i<2.5)return uC2;return uC3;}
float band(float d,float w){return exp(-(d*d)/(w*w));}
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
vec3 screen(vec3 a,vec3 b){return 1.-(1.-a)*(1.-clamp(b,0.,1.));}

/*PATTERN*/

void main(){
 vec2 uv=vec2(uTile.x+gl_FragCoord.x,uTile.y+uRes.y-gl_FragCoord.y)/uFull;
 vec2 p=uv-uCenter;float a=radians(uAngle);vec2 dir=vec2(cos(a),sin(a)),nrm=vec2(-dir.y,dir.x);
 float u=dot(p,dir),v=dot(p,nrm),r=length(p),th=atan(p.y,p.x);
 vec3 col=uBase;
 for(int i=0;i<6;i++){
  if(float(i)>=uN)break;
  vec4 L=uL[i];vec4 M=uM[i];
  float I=layer(u,v,r,th,a,L.x,L.y*uWidth,L.z,L.w,M.z*uFlow);
  col=screen(col,pick(M.x)*I*M.y*uBright);
#ifdef CORES
  col=screen(col,uC3*pow(clamp(I,0.,1.),7.)*M.y*.8*uBright);
#endif
 }
#ifdef CORES
 col=pow(col,vec3(1.35));
#endif
 col=post(col,uv,u,v,r,th);
 float vig=clamp(1.15-length(uv-uCenter)*.9,.25,1.);
 col*=mix(1.,vig,uDark);
 float g=uAlign<.5?uv.x+uv.y:(uAlign<1.5?.5+length(uv-.5)*1.4:2.-uv.x-uv.y);
 col*=mix(1.,.1+.9*clamp(g,0.,1.),uDark);
 vec2 px=uv*uOut;
 float n=(hash(px+vec2(uSeed,uSeed*.37))-.5)*.12+(vnoise(px/3.+vec2(517.3+uSeed*1.7,91.7))-.5)*.2;
 float lum=dot(col,vec3(.333));
 col+=n*(.45+.9*lum)*uGrain;
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
