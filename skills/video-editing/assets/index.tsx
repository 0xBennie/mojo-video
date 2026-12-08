import React from 'react';
import {AbsoluteFill, Audio, Composition, Freeze, Img, OffthreadVideo, Sequence, interpolate, registerRoot, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import plan from './render-plan.json';

const curve = (f: number, points: number[][] | undefined, fallback: number) => points?.length ? (points.length === 1 ? points[0][1] : interpolate(f, points.map(p=>p[0]), points.map(p=>p[1]), {extrapolateLeft:'clamp', extrapolateRight:'clamp'})) : fallback;
const Shot = ({c}: {c:any}) => {
  const f=useCurrentFrame();
  const scale=curve(f,c.zoomKeys,c.zoom??1);
  const style:React.CSSProperties={width:'100%',height:'100%',objectFit:c.fit??'cover',objectPosition:c.position??'50% 50%',transform:`scale(${scale})`,filter:c.grayscale?'grayscale(1)':undefined};
  const picture = c.kind==='image' ? <Img src={staticFile(c.src)} style={style}/> : <OffthreadVideo src={staticFile(c.src)} trimBefore={c.trim} playbackRate={c.speed??1} volume={c.volume??1} muted={c.freeze!==undefined || c.volume===0} style={style}/>;
  return <AbsoluteFill style={{overflow:'hidden'}}>{c.freeze!==undefined?<Freeze frame={c.freeze}>{picture}</Freeze>:picture}</AbsoluteFill>;
};
const Lettering=({t}:{t:any})=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();
  const pop=t.effect==='pop'?spring({frame:f,fps,config:{damping:13,stiffness:220}}):1;
  const shake=t.effect==='shake'?Math.sin(f*2.4)*Math.max(0,1-f/14)*8:0;
  return <AbsoluteFill style={{justifyContent:t.position==='top'?'flex-start':t.position==='center'?'center':'flex-end',alignItems:'center',padding:'7% 7%',pointerEvents:'none'}}>
    <div style={{fontFamily:'PingFang SC, Microsoft YaHei, sans-serif',fontSize:t.size??72,fontWeight:900,color:t.color??'white',textAlign:'center',lineHeight:1.18,whiteSpace:'pre-wrap',maxWidth:'100%',overflowWrap:'break-word',WebkitTextStroke:'1.5px #151515',textShadow:'0 4px 0 #151515, 0 6px 14px #000',transform:`translateX(${shake}px) scale(${pop})`,background:t.background??'transparent',padding:'10px 22px',borderRadius:16}}>{t.text}</div>
  </AbsoluteFill>;
};
const Timeline=()=> <AbsoluteFill style={{backgroundColor:'#101014'}}>
  {plan.clips.map((c:any,i:number)=><Sequence key={'c'+i} from={c.at} durationInFrames={c.frames}><Shot c={c}/></Sequence>)}
  {plan.audio.map((a:any,i:number)=><Sequence key={'a'+i} from={a.at} durationInFrames={a.frames}><Audio src={staticFile(a.src)} trimBefore={a.trim} volume={f=>curve(f,a.gainKeys,a.gain??1)}/></Sequence>)}
  {plan.text.map((t:any,i:number)=><Sequence key={'t'+i} from={t.at} durationInFrames={t.frames}><Lettering t={t}/></Sequence>)}
</AbsoluteFill>;
registerRoot(()=> <Composition id="Edit" component={Timeline} durationInFrames={plan.frames} fps={plan.fps} width={plan.width} height={plan.height}/>);
