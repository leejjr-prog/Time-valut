let ctx
export function volume(enabled){
 ctx??=new AudioContext()
 if(enabled)ctx.resume()
 else ctx.suspend()
}
export function play(c,r){
 if(!ctx||ctx.state==='suspended')return
 const now=ctx.currentTime
 const tones=c?[220,329.63,440,554.37]:[33,66,99,132,165,198,231,264]
 tones.forEach((base,i)=>{
 const voice=ctx.createOscillator(), gain=ctx.createGain()
 voice.type=c?'sine':i<3?'sawtooth':'triangle'
 const t=now+(c?i*.15:0),hz=base*(1+r*.05+c*.08)
 voice.frequency.setValueAtTime(hz,t)
 if(!c){
 for(const [offset,f] of [[.15,1.2],[.83,4.6],[1,3.4],[1.38,5],[2.4,1.05]])voice.frequency.exponentialRampToValueAtTime(hz*f,t+offset)
 }
 gain.gain.setValueAtTime(0,t)
 gain.gain.linearRampToValueAtTime(.064/(1+i*.3),t+.09)
 gain.gain.exponentialRampToValueAtTime(.0001,t+3)
 voice.connect(gain).connect(ctx.destination)
 voice.start(t);voice.stop(t+3)
 })
}
