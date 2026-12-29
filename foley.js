// Optional, non-musical effects made locally from shaped noise and short
// impacts. Never request microphone access, load a sample or autostart audio.
export function makeFoley(toggle,say) {
  let ctx,noise,out,enabled=false,travel=0,even=false;
  const update=()=>{
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.textContent=enabled?'关闭音效 (V)':'开启音效 (V)';
  };
  function init() {
    const Audio=window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw Error('No Web Audio');
    ctx=new Audio();
    out=ctx.createGain();
    out.gain.value=.49;
    out.connect(ctx.destination);
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const a=noise.getChannelData(0);
    let seed=39;
    for (let i=0;i<a.length;i++) a[i]=2*(seed=seed*16807%2147483647)/2147483647-1;
  }
  function strike(at,level,high,tail,span,noiseBand=0) {
    const t=ctx.currentTime+at;
    const envelope=ctx.createGain();
    envelope.gain.setValueAtTime(.0001,t);
    envelope.gain.exponentialRampToValueAtTime(level,t+.007);
    envelope.gain.exponentialRampToValueAtTime(.0001,t+span);
    envelope.connect(out);
    let source;
    if (noiseBand) {
      source=ctx.createBufferSource(); source.buffer=noise;
      const filter=ctx.createBiquadFilter();
      filter.type='bandpass';filter.Q.value=noiseBand;
      filter.frequency.setValueAtTime(high,t);
      filter.frequency.exponentialRampToValueAtTime(tail,t+span*.84);
      source.connect(filter).connect(envelope);
      source.start(t,Math.random()*.18);
    } else {
      source=ctx.createOscillator();
      source.frequency.setValueAtTime(high,t);
      source.frequency.exponentialRampToValueAtTime(tail,t+span*.64);
      source.connect(envelope);
      source.start(t);
    }
    source.stop(t+span+.01);
  }
  function play(kind) {
    if (!enabled || !ctx || document.hidden) return;
    switch(kind) {
      case 'door':
        strike(0,.106,580,173,.69,1.12);
        strike(.39,.121,1300,550,.17,.83);
        strike(.422,.074,122,57,.115);
        break;
      case 'lift':
        strike(0,.069,1134,1127,.35);
        strike(0,.028,2719,2714,.23);
        strike(.02,.056,420,151,.65,1.68);
        break;
      case 'bell':
        for(const [freq,level] of [[1871,.102],[2793,.047],[4063,.021]]) {
          strike(.001,level,freq,freq-7,.46);
          strike(.127,level*.94,freq-8,freq-9,.591);
        }
        break;
      case 'seat':strike(0,.117,651,287,.24,.9);break;
      default:
        strike(0,.098,3670,591,.065,.84);
        strike(.012,.04,441,184,.074);
    }
  }
  async function switchSound() {
    try {
      if (!ctx) init();
      if (!enabled && ctx.state==='suspended') await ctx.resume();
      enabled=!enabled;
      out.gain.setTargetAtTime(enabled?.49:0,ctx.currentTime,.012);
      update();play('switch');
    } catch {
      enabled=false;
      update();
      say('当前设备无法启用音效');
    }
  }
  toggle.onclick=switchSound;
  update();
  function step(distance,inside,stairs,bike) {
    if (!enabled || distance<=0 || document.hidden) return;
    const length=bike?1.53:stairs?.464:.895;
    travel+=distance;
    if(travel<length) return;
    travel%=length;
    if (bike) {
      strike(0,.047,711,390,.39,.75);
      strike(.021,.034,2447,1371,.17,1.49);
      return;
    }
    const f=even?1:.88; even=!even;
    strike(0,.067,121*f,48,.148);
    strike(.002,inside?.126:.098,inside?967:648,288,.143,1.15);
    strike(.049,.079,stairs?2400:1574,630,.117,.72);
    if (inside) strike(.067,.033,419,219,.227,1.19);
  }
  return {play,step,switchSound,get enabled(){return enabled;}};
}
