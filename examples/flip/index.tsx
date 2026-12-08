import React from 'react';
import {AbsoluteFill,Audio,Composition,Img,OffthreadVideo,Sequence,interpolate,registerRoot,staticFile,useCurrentFrame} from 'remotion';
import plan from './render-plan.json';
const F='-apple-system, "SF Pro Display", "Helvetica Neue", Arial, sans-serif';
const LIME='#CDF546';
const ip=(v:number,a:number[],b:number[])=>interpolate(v,a,b,{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
const ease=(x:number)=>1-Math.pow(1-x,3);

// Generated footage: full frame, slow push so every cut is still moving.
const Footage=({c}:{c:any})=>{
  const f=useCurrentFrame();
  const s=(c.push??1.03);
  return <AbsoluteFill style={{overflow:'hidden'}}>
    <OffthreadVideo src={staticFile(c.src)} trimBefore={c.trim} muted playbackRate={c.rate??1}
      style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${ip(f,[0,c.frames],[1,s])})`}}/>
  </AbsoluteFill>;
};

// Real Mojo UI shot like a camera: tilted slab, thin focal band, light pool on the plane.
const UiShot=({c}:{c:any})=>{
  const f=useCurrentFrame(),t=f/c.frames;
  const u=c.ui; // {w,h,x,y,rx,rz,ry,scale,focusY,focusTo,drift}
  const focus=ip(f,[u.rackAt??0,(u.rackAt??0)+16],[u.focusY,u.focusTo??u.focusY]);
  const band=`linear-gradient(180deg,transparent ${focus-11}%,#000 ${focus-4}%,#000 ${focus+4}%,transparent ${focus+11}%)`;
  const pool=`radial-gradient(ellipse 85% 38% at 42% ${focus}%,#000 30%,rgba(0,0,0,.35) 60%,transparent 85%)`;
  const slab:React.CSSProperties={position:'absolute',left:0,top:0,width:u.w,height:u.h,borderRadius:28,background:'#0b0b0b',boxShadow:'0 0 0 1px rgba(255,255,255,.07)'};
  const tx=u.x+u.drift[0]*t, ty=u.y+u.drift[1]*t;
  const lit=ip(f,[0,8],[0,1]);
  return <AbsoluteFill style={{background:'#000',perspective:1250,overflow:'hidden'}}>
    <div style={{position:'absolute',left:960,top:540,width:0,height:0,transformStyle:'preserve-3d',
      transform:`translate3d(${tx}px,${ty}px,0) rotateX(${u.rx}deg) rotateY(${u.ry}deg) rotateZ(${u.rz}deg) scale(${u.scale*(1+0.04*t)})`}}>
      <div style={{position:'absolute',left:-u.w/2,top:-u.h/2,width:u.w,height:u.h,maskImage:pool,WebkitMaskImage:pool,opacity:lit}}>
        <div style={{...slab,filter:'blur(7px) brightness(.7)'}}><Img src={staticFile(c.src)} style={{width:'100%',height:'100%',borderRadius:28}}/></div>
        <div style={{...slab,maskImage:band,WebkitMaskImage:band,background:'transparent',boxShadow:'none'}}><Img src={staticFile(c.src)} style={{width:'100%',height:'100%',borderRadius:28}}/></div>
        {u.tick&&<div style={{position:'absolute',left:u.tick.x,top:u.tick.y,width:u.tick.d,height:u.tick.d,borderRadius:'50%',
          border:`3px solid ${LIME}`,opacity:ip(f,[u.tick.at,u.tick.at+5],[0,1]),boxShadow:`0 0 18px ${LIME}66`}}/>}
      </div>
    </div>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 50%,transparent 45%,rgba(0,0,0,.45) 100%)'}}/>
  </AbsoluteFill>;
};

const Line=({text,frames}:{text:string,frames:number})=>{
  const f=useCurrentFrame(),a=ease(ip(f,[0,9],[0,1])),out=ip(f,[frames-5,frames],[1,0]);
  return <AbsoluteFill style={{justifyContent:'flex-end',alignItems:'flex-start',padding:'0 0 120px 140px'}}>
    <div style={{fontFamily:F,color:'#fff',fontSize:76,fontWeight:500,letterSpacing:'-0.02em',opacity:a*out,
      filter:`blur(${(1-a)*14}px)`,textShadow:'0 2px 30px rgba(0,0,0,.6)'}}>{text}</div>
  </AbsoluteFill>;
};

const Brand=({c}:{c:any})=>{
  const f=useCurrentFrame(),a=ease(ip(f,[0,18],[0,1])),b=ease(ip(f,[12,30],[0,1]));
  return <AbsoluteFill style={{background:'#000',justifyContent:'center',alignItems:'center',fontFamily:F}}>
    <Img src={staticFile(c.src)} style={{width:430,opacity:a,filter:`blur(${(1-a)*16}px)`}}/>
    <div style={{color:'#fff',fontSize:44,fontWeight:500,letterSpacing:'-0.01em',marginTop:44,opacity:b,filter:`blur(${(1-b)*12}px)`}}>Your personal autopilot</div>
  </AbsoluteFill>;
};

const Film=()=>{
  const clips=plan.clips as any[];
  return <AbsoluteFill style={{background:'#000'}}>
    {clips.map((c,i)=><Sequence key={i} from={c.at} durationInFrames={c.frames}>
      {c.phase==='brand'?<Brand c={c}/>:c.ui?<UiShot c={c}/>:<Footage c={c}/>}
    </Sequence>)}
    {(plan.text as any[]).filter(t=>t.display!==false).map((t,i)=><Sequence key={'t'+i} from={t.at} durationInFrames={t.frames}><Line text={t.text} frames={t.frames}/></Sequence>)}
    {(plan.audio as any[]).map((a,i)=><Sequence key={'a'+i} from={a.at} durationInFrames={a.frames}><Audio src={staticFile(a.src)} trimBefore={a.trim} volume={a.gain??1}/></Sequence>)}
  </AbsoluteFill>;
};
registerRoot(()=> <Composition id="Edit" component={Film} durationInFrames={plan.frames} fps={plan.fps} width={plan.width} height={plan.height}/>);
