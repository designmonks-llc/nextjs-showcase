/* Characters: Microsoft Rocketbox avatars (MIT licence), converted for the web. */
(function(){
"use strict";
const T=THREE,P=window.People={};
let clips=null,clipsP=null;
const bn=n=>n.replace(/\s/g,"_");
P.loadMotion=function(){
  return clipsP=clipsP||fetch("people/motion.json").then(r=>{if(!r.ok)throw new Error("motion");return r.json()}).then(M=>{
    clips={};
    for(const k in M){const c=M[k],bin=atob(c.q),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
      const q=new Int16Array(u8.buffer),times=Float32Array.from({length:c.n},(_,i)=>i/c.fps);let o=0;const tr=[];
      for(const [name,st] of c.bones){const n=st?1:c.n,v=new Float32Array(n*4);for(let i=0;i<n*4;i++)v[i]=q[o+i]/32767;o+=n*4;tr.push(new T.QuaternionKeyframeTrack(bn(name)+".quaternion",st?[0]:times,v))}
      tr.push(new T.VectorKeyframeTrack("Bip01.position",times,Float32Array.from(c.root.flat())));
      clips[k]=new T.AnimationClip(k,(c.n-1)/c.fps,tr);
    }
    /* typing: arms from the reaching pose, head from the calm one */
    const arm=/Clavicle|UpperArm|Forearm|Hand|Finger/;const hold=t=>{const c=t.clone();c.times=t.times.slice(0,1);c.values=t.values.slice(0,t.getValueSize());return c};
    clips.type=new T.AnimationClip("type",clips.desk.duration,clips.desk.tracks.filter(t=>!arm.test(t.name)).concat(clips.desk2.tracks.filter(t=>arm.test(t.name)).map(hold)));
    P.clips=clips;return clips;
  });
};
const texL=new T.TextureLoader();
function tex(u,aniso){const t=texL.load(u);t.flipY=false;t.encoding=T.sRGBEncoding;t.anisotropy=aniso||4;return t}
P.make=function(look){
  const L=new T.GLTFLoader();
  return Promise.all([P.loadMotion(),new Promise((ok,no)=>L.load("people/"+look+".gltf",ok,undefined,no))]).then(([_,g])=>{
    const root=new T.Group(),sc=g.scene;root.add(sc);const bones={};
    sc.traverse(o=>{
      if(o.isBone)bones[o.name]=o;
      if(o.isMesh){
        o.frustumCulled=false;o.castShadow=true;o.receiveShadow=false;
        const n=o.material.name,k=n==="opacity"?"hair":n;
        const m=new T.MeshStandardMaterial({map:tex("people/"+look+"_"+k+".webp"),roughness:n==="body"?.86:n==="head"?.62:.7,metalness:0,envMapIntensity:.9,skinning:true});
        if(n==="opacity"){m.transparent=false;m.alphaTest=.42;m.side=T.DoubleSide;o.castShadow=false}
        o.material=m;o.userData.part=k;
      }
    });
    const mixer=new T.AnimationMixer(sc),acts={};let cur=null;
    const me={root,bones,mixer,look,cur:null,
      play(k,fade,once,at){
        if(!clips[k]||me.cur===k&&!once)return;
        const a=acts[k]||(acts[k]=mixer.clipAction(clips[k]));
        a.reset();a.enabled=true;a.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);a.clampWhenFinished=!!once;
        if(at!=null)a.time=at*clips[k].duration;
        a.setEffectiveWeight(1);
        if(cur&&cur!==a&&fade){a.play();cur.crossFadeTo(a,fade,false)}else{if(cur&&cur!==a)cur.stop();a.play()}
        cur=a;me.cur=k;return clips[k].duration;
      },
      speed(v){if(cur)cur.timeScale=v},
      dispose(){mixer.stopAllAction();sc.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map&&o.material.map.dispose();o.material.dispose()}})}
    };
    return me;
  });
};
})();
