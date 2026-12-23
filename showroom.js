import * as T from 'three'
export function showroom(stage,refresh){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const gl=renderer.getContext()
 const debug=gl.getExtension('WEBGL_debug_renderer_info')
 const software=debug&&/SwiftShader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=.67
 renderer.autoClear=false
 renderer.setClearColor(0x000000,0)
 renderer.domElement.style.display="none"
 stage.append(renderer.domElement)
 const veil=new T.Scene(), flat=new T.OrthographicCamera(-.5,.5,.5,-.5,.1,10)
 flat.position.z=2
 let ready=false
 const tex=new T.TextureLoader().load(import.meta.env.BASE_URL+'hero.webp',()=>{ready=true;refresh()})
 tex.colorSpace=T.SRGBColorSpace
 const geo=new T.PlaneGeometry(1,1,120,64)
 const pos=geo.attributes.position, original=pos.array.slice()
 const rgba=[]
 for(let i=0;i<pos.count;i++){
   const v=original[i*3+1]
   rgba.push(1,1,1,T.MathUtils.clamp(Math.min((.2-v)*22,(v+.34)*16),0,1))
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 const fabric=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,toneMapped:false,vertexColors:true,transparent:true,side:T.DoubleSide}))
 veil.add(fabric)
 function resize(){
 const w=stage.clientWidth,h=stage.clientHeight
 if(!h)return
 renderer.setSize(Math.min(w*devicePixelRatio,software?720:1700),Math.min(w*devicePixelRatio,software?720:1700)*h/w,false)

 refresh()
 }
 new ResizeObserver(resize).observe(stage)
 return (p)=>{
 renderer.domElement.style.display=ready&&p>0&&p<.74?"block":"none"
 renderer.clear()
 if(ready&&p<.74&&p>0){
 const t=p/.74
 for(let i=0;i<pos.count;i++){
 const x=original[i*3],y=original[i*3+1]
 const pull=Math.min(1,t*(1.2-x*.36))
 const wave=Math.sin(t*Math.PI)*Math.sin(x*29+y*6-t*10)
 pos.setXYZ(i,x+pull*1.07+.035*wave,y+pull*(.35+.12*Math.sin(5*x+3*t))+.025*wave,wave*.12)
 }
 pos.needsUpdate=true
 renderer.clearDepth()
 renderer.render(veil,flat)
 }
 return {ready}
 }
}
