import React from 'react';
import {AbsoluteFill,Audio,Composition,Img,Sequence,registerRoot,staticFile,useCurrentFrame} from 'remotion';
import human from './human-nature.json';
import useful from './useful-product.json';
import boss from './you-are-the-boss.json';
import {BRAND} from './brand';
const C='#f2efe6',M='#bcb8ae',S='"Helvetica Neue",Arial,sans-serif';
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>1-Math.pow(1-clamp(x),3);
type Clip=typeof human;
function measure(s:string){return Array.from(s).reduce((n,c)=>n+(/[\u2e80-\u9fff]/.test(c)?1:/\s/.test(c)?.28:/[ilI.,'!:;]/.test(c)?.28:/[MWmw]/.test(c)?.85:/[A-Z0-9×]/.test(c)?.64:.51),0);}
function lines(s:string,size:number,zh:boolean){const out:string[]=[];for(const p of s.split('\n')){let row='';for(const w of (zh?Array.from(p):p.split(' '))){const next=row?row+(zh?'':' ')+w:w;if(measure(next)*size>1010&&row){out.push(row);row=w;}else row=next;}if(row)out.push(row);}return out;}
function NumberQuote({text,u,zh}:{text:string;u:number;zh:boolean}){const parts=text.split(/(\d+(?:×|倍|%))/);const n=ease((u-.16)/.3);return <div style={{fontSize:66,lineHeight:1.13,letterSpacing:-1}}><div style={{opacity:ease(u/.22)}}>{lines(parts[0].trim(),66,zh).map((l,i)=><div key={i}>{l}</div>)}</div><div style={{fontSize:225,lineHeight:1.02,letterSpacing:-8,color:'#ffe69b',margin:'13px 0 20px',opacity:n,transform:`scale(${1+.1*(1-n)})`,transformOrigin:'left center'}}>{parts[1]}</div><div style={{opacity:ease((u-.25)/.22)}}>{lines(parts[2].trim().replace(/^[.,，。]+$/, ''),66,zh).map((l,i)=><div key={i}>{l}</div>)}</div></div>;}
function Film({d,lang}:{d:Clip;lang:string}){
 const f=useCurrentFrame(),t=f/30,zh=lang==='zh';
 const c=d.captions.find((c,i)=>t>=c.start&&t<Math.min(c.end+.45,d.captions[i+1]?.start??d.duration));
 const scene=d.edits.find(s=>t<s.end)||d.edits[d.edits.length-1];
 const host=scene.speaker==='host',src=host?'host.png':'guest.png',u=c?t-c.start:0,text=c?(zh?c.zh:c.en):'';
 const key=/\d+(?:×|倍|%)/.test(text);let font=zh?88:94;
 while(lines(text,font,zh).length>4&&font>66)font-=2;
 const rows=lines(text,font,zh),count=zh?Array.from(text).length:text.split(/\s+/).length,stagger=Math.min(.052,.42/Math.max(1,count-1));let ix=0;
 const intro=ease(t/.55),fade=clamp((d.duration-t)/.6),level=d.wave[f]||0,move=1+Math.min(Math.max(0,t-scene.start),14)*.0012;
 return <AbsoluteFill style={{background:'#191919',color:C,fontFamily:S,overflow:'hidden'}}><Audio src={staticFile(d.id+'.wav')}/>
 <svg width="1920" height="1080" style={{position:'absolute',inset:0,opacity:.045}}><filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="14" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#paper)" opacity=".8"/></svg>
 <div style={{position:'absolute',inset:0,opacity:intro*fade}}>
 <div style={{position:'absolute',left:56,top:49}}><svg width="133" height="53" viewBox={BRAND.logo.viewBox}>{BRAND.logo.paths.map((p,i)=><path key={i} d={p} fill={C}/>)}</svg></div>
 <div style={{position:'absolute',left:160,top:242,width:490,height:490,overflow:'hidden',transform:`translateY(${(1-intro)*14}px)`}}><Img key={src} src={staticFile(src)} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${move})`}}/></div>
 <div style={{position:'absolute',left:160,top:770,fontSize:44,letterSpacing:.5,fontWeight:500}}>{host?'Mr. Z':'Forest Bai'}</div>
 <div style={{position:'absolute',left:161,top:832,fontSize:29,letterSpacing:2,color:M}}>{host?'168X · Host':'MOJO · Founder'}</div>
 <div style={{position:'absolute',left:161,top:889,display:'flex',gap:4,height:13,alignItems:'center',opacity:.42}}>{Array.from({length:16},(_,i)=><span key={i} style={{background:M,width:2,height:2+level*11*(.3+.7*Math.abs(Math.sin(t*10+i*1.7)))}}/>)}</div>
 <div data-caption style={{position:'absolute',left:746,top:220,width:1080,height:570,display:'flex',flexDirection:'column',justifyContent:'center',fontFamily:zh?'"Songti SC","STSong",serif':'Georgia,"Times New Roman",serif',fontWeight:700,fontSize:font,lineHeight:1.1,letterSpacing:-2}}>
 {key?<NumberQuote text={text} u={u} zh={zh}/>:rows.map((row,i)=><div key={(c?.start??0)+'-'+i} style={{whiteSpace:'nowrap',minHeight:font*1.14}}>{(zh?Array.from(row):row.split(' ')).map((w,j)=>{const n=ease((u-ix++*stagger)/.2);return <React.Fragment key={j}>{!zh&&j>0?' ':null}<span style={{display:'inline-block',whiteSpace:'pre',opacity:n,transform:`translateY(${(1-n)*11}px)`,color:c?.emphasis?'#ffe69b':C}}>{w}</span></React.Fragment>;})}</div>)}
 </div>
 <div style={{position:'absolute',bottom:0,left:0,height:2,width:`${t/d.duration*100}%`,background:'#a6a298',opacity:.28}}/>
 </div></AbsoluteFill>;
}
function LogoEnding(){const f=useCurrentFrame(),enter=ease(f/30/.55),opacity=enter*clamp((89-f)/15);return <AbsoluteFill style={{background:'#191919',alignItems:'center',justifyContent:'center'}}><svg width="560" height="240" viewBox={BRAND.logo.viewBox} style={{opacity,transform:`scale(${.98+.02*enter})`}}>{BRAND.logo.paths.map((p,i)=><path key={i} d={p} fill={C}/>)}</svg></AbsoluteFill>;}
function FinalFilm({d,lang}:{d:Clip;lang:string}){const main=Math.ceil(d.duration*30);return <AbsoluteFill style={{background:'#191919'}}><Sequence durationInFrames={main}><Film d={d} lang={lang}/></Sequence><Sequence from={main} durationInFrames={90}><LogoEnding/></Sequence></AbsoluteFill>;}
registerRoot(()=> <>{[human,useful,boss].flatMap(d=>['zh','en'].map(lang=><Composition key={d.id+lang} id={d.id+'-'+lang} component={FinalFilm} defaultProps={{d,lang}} durationInFrames={Math.ceil(d.duration*30)+90} fps={30} width={1920} height={1080}/>))}</>);
