// Optional local recordings. The original procedural bank works without these assets.
const files=import.meta.glob('./samples/*.{m4a,mp3}',{eager:true,query:'?inline',import:'default'});
const names={shortHorn:'train_horn.mp3',longHorn:'train-horn-fades.mp3',wheels:'train_noise.mp3',thunder1:'thunder_1.m4a',thunder2:'thunder_2.m4a',thunder3:'thunder_3.m4a',thunder4:'thunder_4.m4a',windLight:'wind_light.m4a',windStrong:'wind_strong.m4a',thunderClap:'thunder-clap.mp3'};
const available=Object.fromEntries(Object.entries(names).flatMap(([key,name])=>files['./samples/'+name] ? [[key,files['./samples/'+name]]] : []));
function seamless(audio,input){
 const n=input.length, fade=Math.min(Math.floor(input.sampleRate*.22),Math.floor(n/5));
 const out=audio.createBuffer(input.numberOfChannels,n-fade,input.sampleRate);
 for(let c=0;c<input.numberOfChannels;c++){
   const from=input.getChannelData(c),to=out.getChannelData(c);
   to.set(from.subarray(0,n-fade));
   for(let i=0;i<fade;i++){const a=i/fade;to[i]=from[n-fade+i]*(1-a)+from[i]*a;}
 }
 return out;
}
export async function loadRecordings(audio){
 const out={};await Promise.all(Object.entries(available).map(async([name,url])=>{
  try{const res=await fetch(url);if(!res.ok)throw new Error(`HTTP ${res.status}`);const b=await audio.decodeAudioData(await res.arrayBuffer());out[name]=(name==='wheels'||name.startsWith('wind'))?seamless(audio,b):b;}
  catch(e){console.warn('[audio] recording unavailable, using synthesis:',name,e);}
 }));return out;
}
