// Real-time, low-cost gameplay recording. No second 3D render, GPU readback API,
// screen-sharing permission, microphone, FFmpeg or offline frame export.
export const CAPTURE_FPS = 24;
export const CAPTURE_BITRATE = 1800000;
// Preserve the aspect ratio, never upscale, cap at 720p (1280 x 720).
export function captureSize(w, h) {
  const scale = Math.min(1, 1280 / Math.max(1, w), 720 / Math.max(1, h));
  return [Math.max(2, 2 * Math.floor(w * scale / 2)), Math.max(2, 2 * Math.floor(h * scale / 2))];
}
export function chooseMime(hasAudio, Recorder = globalThis.MediaRecorder) {
  const list = hasAudio ? ['video/webm;codecs=vp8,opus', 'video/webm', 'video/webm;codecs=vp9,opus']
    : ['video/webm;codecs=vp8', 'video/webm', 'video/webm;codecs=vp9'];
  return list.find(type => Recorder?.isTypeSupported?.(type)) || '';
}
export function createLiveRecorder({ canvas, overlay, audio }) {
  const supported = typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement.prototype.captureStream === 'function';
  const status = document.createElement('button');
  status.id = 'ride-rec-status'; status.type = 'button'; status.hidden = true;
  document.body.appendChild(status);
  let current = null, state = 'idle', hideTimer = 0;
  const listeners = new Set();
  function publish(next, message = '') {
    state = next; clearTimeout(hideTimer);
    status.dataset.state = next; status.textContent = message;
    status.hidden = !message; status.disabled = next === 'saving';
    for (const fn of listeners) fn({state: next});
    if (message && next === 'idle') hideTimer = setTimeout(() => { status.hidden = true; }, 6500);
  }
  function cleanup(job) {
    job.videoStream?.getTracks().forEach(t => t.stop());
    job.tap?.release();
    if (current === job) current = null;
  }
  function finish(job) {
    if (job.done) return;
    job.done = true;
    const type = job.rec.mimeType || 'video/webm';
    const blob = new Blob(job.chunks, {type});
    cleanup(job);
    if (!blob.size) { publish('idle', 'Không có dữ liệu video. Hãy thử lại.'); return; }
    const href = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = href; a.download = `Hai-Van-${new Date().toISOString().replace(/[:.]/g, '-')}.${type.includes('mp4') ? 'mp4' : 'webm'}`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 60000);
    publish('idle', job.error ? 'Ghi hình bị gián đoạn · đã xuất video một phần' : 'Đã xuất video');
  }
  function start() {
    if (!supported) { publish('idle', 'Trình duyệt không hỗ trợ ghi video'); return; }
    const job = {chunks: [], next: 0, started: performance.now(), done: false, error: false};
    try {
      const c = document.createElement('canvas');
      [c.width,c.height] = captureSize(canvas.width,canvas.height);
      job.canvas = c; job.ctx = c.getContext('2d', {alpha: false});
      if (!job.ctx) throw new Error('Không tạo được canvas ghi hình');
      job.videoStream = c.captureStream(0);
      job.track = job.videoStream.getVideoTracks()[0];
      if (!job.track?.requestFrame) {
        job.videoStream.getTracks().forEach(t => t.stop());
        job.videoStream = c.captureStream(CAPTURE_FPS);
        job.track = job.videoStream.getVideoTracks()[0];
      }
      try { job.tap = audio?.captureAudio?.(); } catch (e) { console.warn('[recording] audio unavailable',e); }
      let tracks = [...job.videoStream.getVideoTracks(), ...(job.tap?.stream.getAudioTracks() || [])];
      let mimeType = chooseMime(tracks.some(t => t.kind === 'audio'));
      // If an audio codec combination fails, fall back to video-only VP8.
      const make = () => new MediaRecorder(new MediaStream(tracks), { ...(mimeType ? {mimeType} : {}), videoBitsPerSecond: CAPTURE_BITRATE, ...(tracks.some(t => t.kind==='audio') ? {audioBitsPerSecond: 64000} : {}) });
      try { job.rec = make(); } catch (e) {
        if (!job.tap) throw e;
        job.tap.release(); job.tap = null; tracks = job.videoStream.getVideoTracks(); mimeType = chooseMime(false); job.rec = make();
      }
      job.rec.ondataavailable = e => { if(e.data.size) job.chunks.push(e.data); };
      job.rec.onstop = () => finish(job);
      job.rec.onerror = e => { job.error = true; console.warn('[recording]',e.error); if(job.rec.state !== 'inactive') stop(); };
      job.rec.start(1000);
      current = job; publish('recording', '● REC 00:00 · V để dừng');
    } catch(e) { cleanup(job); console.warn('[recording]',e); publish('idle','Không thể bắt đầu ghi video'); }
  }
  function stop() {
    if (!current || state !== 'recording') return;
    publish('saving','Đang lưu video…');
    if (current.rec.state !== 'inactive') current.rec.stop();
  }
  function toggle() { if(state==='recording') stop(); else if(state==='idle') start(); }
  function frame(now = performance.now()) {
    const job = current;
    if(state !== 'recording' || !job || now < job.next) return;
    const interval = 1000 / CAPTURE_FPS;
    job.next = !job.next || now - job.next > interval ? now + interval : job.next + interval;
    try {
      // Copy immediately after the WebGPU scene and rain overlay have been rendered.
      // Only the video surface is scaled; the normal game resolution is untouched.
      const w = job.canvas.width,h = job.canvas.height;
      const scale = Math.min(w/canvas.width,h/canvas.height), dw=canvas.width*scale,dh=canvas.height*scale;
      const x=(w-dw)/2,y=(h-dh)/2;
      job.ctx.fillStyle='#000';job.ctx.fillRect(0,0,w,h);
      job.ctx.drawImage(canvas,x,y,dw,dh);
      if(overlay) job.ctx.drawImage(overlay,x,y,dw,dh);
      job.track?.requestFrame?.();
      const t=Math.floor((now-job.started)/1000), time=`${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;
      const label=`● REC ${time} · V để dừng`;
      if(status.textContent!==label) status.textContent=label;
    } catch(e) {job.error=true;console.warn('[recording] frame',e);stop();}
  }
  status.addEventListener('click', () => { if(state==='recording') stop(); else if(state==='idle') status.hidden=true; });
  return { supported, toggle, frame, subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);} };
}
