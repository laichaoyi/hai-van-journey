// CPU integration test with mocked browser media interfaces. No GPU claim.
import assert from 'node:assert/strict';
import {captureSize,chooseMime,createLiveRecorder} from '../src/capture/live-recorder.js';
assert.deepEqual(captureSize(3840,2160),[1280,720]);
assert.deepEqual(captureSize(1920,800),[1280,532]);
assert.deepEqual(captureSize(640,360),[640,360]);
let frames=0,copies=0,downloads=0,released=0,stopped=0;
const track={kind:'video',requestFrame(){frames++},stop(){stopped++}};
class Canvas {captureStream(){return {getVideoTracks:()=>[track],getTracks:()=>[track]}} getContext(){return {fillRect(){},drawImage(){copies++}}}}
class Rec {static isTypeSupported(t){return t.includes('vp8')} constructor(stream,opts){this.mimeType=opts.mimeType;this.state='inactive';assert.equal(opts.videoBitsPerSecond,1800000);assert.equal(stream.tracks.length,2)} start(){this.state='recording'} stop(){this.state='inactive';this.ondataavailable({data:new Blob(['test'])});this.onstop()}}
globalThis.HTMLCanvasElement=Canvas;globalThis.MediaRecorder=Rec;globalThis.MediaStream=class{constructor(tracks){this.tracks=tracks}};
globalThis.document={body:{appendChild(){}},createElement(tag){return tag==='canvas'?new Canvas():{dataset:{},addEventListener(){},click(){downloads++},remove(){}}}};
const originalTimeout=globalThis.setTimeout;globalThis.setTimeout=()=>0;
assert.equal(chooseMime(true),'video/webm;codecs=vp8,opus');
const r=createLiveRecorder({canvas:{width:1920,height:1080},overlay:{},audio:{captureAudio(){return {stream:{getAudioTracks:()=>[{kind:'audio'}]},release(){released++}}}}});
assert.equal(r.supported,true);const states=[];r.subscribe(s=>states.push(s.state));
r.frame(0);assert.equal(frames,0);r.toggle();for(let i=0;i<60;i++)r.frame(1000+i*1000/60);assert.equal(frames,24);assert.equal(copies,48);r.toggle();assert.deepEqual(states,['recording','saving','idle']);assert.equal(downloads,1);assert.equal(released,1);assert.equal(stopped,1);r.frame(3000);assert.equal(frames,24);globalThis.setTimeout=originalTimeout;
console.log('PASS: 720p/aspect, VP8, 24 fps pacing, overlay, audio tap, stop/download and cleanup (mocked media interfaces).');
