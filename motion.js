'use strict';
(()=>{
  const {$,all,sin,cos,sqrt,exp,pow,max,min,abs,atan2,hypot,PI,round,TAU,clamp,lerp,smooth,reactions,food,icon,oval}=Pond;
  const state=Pond.state;
  let audio,main;
  function enable(){
    if(!state.audio)return;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    try{
      if(!audio){
        audio=new AC();main=audio.createGain();main.gain.value=.25;main.connect(audio.destination);
        // Decode the tiny local voice bank on the first sound-enabled gesture.
        // Opening the photo album later shouldn't delay the first syllable.
        for(const label of Object.keys(Pond.voicePack||{}))sample(label);
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      main.gain.setTargetAtTime(.25,audio.currentTime,.02);
    }catch{}
  }
  function silence(){if(main)main.gain.setTargetAtTime(0,audio.currentTime,.007);stopVoice()}
  function ping(a,b,d=.18,level=.42,delay=0,type='sine'){
    if(!audio||!state.audio)return;
    const at=audio.currentTime+delay,osc=audio.createOscillator(),g=audio.createGain();
    osc.type=type;osc.frequency.setValueAtTime(a,at);osc.frequency.exponentialRampToValueAtTime(b,at+d*.85);
    g.gain.setValueAtTime(.00001,at);g.gain.exponentialRampToValueAtTime(level,at+.013);
    g.gain.exponentialRampToValueAtTime(.00001,at+d);
    connectEffect(osc,g,at,at+d+.03);
  }
  // Decode clips on demand. Before the real clip starts, the gesture clock
  // leads, including when a mobile device has to resume its AudioContext.
  const decoded=new Map();
  let currentVoice=null,voiceID=0;
  function stopVoice(){
    trimEffects();voiceID++;
    const v=currentVoice;currentVoice=null;if(!v||!audio)return;
    const at=audio.currentTime;
    v.gain.gain.cancelScheduledValues(at);v.gain.gain.setTargetAtTime(0,at,.008);
    try{v.src.stop(at+.037)}catch{}
  }
  function sample(name){
    if(!decoded.has(name)){
      const raw=Uint8Array.from(atob(Pond.voicePack[name]),c=>c.charCodeAt(0));
      const task=new Promise((resolve,reject)=>audio.decodeAudioData(raw.buffer,resolve,reject));
      decoded.set(name,task);
      task.catch(()=>decoded.delete(name));
    }
    return decoded.get(name);
  }
  function voice(id){
    const cue=Pond.cues[id];
    if(!cue||!audio||!state.audio||!Pond.voicePack)return;
    const [label,start,offset,span,rate]=cue;
    const ticket=voiceID,serial=state.serial;
    sample(label).then(buffer=>{
      if(ticket!==voiceID||serial!==state.serial||!state.audio||state.motion!==id||document.hidden)return;
      const age=state.age,now=audio.currentTime,delay=max(0,start-age),cut=max(0,age-start)*rate;
      const when=now+delay,length=min(buffer.duration-offset-cut,span-cut)/rate;
      if(length<.08)return;
      const src=audio.createBufferSource(),gain=audio.createGain();
      src.buffer=buffer;src.playbackRate.value=rate;
      const w=label==='laugh'?(id==='giggle'?1.96:2.67):label==='andi'?2.683:3.232;
      gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(w,when+.013);
      gain.gain.setValueAtTime(w,when+max(.03,length-.126));gain.gain.linearRampToValueAtTime(0,when+length);
      const v={src,gain,when,start:max(age,start),serial,length,label};currentVoice=v;
      src.connect(gain);gain.connect(main);
      src.onended=()=>{src.disconnect();gain.disconnect();if(currentVoice===v)currentVoice=null};
      src.start(when,offset+cut);src.stop(when+length);
    }).catch(()=>{});
  }
  function lockToSample(s,dt,remaining){
    if(!audio||!currentVoice||!s.audio||currentVoice.serial!==s.serial||audio.state!=='running')return;
    const v=currentVoice,t=audio.currentTime-v.when;
    if(t>=v.length)return;
    // Include the silent anticipation. Otherwise a frame delay before the
    // first syllable can advance the pose beyond the sound forever.
    v.freeze=t===v.last?(v.freeze||0)+dt:0;v.last=t;
    if(v.freeze>.179)return;
    // A delayed frame can be integrated in two half-steps. The sound card
    // has advanced only once; account for what the second half will consume.
    // Never replay a beat or rewind a gesture if the output clock stalls.
    const age=min(s.duration,v.start+t-remaining);
    s.age=max(s.age-dt,age);
  }
  // Low, short contact sounds for hands, ground and the cup. No speech synthesizer.
  // A small shared bank of pressure sounds. Woodier palm and heel layers,
  // softer sliding skin, bubbly swallows and a crunchy bite. No audio files
  // are fetched and no random buffers are allocated on the animation tick.
  const textures=new Map(),playing=new Set();
  function trimEffects(){
    if(!audio||!playing.size)return;
    const t=audio.currentTime;
    for(const {src,gain} of playing){
      gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,.006);
      try{src.stop(t+.029)}catch{}
    }
    playing.clear();
  }
  function connectEffect(src,gain,start,finish){
    const effect={src,gain};
    playing.add(effect);src.connect(gain);gain.connect(main);
    src.onended=()=>{src.disconnect();gain.disconnect();playing.delete(effect)};
    src.start(start);if(finish!==undefined)src.stop(finish);
  }
  function texture(kind){
    if(textures.has(kind))return textures.get(kind);
    const [duration,tone,color,hum]={
      bell:[.44,1239,.18,.997],snap:[.147,662,.735,.21],
      web:[.126,182,.265,.43],heel:[.238,116,.096,.63],palm:[.137,419,.644,.103],
      rub:[.211,263,.167,.01],wind:[.338,233,.044,0],crunch:[.133,771,.812,.058],
      tap:[.073,1362,.864,.253],slurp:[.218,489,.487,.33],bubble:[.148,302,.191,.85],
      kiss:[.166,549,.596,.691],splash:[.289,191,.302,.386],fizz:[.184,726,.417,.118]
    }[kind],hz=audio.sampleRate,ns=Math.ceil(hz*duration),b=audio.createBuffer(1,ns,hz),data=b.getChannelData(0);
    let low=0,band=0,phase=0,pressure=0,peak=.001;
    const speed=min(1,color*44100/hz);
    for(let i=0;i<ns;i++){
      const t=i/hz,u=t/duration,f=sin(PI*u),swish=kind==='wind'||kind==='rub';
      low+=(Math.random()-.5-low)*speed;band+=(low-band)*speed*.341;
      let env=clamp(t/.0021)*exp(-5.864*u);
      let freq=tone*(1.528-.668*smooth(0,.46,u)-.116*u);
      if(swish)env=f*f*(kind==='rub'?.776+.224*sin(u*TAU*3.9):1);
      if(kind==='crunch'){
        env*=.38+.99*pow(.5+.5*sin(17.63*TAU*u),4);
        env+=.39*exp(-((u-.357)**2)*1174)+.297*exp(-((u-.713)**2)*871);
      }
      if(kind==='bubble'||kind==='slurp'){
        freq=tone*(.68+.86*smooth(0,.563,u)-.533*smooth(.51,.96,u));
        if(kind==='slurp')freq*=.866+.273*sin(TAU*u*3.163);
        env=f*(.937-.34*u);
      }
      if(kind==='kiss'){
        // A breath then a sharp upward lip release.
        env=.193*f+.917*smooth(.204,.246,u)*exp(-max(0,u-.246)*9.22);
        freq=tone*(.371+1.091*smooth(.217,.307,u)-.635*smooth(.286,.62,u));
      }
      if(kind==='splash'||kind==='fizz'){
        const high=kind==='fizz',grain=.5+.5*sin(u*47+sin(u*13.461)*6.074);
        env=clamp(u/.046)*(.136+.489*grain+.272*Math.random())*exp(-u*(high?4.984:3.73));
        freq=tone*(.68+.731*grain+.464*u);
      }
      if(kind==='bell'){
        freq=tone*(1+.002*sin(t*TAU*4.781));
        env=clamp(t/.007)*exp(-5.198*u)*(.916+.084*sin(13*u));
      }
      if(kind==='snap'){
        env=clamp(t/.0019)*exp(-23.181*u)+.426*exp(-((u-.184)**2)*1063);
        freq=tone*(1.071-.461*u);
      }
      phase+=freq*TAU/hz;
      const noise=low-.86*band,body=kind==='bell'?sin(phase)+.291*sin(phase*2.671)+.16*sin(phase*4.212):sin(phase)+.252*sin(phase*1.713);
      pressure=env*(noise*(1-hum)+body*hum);
      data[i]=pressure;peak=max(peak,abs(pressure));
    }
    for(let i=0;i<ns;i++)data[i]/=peak;
    textures.set(kind,b);return b;
  }
  function fx(kind,level=1,rate=1,delay=0){
    if(!audio||!state.audio)return;
    const src=audio.createBufferSource(),gain=audio.createGain();
    src.buffer=texture(kind);src.playbackRate.value=rate*(.973+.054*Math.random());
    gain.gain.value=level;connectEffect(src,gain,audio.currentTime+delay);
  }
  function stepSound(level=1,rate=1,pair=false){
    fx('web',.508*level,rate);
    fx('heel',.469*level,rate*.928,.012);
    if(pair)fx('web',.354*level,rate*1.087,.074);
  }
  const impactTimes={
    frock:[.194,.41,.796,1.182,1.568,1.954,2.34,2.726,3.112,3.498,3.884,4.248],
    sweater:[.211,.489,.737,1.271,2.029,2.633,3.348,3.974,4.925],
    jacket:[.211,.331,.772,1.213,1.654,2.095,2.536,2.977,3.418,3.859],
    twins:[.247,.503,.731,.949,1.184,1.662,2.014,2.63,3.075,3.814,4.471,5.439],
    chorale:[.116,.468,.843,1.312,1.94,2.497,2.836,3.179,3.758,4.316,4.987,5.312],
    duet:[.168,.419,.762,1.098,1.472,1.792,2.204,2.561,2.912,3.245,3.694,3.989,4.395,4.728,5.037],
    melon:[.261,.637,1.071,1.411,1.726,1.904,2.203,2.473,2.839,3.468,3.804,4.129,4.458,4.787],
    savefruit:[.148,.375,.826,1.204,1.636,2.396,3.061,3.591],
    sill:[.142,.481,.819,1.416,2.257,3.106,3.918],
    catchrain:[.204,.497,.782,1.31,1.607,2.106,2.394,2.692,3.127,3.454,3.913],
    rainlaugh:[.202,.778,.947,1.511,1.732,2.084,2.328,2.663,2.812,3.132,3.494],
    rain:[.422,.928,1.486,1.778,2.082,2.571,2.85],
    angel:[.28,.614,.968,1.509,1.991,2.389,2.747,3.023,3.756],spotlight:[.26,.53,.817,1.29,1.763,2.236,2.709,3.307,3.935],
    pleats:[.31,.83,1.247,1.666,2.084,2.502,2.92,3.338,3.776,4.054],flop:[.557,1.16,1.949,2.74,3.529,4.276],
    doze:[.451,.673,.919,1.126,1.658,2.735,3.529],bedphone:[.694,1.218,1.751,3.717],
    footlaugh:[.692,1.375,1.69,1.948,3.912],shrug:[.446,1.827],readpalm:[.653,1.336,2.431],
    squeeze:[.213,1.098,2.214,2.546,3.178,3.539],
    splitsides:[.581,.805,1.716,2.066,3.116,3.906],backflop:[.49,.951,1.802,2.137,3.494,3.869],
    shadow:[.486,.934,2.007,2.518,3.347],balance:[.212,.519,1.164,3.579],
    psst:[.24,.533,.823,1.113,1.406,1.697,1.989,2.281,2.575,2.866],
    stair:[.369,.824,1.275,1.721,2.172,2.623,3.07,3.517,3.966],
    tiptoe:[.299,.633,.967,1.301,1.635,1.969,2.303,2.637,2.971,3.305,3.639,3.973],
    kip:[.736,1.69,1.894,2.706,3.973],glass:[.268,1.636,2.311,2.811],smooch:[.948,1.467,1.839],
    high:[.659],sit:[.416],stomp:[.392,.956,1.516,2.08],clap:[.308,.714,1.121,1.528,1.936,2.344],
    kick:[.614,.944],trip:[.273,.539,.81,1.078,1.345,1.673,2.63,2.831,3.079],tumble:[1.137,1.862,2.47],
    airspin:[2.875,3.139],dash:[.266,.587,.908,1.23,1.551,1.872,2.191,2.515,2.84],
    smack:[.973,1.533,2.093,2.653],gulp:[.912,1.485,2.059,2.639],sip:[.941,1.488,2.208,2.617],
    prance:[.42,.84,1.261,1.681,2.102,2.523,2.942,3.363,3.783,4.204],
    crossstep:[.331,.772,1.213,1.654,2.095,2.536,2.977,3.418,3.859],
    funk:[.353,.759,1.164,1.57,1.976,2.381,2.788,3.194],
    dance:[.594,1.183,1.775,2.368,2.96,3.552],disco:[.594,1.183,1.775,2.368,2.96,3.552],
    sidestep:[.389,.845,1.301,1.757,2.213,2.669,3.125],squat:[.793,1.267,1.51,2.063,2.574],
    spicy:[1.098,1.597,2.473,2.792,3.119,3.387,3.581],slice:[1.201,1.478,1.763,2.102],cold:[1.231,1.467,1.749,2.067,2.537,2.841],phone:[.574,1.15,1.673],jump:[1.362,1.824],
    warm:[.232,.414,.595,.775,.955,1.135,1.315,1.496,1.676,1.857,2.037,2.217],
    rub:[.231,.764,1.307,1.828],bonk:[.321,.661,1.066,1.437,1.892],dizzy:[.227,.549],
    lick:[.689,1.237],spin:[.34,1.093,1.982],stretchup:[.422,1.038,2.101],cupface:[.592,1.83],
    chorus:[.827,2.456],hug:[.668],prayer:[.654],swayback:[.838,1.373,1.905,2.436,2.971,3.498]
  };
  function hitSound(k,n){
    const alt=n%2?1.064:.952;
    if(k==='twins'||k==='chorale'||k==='duet'){
      if(k==='duet'){
        stepSound(.673,.856*alt,n%4===1);fx('heel',.169,1.231*alt,.094);
        if(n%4===0)fx('snap',.193,1.247,.035);
      }else if(k==='twins'&&(n===2||n===3)){
        fx('palm',.372,.908*alt);fx('web',.211,1.074*alt,.058);
      }else if(n<2||n===11)stepSound(.463,1.09*alt,false);
      else if(n%3)fx('rub',.154,.852*alt);
      else fx('web',.124,1.189*alt);
    }else if(k==='melon'){
      if(n===4)fx('rub',.271,.917);
      else if(n===5)fx('wind',.166,.831);
      else if(n===6){
        fx('crunch',.473,.619);fx('splash',.449,.781,.023);fx('snap',.272,.743,.076);
        fx('bubble',.198,1.32,.108);fx('heel',.226,.724,.209);
      }else if(n===7||n===8){fx('splash',.181,n===7?.921:1.217);fx('tap',.264,n===7?.622:.778,.013)}
      else stepSound(n<4?.652:.931,n<4?alt*1.042:alt*.708,n>=9);
    }else if(k==='savefruit'){
      if(n===0)fx('wind',.132,.877);
      else if(n===1){fx('palm',.421,.774);fx('bubble',.174,.813,.055)}
      else if(n===2)fx('slurp',.141,.783);
      else if(n===3){fx('bell',.131,1.07);fx('bell',.106,1.609,.057)}
      else fx('rub',.173,.891*alt);
    }else if(k==='sill'){
      if(n===1||n===6){fx('tap',.16,.917);fx('bell',.066,1.343,.031)}
      else if(n===3)fx('slurp',.152,.947);
      else if(n===4||n===5)fx('rub',.119,.791*alt);
      else fx('wind',.087,.718);
    }else if(k==='catchrain'||k==='rainlaugh'){
      if(n%2){
        const speed=[1.23,1.52,1.311,1.518,.953][n>>1];
        fx('splash',.147,speed);fx('bubble',.165,1.63*speed,.009);
        fx('fizz',.066,speed*.843,.076);
      }else{fx('wind',k==='catchrain'?.091:.072,.373+.041*alt);fx('fizz',.077,1.139*alt,.122)}
    }else if(k==='rain'){
      if(n===0||n===3||n===6)fx('slurp',.139,1.13*alt);
      else fx('rub',.182,n===1||n===4?1.446:1.007);
      if(n===3||n===5)fx('bubble',.162,n===3?1.253:1.579,.043);
    }else if(k==='angel'||k==='sweater'){
      if(n===1||n===4||n===6){
        const rate=n===1?.803:n===4?1.007:1.207;
        fx('bell',.139,rate);fx('bell',.057,rate*1.498,.042);
      }else if(n===3||n===5||n===7)fx('palm',.164,1.143);
      else if(n===8)fx('tap',.217,1.279);else fx('wind',.134,1.198);
    }else if(k==='spotlight'){
      if(n===0||n===1)fx('wind',n?.211:.119,n?1.45:.876);
      else if(n===7||n===8)fx(n===7?'rub':'snap',.31,n===7?1.638:1.208);
      else {stepSound(n===2?.924:.49,alt,n===2);if(n%2)fx('snap',.221,alt)}
    }else if(k==='pleats'||k==='jacket'){
      if(!n||n===8)fx('wind',.253,1.264);
      else {stepSound(n===9?.769:.398,alt*1.123,n===9);fx('rub',.124,1.341*alt,.041)}
    }else if(k==='frock'){
      if(!n||n===5||n===6)fx('wind',.264,n===5?.854:1.372);
      else {stepSound(n===7?.69:.311,1.182*alt,n===7);fx('rub',.083,alt*1.321,.021)}
      if(n===1||n===4||n===7||n===10||n===11)fx('bell',.122,[.802,1.069,1.203,1.427][n%4],.032);
    }else if(k==='flop'){
      if(n===0)stepSound(.819,.673,true);
      else fx(n===5?'wind':'rub',.115,1.341*alt);
    }else if(k==='doze'){
      if(n<4){fx('tap',.188,alt*.584);fx('rub',.153,.77,.017)}
      else if(n===4)fx('tap',.38,1.313);
      else fx('rub',n===5?.247:.095,n===5?.752:.562);
    }else if(k==='bedphone'){
      if(n<2)fx('rub',.161,alt*1.419);
      else if(n===2)fx('tap',.256,1.521);
      else fx('palm',.302,.767);
    }else if(k==='footlaugh'){
      if(n===0||n===4)fx('rub',.23,.836);
      else fx('web',.131,1.372+.181*n);
    }else if(k==='shrug'||k==='readpalm'){
      if(k==='readpalm'&&n===2)fx('tap',.16,1.638);
      else fx('wind',.196,n===0?.992:1.219);
    }else if(k==='squeeze'){
      if(n<3)fx('rub',.264,1.014+.227*n);
      else if(n===3)fx('web',.443,1.538);
      else stepSound(n===4?.818:.291,n===4?.77:1.234,n===4);
    }else if(k==='backflop'){
      if(n===0||n===5)stepSound(.784,.95,true);
      else if(n===1)fx('wind',.366,.887);
      else if(n===2){
        fx('palm',.79,.673);fx('splash',.764,.749,.014);fx('fizz',.513,1.336,.093);
        fx('bubble',.226,1.866,.178);fx('bubble',.164,2.419,.288);
      }else if(n===3)fx('bubble',.117,1.734);
      else fx('rub',.318,1.28);
    }else if(k==='kip'){
      if(n===0||n===1)fx('palm',.609,.868);
      else if(n===2)fx('wind',.427,1.341);
      else stepSound(n===3?.916:.411,n===3?.91:1.249);
    }else if(k==='splitsides'){
      if(n===0)fx('palm',.283,1.326);else fx('rub',.192,alt*1.109);
    }else if(k==='glass'){
      if(n===0||n===3){fx('palm',n?.469:.667,alt*1.184);fx('web',.27,alt*1.36,.016)}
      else fx('slurp',.316,alt*1.071);
    }else if(k==='smooch'){
      if(n===0)fx('rub',.204,1.24);
      else if(n===1){fx('kiss',.866,.841);fx('web',.332,1.633,.049)}
      else fx('wind',.232,1.119);
    }else if(k==='shadow')fx('wind',n===4?.51:.369,n===4?1.187:1.639*alt);
    else if(k==='psst'||k==='tiptoe')stepSound(.451,alt*1.389);
    else if(k==='clap'||k==='high'||k==='smack'||k==='prayer'){
      const size=k==='high'?1.114:k==='prayer'?.481:.835;
      fx('palm',size,alt);fx('web',size*.519,k==='smack'?.887:1.277,.009);
      if(k==='smack')fx('heel',.471,.818,.023);
    }else if(k==='trip'&&n>=6){
      if(n===6)fx('palm',.723,.836);else stepSound(n===7?1.217:.434,.751,true);
    }else if(k==='tumble'||k==='airspin'||k==='stomp'||k==='sit'||k==='jump'||k==='chorus'){
      const soft=(n===1&&(k==='airspin'||k==='jump'));
      stepSound(soft?.564:1.123,alt*(k==='sit'?.781:.901),!soft);
    }else if(k==='gulp'||k==='sip'||k==='lick'){
      fx('slurp',k==='gulp'?.392:.268,alt*(k==='lick'?1.746:1.252));
      if(k!=='lick')fx('bubble',k==='gulp'?.496:.314,k==='gulp'?alt:alt*1.63,.07);
    }else if(k==='phone'){
      fx('tap',.267,alt*1.248);if(n===1)fx('rub',.14,1.599,.012);
    }else if(k==='slice'&&(n===1||n===2)){
      if(n===1)fx('rub',.164,1.481);
      else fx('snap',.142,.846);
    }else if(k==='spicy'&&n>0){
      fx('fizz',.217,.764+.057*n);
      if(n>1)fx('wind',.213,.741*alt,.051);
    }else if(k==='cold'&&n>0){
      fx('bell',.097,[0,1.645,1.376,1.232,1.619,1.323][n]);
      if(n===1)fx('wind',.276,1.189);
    }else if(k==='slice'||k==='cold'||k==='spicy'){
      fx('crunch',.737,alt*(k==='cold'?1.114:.898));fx('palm',.258,.856,.041);
      if(k==='slice')fx('crunch',.29,1.271,.158);
    }else if(k==='warm'||k==='bonk'||k==='rub'||k==='cupface'||k==='hug'){
      fx('rub',k==='warm'?.261:.351,k==='warm'?1.213*alt:.814*alt);
      if(k==='cupface'||k==='hug')fx('web',.264,1.336,.049);
    }else if(k==='dizzy'||k==='kick'){
      if(n===0)fx('web',.671,.894);else fx('wind',.424,1.33);
    }else if(k==='stretchup'||k==='spin'){
      if(k==='spin'&&n===2)stepSound(.697,1.014);
      else fx('wind',.307,alt*(k==='spin'?.701:1.14));
    }else if(k==='squat'&&n>1)fx('rub',.263,alt);
    else stepSound(k==='swayback'?.424:k==='dash'||k==='trip'?.603:.81,alt*(k==='dash'?1.296:1.086));
  }
  Object.assign(Pond,{stopVoice});
  function sound(id){
    if(!state.audio||!audio||Pond.cues[id])return;
    if(id==='long'||id==='pout'||id==='pinch'){
      ping(188,461,.21,.29);ping(516,274,.21,.209,.136);
    }else if(id==='smile'||id==='jump'||id==='hug'){
      ping(372,685,.177,.261);ping(489,944,.218,.18,.119);
    }else if(id==='swap')ping(473,628,.12,.178);
    else if(id==='dash'||id==='kick'||id==='rollarm'||id==='float')fx('wind',.273,1.28);
    else if(id==='nap'||id==='snooze'||id==='shy')fx('rub',.242,.667);
    else if(!impactTimes[id])fx('web',.173,1.941);
  }
  function play(id,side=1,source='gesture'){
    const s=state;if(!reactions[id])return;
    stopVoice();
    s.blend=s.motion||s.rest?Pond.animate(s):null;
    if(s.blend){
      s.blend.clipAge=s.age;s.blend.rainView=s.camera?.rise||0;
      if(s.blend.partner&&['twins','chorale','duet'].includes(id))side=s.blend.partner.side;
      if(s.blend.prop&&s.blend.propSize>.017&&!s.grip.active){
        s.blend.holdingSide=s.side;
        s.blend.nextSide=side||1;
      }
      // The stretch demo has no finger behind it. Turn the virtual pull
      // into a released spring when a new gesture interrupts that demo.
      if(s.motion==='long'&&s.source==='album'&&s.blend.weight>.035&&!s.grip.active&&s.grip.strength<.054){
        Object.assign(s.grip,{zone:'cheek',mode:'stretch',side:s.side,pin:null,x:.297*s.side,y:3.105,z:.338,
          strength:s.blend.weight,dx:s.side*(.59-.27*cos(s.age*6.04)),dy:.132*sin(s.age*7.2),dz:.039,squeeze:0,vx:0,vy:0,vz:0});
      }
    }
    s.keepPair=!!(s.blend?.partner&&['twins','chorale','duet'].includes(id));
    s.rest=0;
    s.motion=id;s.source=source;s.age=0;s.duration=reactions[id][1];s.side=s.blend?.holdingSide||side||1;
    s.serial++;s.idle=0;s.chirp=0;s.pulseCount=0;
    Pond.needClock?.();
    if(source!=='idle')s.lastMotion=id;
    if(source!=='idle'){
      if(Pond.cues[id])voice(id);
      else sound(id);
    }
  }
  const foods={};
  for(const key in food){
    const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon(key));foods[key]=img;
  }
  function drawFood(c,k,x,y,r,a=0){
    let img=foods[k];if(!img||!img.naturalWidth)return;
    c.save();c.translate(x,y);c.rotate(a);c.shadowBlur=r*.09;c.shadowColor='#43220733';c.shadowOffsetY=4;
    c.drawImage(img,-r/2,-r/2,r,r);c.restore();
  }
  function eat(k){
    const s=state,info=food[k];if(!info)return;
    const drag=s.grab?.tracking?s.grab:null;s.grab=null;
    if(abs(s.view.yaw)>.633||s.view.pitch>.48)Pond.home?.();
    const lounging=['doze','nap','snooze','sit','floor','footlaugh'].includes(s.motion);
    choose('pet',true);play(k==='mobile'&&lounging?'bedphone':info[1],drag?s.side:1);
    s.handoff=drag?{point:drag.point,model:drag.model,size:.869+.124*drag.approach,serial:s.serial}:null;
  }
  function drawFx(s,c,p,clean=false){
    const q=s.unit,t=s.t;
    c.clearRect(0,0,s.w,s.h);
    if(s.grab&&!s.grab.tracking&&!clean)drawFood(c,s.grab.key,s.grab.x,s.grab.y-.12*q,q*.571,sin(t*5)*.138);
  }
  const dim={melon:.224,flop:.378,bedphone:.316,footlaugh:.314,doze:.672,squeeze:.272,trip:.778,floor:.619,snooze:.722,crawl:.613,smack:.23,sit:.406,squat:.292};
  function tick(s,dt,remaining=0){
    s.t+=dt;s.age+=dt;s.idle+=dt;s.frame++;lockToSample(s,dt,remaining);
    if(s.blend?.nextSide&&s.age>=.157)s.side=s.blend.nextSide;
    if(s.motion&&s.age>=s.duration){
      s.motion='';s.age=0;s.blend=null;
      if(s.reel)Pond.nextClip();
    }
    if(!s.motion&&!s.grip.active&&!s.grab&&!s.reel){
      // Settle naturally back into the neutral stance between interactions.
      const target=s.quiet?1:max(smooth(3.85,2.503,s.t),smooth(6.73,8.31,s.idle));
      const change=dt*(s.quiet?8:1.06);
      s.rest=clamp(target,(s.rest||0)-change,(s.rest||0)+change);
    }
    const data=reactions[s.motion]||[],reach=data[3]||0,lift=data[4]||0;
    const amount=s.motion?smooth(0,.145,s.age)*smooth(1,.792,s.age/s.duration):0;
    const settleSpeed=s.blend?2.1+6.9*smooth(0,.247,s.age):9;
    const track=(v,target)=>lerp(v,target,1-exp(-dt*(target>v?22:settleSpeed)));
    if(!s.grab?.tracking){
      const shown=s.mode==='feed'?1:0;
      s.trayOpen=s.quiet?shown:lerp(s.trayOpen||0,shown,1-exp(-dt*(shown?17:11)));
    }
    s.room=track(s.room||0,amount*reach);
    s.air=track(s.air||0,amount*lift);
    const settle=s.motion==='trip'?2.114:s.motion==='floor'?.662:s.motion==='snooze'?.437:.12;
    let framed=s.motion==='crawl'?smooth(.953,.715,s.age/s.duration):amount;
    if(s.motion==='doze')framed*=1-smooth(.83,1.257,s.age)*smooth(2.841,2.177,s.age);
    if(s.motion==='melon')framed*=smooth(1.576,2.092,s.age);
    if(s.motion==='squeeze')framed*=smooth(2.792,2.215,s.age);
    s.reframe=track(s.reframe||0,(dim[s.motion]||0)*smooth(settle,settle+.493,s.age)*framed);
    const {pin,active}=s.grip;
    if(active&&pin&&s.motion==='long'){
      s.room=pin.room;s.air=pin.air;s.reframe=pin.reframe;
    }
    const gaze=s.gaze;
    gaze.x=lerp(gaze.x,gaze.tx,1-exp(-dt*12));
    gaze.y=lerp(gaze.y,gaze.ty,1-exp(-dt*12));
    const g=s.grip;
    if(g.active)g.hold+=dt;
    const ratio=clamp(1-exp(-dt*(g.active?28:5.64)));
    g.strength=lerp(g.strength,g.active?1:0,ratio);
    if(!g.active)g.squeeze*=1-ratio;
    for(const k of ['x','y','z']){
      const d='d'+k,v='v'+k,a=g.active?g['t'+k]:0;
      if(g.active){g[d]=lerp(g[d],a,ratio);g[v]=0}
      else{
        const sub=max(1,Math.ceil(dt*125)),h=dt/sub;
        for(let i=0;i<sub;i++){g[v]+=((a-g[d])*314-g[v]*12)*h;g[d]+=g[v]*h}
      }
    }
    if(g.active&&g.pin?.skin){
      const a=g.pin.screen,k=1-exp(-dt*47);
      a.dx=lerp(a.dx,a.tx,k);a.dy=lerp(a.dy,a.ty,k);
    }
    if(g.active){
      if(g.mode==='pet'&&g.travel<.211){
        const held={hand:'high',head:'nap',belly:'gasp',gut:'squat',eye:'rain',cheek:'cupface',back:'swayback',foot:'sole',chest:'love',chin:'think',mouth:'chat',nose:'listen'};
        const linger={eye:'catchrain',hand:'stair',foot:'balance',head:'snooze',cheek:'glass',mouth:'psst',belly:'splitsides',chest:'smooch',back:'tiptoe'};
        const which=g.hold>(g.zone==='head'?2.33:1.873)&&linger[g.zone]||g.hold>.543&&held[g.zone];
        if(which&&s.motion!==which)play(which,g.side)
      }
      if(g.mode==='pinch'&&!g.dual&&g.hold>.687&&g.travel<.191&&!g.responded){
        const story={mouth:'smooch',hand:'readpalm',belly:'squeeze',gut:'squeeze',foot:'footlaugh'}[g.zone];
        if(story){g.responded=true;if(s.motion!==story)play(story,g.side)}
      }
      if((g.mode==='stretch'&&['long','float'].includes(s.motion)||g.mode==='pinch'&&['shy','pout'].includes(s.motion))&&s.age>s.duration*.54)s.age=s.duration*.54;
    }
    if(s.motion&&s.audio&&audio&&s.source!=='idle'){
      const k=s.motion,f=s.age;
      const events=impactTimes[k];
      if(events&&events[s.pulseCount]<=f){
        while(events[s.pulseCount]<=f)s.pulseCount++;
        const beat=s.pulseCount-1;
        if(f-events[beat]<.128)hitSound(k,beat);
      }
    }
    if(s.idle>9.5&&!s.motion&&!g.active&&!s.grab&&!s.quiet&&s.mode==='pet'){
      const sequence=['side','swayback','blink','think','cupface','nod','lean','nap','listen','smile','glare','bonk','warm','rub','home'];
      s.idleIndex=((s.idleIndex??-1)+1)%sequence.length;
      play(sequence[s.idleIndex],s.idleIndex%3===2?-1:1,'idle')
    }
  }
  function choose(key,quiet=false){
    const s=state;s.mode=key;s.idle=0;Pond.stopReel?.();
    all('[data-m]').forEach(b=>{
      b.setAttribute(b.dataset.m==='feed'?'aria-expanded':'aria-pressed',String(b.dataset.m===key));
    });
    $('#foods').hidden=key!=='feed';
    if(key==='feed')Pond.measureTray?.();
    if(!quiet)sound('swap');
  }
  function resetGrip(){
    const g=state.grip;if(g.active&&g.touch)g.touch.release=state.t;g.active=false;state.grab=null;
  }
  const tapSets={
    hand:['wave','high','peace','thumb','fist','shadow','stretchup','stair'],head:['nod','dizzy','bonk','holdhead','alarm','salute'],
    cheek:['pout','cupface','peekaboo','glass','shy','disgust','funk'],eye:['blink','glare','side','shy'],foot:['kick','sole','stomp','jump','balance','disco','crossstep','prance'],
    nose:['lean','listen','glare','alarm','shrug'],mouth:['call','chat','lick','smooch','psst','smile','giggle'],chin:['think','lean','listen'],
    chest:['hug','love','prayer','rainlaugh'],belly:['giggle','laugh','heckle','gasp','splitsides','chorus','floor'],
    gut:['sit','squat','pout','smack','backflop'],back:['back','swayback','tiptoe','home','spin','dash'],tongue:['lick']
  };
  function bindGestures(stage){
    const canvas=$('#body'),s=state,points=new Map(),base=Pond.homeView;
    let dual=null,previous=null,taps=0,orbitSum=0,lastMove=0,paper=null,ride=null;
    const target=(x,y,ttl=2.2)=>{
      const eyes=s.projected.eye;if(!eyes)return;
      s.gaze.tx=clamp((x-eyes.x)/s.unit*.68,-1,1);s.gaze.ty=clamp((eyes.y-y)/s.unit*.58,-.87,.87);
      s.gaze.until=s.t+ttl;
    };
    function focus(x,y,face=false){
      const c=s.camera,v=s.view,d=s.projected;
      v.follow='';v.shiftX=v.shiftY=0;
      let best=.703;
      for(const id of ['nose','hand0','hand1','foot0','foot1','belly']){
        const p=d[id];if(!p)continue;
        const dist=hypot(p.x-x,p.y-y)/c.unit;
        if(dist<best){best=dist;v.follow=id}
      }
      if(face)v.follow='nose';
      const lock=d[v.follow]||{x,y};
      v.focalX=clamp((lock.x-c.cx)/c.unit,-1.26,1.26);
      v.focalY=clamp((lock.y-c.cy)/c.unit,-1.809,1.81);
      s.focusStamp=s.t;
    }
    function zoom(z,x,y,face=false,manual=true){
      if(manual)ride=null;
      const v=s.view,scale=clamp(z,.744,3.74);
      if(v.zoom<=1&&scale>1)focus(x,y,face);
      if(scale<=1){
        v.focalX=v.focalY=v.shiftX=v.shiftY=0;v.follow='';
      }
      v.zoom=scale;
    }
    Pond.focusZoom=z=>zoom(z,0,0,true);
    Pond.filmGate=()=>{
      if(!ride)return;
      const w=s.quiet?1:smooth(0,.327,s.t-ride.t);
      const z=lerp(ride.from,ride.to,w);
      zoom(z,0,0,true,false);
      if(w>=1)ride=null;
      viewMoved();
    };
    function restore(){
      ride=null;paper=null;
      Object.assign(s.view,base);orbitSum=0;$('#restore').hidden=true;
    }
    Pond.home=restore;
    function viewMoved(){
      $('#restore').hidden=abs(s.view.pitch-base.pitch)<.012&&abs(s.view.yaw-base.yaw)<.018&&abs(s.view.zoom-1)<.014;
    }
    Pond.viewMoved=viewMoved;
    function change(what,side){
      if(s.motion!==what)play(what,side)
    }
    // A cheek, tummy or sleeping head keeps the pose it had at pointer-down.
    // Solve the 2D constraint in the local spring frame, including foreshortening.
    // The deformation is affine in displacement at the selected skin coordinate;
    // three unit samples suffice. A minimum-norm correction leaves depth free.
    const guide=Object.create(stage),tryGrip={};
    Pond.contact=(s,p)=>{
      const g=s.grip,pin=g.pin;
      if(!g.active||!pin?.skin||g.dual||s.motion!=='long'||s.portrait)return;
      const c=s.camera,projected=pin.screen;
      const X=(projected.x+projected.dx-c.cx)/c.unit,Y=(c.cy-projected.y-projected.dy)/c.unit;
      const u=c.right,v=c.up,z=c.forward;
      Object.assign(guide,{pose:p,g:tryGrip,tc:cos(p.twist),ts:sin(p.twist),sc:cos(p.spin),ss:sin(p.spin),
        lc:cos(p.lie),ls:sin(p.lie),rc:cos(p.roll),rs:sin(p.roll)});
      Object.assign(tryGrip,g);
      const err=(a,b,d)=>{
        tryGrip.dx=a;tryGrip.dy=b;tryGrip.dz=d;
        let [x,y,h]=guide.joint(g.x,g.y,g.z);y+=pin.ground-c.aim;
        const k=1-(z[0]*x+z[1]*y+z[2]*h)/c.depth;
        return [u[0]*x+u[1]*y+u[2]*h-k*X,v[0]*x+v[1]*y+v[2]*h-k*Y];
      };
      const [e,f]=err(0,0,0),[a,b]=err(1,0,0),[l,d]=err(0,1,0),[j,n]=err(0,0,1);
      const i=a-e,m=l-e,o=j-e,q=b-f,r=d-f,t=n-f;
      const A=i*i+m*m+o*o+.00001,B=q*q+r*r+t*t+.00001,C=i*q+m*r+o*t,D=A*B-C*C;
      const x=(C*f-B*e)/D,y=(C*e-A*f)/D;
      const dx=i*x+q*y,dy=m*x+r*y,dz=o*x+t*y;
      const length=hypot(dx,dy,dz),amount=length>.929?(.929+.223*Math.tanh((length-.929)/.223))/length:1;
      g.dx=dx*amount;g.dy=dy*amount;g.dz=dz*amount;
    };
    function begin(e){
      if(e.button!==undefined&&e.button!==0||points.size>=2)return;
      e.preventDefault();
      enable();s.idle=0;Pond.stopReel?.();
      const {clientX:x,clientY:y,pointerId:id}=e;
      ride=null;
      if(s.mode==='feed'){choose('pet');return}
      let hit=stage.pick(s,x,y);
      if(s.mode!=='stretch'&&!points.size&&previous?.hit&&previous.mode===s.mode&&s.t-previous.time<.604&&hypot(x-previous.x,y-previous.y)<s.unit*.216)hit=previous.hit;
      const pt={x,y,sx:x,sy:y,time:s.t,hit,dist:0,flip:0,dir:0,last:0,tier:0,id,unit:s.unit};
      points.set(id,pt);try{canvas.setPointerCapture(id)}catch{}
      const g=s.grip;
      if(points.size>1){
        g.pin=null;
        const [a,b]=Array.from(points.values());
        if(a.cancelled){b.cancelled=true;return}
        const tx=a.x+b.x,ty=a.y+b.y;
        dual={tx,ty,panX:s.view.shiftX,panY:s.view.shiftY,slope:a.y-b.y,unit:s.unit,reach:1,narrow:1,d:max(12,hypot(a.x-b.x,a.y-b.y)),zoom:s.view.zoom,yaw:s.view.yaw,
          angle:atan2(b.y-a.y,b.x-a.x),skin:!!(a.hit&&b.hit&&a.hit.zone!=='prop'&&b.hit.zone!=='prop')};
        if(dual.skin){
          const z0=a.hit.zone,z1=b.hit.zone;
          dual.hands=z0==='hand'&&z1==='hand';
          dual.feet=z0==='foot'&&z1==='foot';
          const look=z0==='eye'&&z1==='eye',facial=z=>['cheek','eye','nose','mouth','chin'].includes(z);
          dual.face=facial(z0)&&facial(z1);
          dual.middle=[z0,z1].every(z=>z==='belly'||z==='gut'||z==='chest');
          Object.assign(g,{active:true,dual:true,touch:null,mode:'pinch',squeeze:.314,tx:0,ty:0,tz:0,hold:0,travel:0});
          if(dual.face||dual.middle){
            const h=a.hit,j=b.hit;
            g.x=g.side*(abs(h.x)+abs(j.x))*.5;g.y=(h.y+j.y)*.5;g.z=(h.z+j.z)*.5;
          }
          play(dual.hands?'prayer':dual.feet?'dance':look?'shy':dual.face?'cupface':'pout',g.side);
        }else resetGrip();
        return;
      }
      target(x,y);canvas.style.cursor='grabbing';
      if(!hit){resetGrip();return}
      if(hit.zone==='prop'){
        if(s.motion==='twins'||s.motion==='chorale'||s.motion==='duet')play(s.motion==='twins'?'chorale':s.motion==='chorale'?'duet':'twins',s.side);
        else if(s.motion==='melon')play(s.age<2.203?'savefruit':'rain',s.side);
        else if(s.motion==='savefruit')play('love',s.side);
        else if(s.motion==='cold'&&s.age>1.421)play('warm',s.side);
        else if(s.motion==='slice'&&s.age>1.475)play('sip',s.side);
        else if(s.motion==='catchrain')play('sill',hit.side);
        else if(s.motion==='sill')play('rainlaugh',hit.side);
        else if(s.motion==='angel')play('float',hit.side);
        else if(s.motion==='spotlight')play('pleats',hit.side);
        else if(s.motion==='pleats')play('crossstep',hit.side);
        else if(s.motion==='sweater'||s.motion==='jacket'||s.motion==='frock')play(s.motion==='sweater'?'jacket':s.motion==='jacket'?'frock':'sweater',hit.side);
        else if(s.motion==='flop')play('holdhead',hit.side);
        else if(s.motion==='rose')play('love',1);
        else if(s.motion==='phone')play(s.mode==='pinch'?'bedphone':'heckle',s.side);
        else if(s.motion==='bedphone')play('splitsides',s.side);
        else if(s.motion==='doze')play('snooze',s.side);
        else play(s.motion,s.side);
        return
      }
      Object.assign(g,hit,{active:true,mode:s.mode,responded:false,dual:false,tx:0,ty:0,tz:0,dx:0,dy:0,dz:0,strength:.54,hold:0,travel:0,squeeze:0});
      const {zone,side}=hit;
      const soft=['belly','gut','chest','back','head','cheek','chin'].includes(zone);
      g.touch=soft&&(s.mode==='pet'||s.mode==='tickle')?{x,y,force:.72+.56*(e.pressure||.5),speed:0,last:s.t,release:null}:null;
      g.pin=null;
      if(s.bodyPose&&zone!=='tongue'&&(s.mode==='stretch'||s.mode==='pet'&&['cheek','mouth','chin'].includes(zone))){
        const limb=zone==='hand'||zone==='foot',joint=limb?s.joints[zone+(side<0?0:1)].slice():null;
        if(joint)joint[1]-=s.groundY;
        g.pin={pose:s.bodyPose,joint,ground:s.groundY,room:s.room||0,air:s.air||0,reframe:s.reframe||0,
          skin:!limb,screen:{x,y,dx:0,dy:0,tx:0,ty:0}};
        if(s.mode==='pet'){pt.anchor=g.pin;g.pin=null}
      }
      const same=previous&&previous.mode===s.mode&&s.t-previous.time<.744;
      const onSame=same&&previous.zone===zone;
      const alternating=onSame&&previous.side!==side;
      taps=onSame?taps+1:0;
      previous={x,y,zone,side,time:s.t,mode:s.mode,hit};
      if(s.mode==='pet'){
        const choices=tapSets[zone]||['smile'];
        let what=choices[taps%choices.length];
        if(alternating&&zone==='foot')what=taps>=9?'trip':taps>=7?'dash':taps>=5?'prance':taps>=3?'crossstep':'dance';
        if(alternating&&zone==='hand')what=taps>=5?'shadow':taps>=3?'prayer':'clap';
        if(alternating&&zone==='eye')what='side';
        // Wait for the gesture to become readable before answering it.
        // Quick repeated taps still belong to the original tap vocabulary.
        if(!onSame&&s.age>.43){
          const now=s.motion,arms=zone==='hand',tummy=zone==='belly'||zone==='gut',
            cheek=zone==='cheek'||zone==='chin',face=cheek||zone==='head';
          if(arms){
            if(now==='wave'||now==='salute'||now==='stretchup'||now==='stair')what='high';
            else if(now==='high')what='clap';
            else if(now==='clap')what='warm';
            else if(now==='warm'||now==='prayer')what='hug';
            else if(now==='cupface'||now==='shy'||now==='peekaboo')what='giggle';
          }
          if(now==='hug'&&(arms||zone==='chest'))what='love';
          if(now==='love'&&(arms||cheek||zone==='chest'))what='smooch';
          if(now==='spicy'&&s.age>1.317&&(zone==='mouth'||zone==='tongue'||arms))what='gulp';
          if(now==='cold'&&s.age>1.343&&(cheek||arms||zone==='chest'))what='warm';
          if((now==='slice'||now==='gulp'||now==='sip')&&tummy&&s.age>2.366)what='laugh';
          if(now==='melon'&&arms)what=s.age<2.203?'savefruit':'pout';
          if(now==='melon'&&s.age>2.203&&face)what='hug';
          if(now==='rain'&&face)what='hug';
          if(now==='rain'&&(arms||zone==='chest'))what='catchrain';
          if(now==='catchrain'&&(arms||zone==='chest'||tummy))what='rainlaugh';
          if(now==='catchrain'&&(face||zone==='eye'))what='rub';
          if((now==='flop'&&zone==='chest')||(now==='angel'&&zone==='foot'))what='sweater';
          if((now==='spotlight'&&zone==='chest')||(now==='sweater'&&arms))what='jacket';
          if(now==='jacket'&&zone==='foot')what='duet';
          if((now==='pleats'&&zone==='chest')||(now==='jacket'&&tummy))what='frock';
          if(now==='frock'&&arms)what='pleats';
          if(now==='rainlaugh'&&arms)what='angel';
          if(now==='think'&&zone==='chest')what='catchrain';
          if((now==='side'||now==='lean'||now==='glare')&&arms)what='sill';
          if(now==='sill'&&(tummy||arms||zone==='chest'))what='laugh';
          if(now==='prayer'&&(face||zone==='chest'))what='angel';
          if((now==='dance'||now==='disco'||now==='prance')&&(zone==='head'||zone==='eye'))what='spotlight';
          if(now==='spotlight'&&zone==='foot')what='pleats';
          if((now==='laugh'||now==='sit'||now==='splitsides')&&zone==='head')what='flop';
          if(now==='dizzy'&&face)what='rub';
          if(now==='pout'&&zone==='nose')what='lick';
          if(now==='giggle'&&(tummy||arms))what='laugh';
          if((now==='laugh'||now==='sill'||now==='heckle')&&zone==='chest')what='twins';
          if(now==='duet'&&arms)what='twins';
          if((now==='twins'||now==='chorale')&&(arms||tummy||zone==='chest'))what=now==='twins'?'chorale':'duet';
          if((now==='crossstep'||now==='pleats')&&arms)what='duet';
          if((now==='laugh'||now==='holdhead'||now==='heckle')&&(tummy||arms))what='splitsides';
          if(now==='splitsides'&&(arms||tummy))what='floor';
          if((now==='floor'||now==='smack')&&arms&&s.age>1.24)what='kip';
        }
        if(s.motion==='snooze')what=zone==='foot'?'footlaugh':zone==='head'||zone==='hand'?'doze':'alarm';
        if(s.motion==='doze'&&s.age>2.51)what=zone==='foot'?'footlaugh':'alarm';
        if(s.motion==='phone'&&['chest','belly','gut'].includes(zone))what='bedphone';
        if(s.motion==='bedphone'&&zone==='foot')what='footlaugh';
        if(['think','listen','readpalm'].includes(s.motion)&&zone==='hand'&&s.age>.584)what='shrug';
        if(s.motion==='fist'&&zone==='hand'&&s.age>.817)what='readpalm';
        if((s.motion==='trip'&&s.age>2.421||s.motion==='backflop'&&s.age>1.718))what='kip';
        play(what,side);g.tz=-.056*clamp(hit.z,-1,1);g.ty=zone==='head'?-.079:0;
      }else if(s.mode==='pinch'){
        g.squeeze=.849;g.tx=-.108*side;g.ty=.038;
        play(({foot:'stomp',hand:'fist',head:'alarm',eye:'shy',chest:'disgust',back:'back'})[zone]||'pout',side);
      }else if(s.mode==='stretch'){
        g.tz=g.pin?0:.074;play('long',side);
      }else{
        const combo=s.t-(s.tickleAt??-8)<1.952;
        s.tickleN=combo?s.tickleN+1:1;s.tickleAt=s.t;
        pt.tier=clamp(s.tickleN,1,5);
        play(zone==='foot'?'smack':['','giggle','laugh','heckle','chorus','floor'][pt.tier],side);
      }
    }
    function move(e){
      const {clientX:x,clientY:y,pointerId:id}=e,pt=points.get(id);
      target(x,y);
      if(!pt){
        if(e.pointerType==='mouse'&&s.t-lastMove>.079){
          lastMove=s.t;const q=s.projected.belly;
          canvas.style.cursor=q&&hypot(q.x-x,q.y-y)<s.unit*1.36?'pointer':'grab';
        }
        return;
      }
      e.preventDefault();s.idle=0;
      const dx=x-pt.x,dy=y-pt.y;pt.x=x;pt.y=y;
      const g=s.grip;
      if(points.size>1&&dual){
        const [a,b]=Array.from(points.values()),r=hypot(a.x-b.x,a.y-b.y)/dual.d;
        if(dual.skin){
          const up=(dual.ty-a.y-b.y)*.5/dual.unit,drift=(a.x+b.x-dual.tx)*.5/dual.unit;
          const tilt=(a.y-b.y-dual.slope)/dual.unit;
          dual.reach=max(r,dual.reach);dual.narrow=min(r,dual.narrow);
          g.squeeze=clamp(1.145-r,0,1.18)*(dual.face?1.213:1.572);
          g.tx=clamp((r-1)*(dual.face?.391:.59),-.183,.441)*g.side;g.tz=clamp(1-r,-.128,.119);
          g.ty=clamp((r-1)*.174+up*.119,-.168,.228);
          // A pose with a full-body follow-through completes as the fingers lift.
          // Gentler pulls remain reversible, with a dead band around each step.
          if(dual.launched)return;
          if(dual.middle&&r<.601)dual.launched='squeeze';
          else if(dual.feet&&up>.714)dual.launched='backflop';
          else if(dual.hands&&up>.171&&r<.63)dual.launched='angel';
          else if(dual.hands&&up>.56)dual.launched='chorus';
          else if(dual.hands&&abs(tilt)>.623&&r>.788)dual.launched='stair';
          else if(dual.feet&&abs(tilt)>.579)dual.launched='balance';
          else if(dual.middle&&abs(drift)>.373&&r<1.175)dual.launched='splitsides';
          else if(dual.middle&&up>.642)dual.launched='airspin';
          if(dual.launched)change(dual.launched,tilt<0?-g.side:g.side);
          else if(dual.hands){
            if(r>1.347)change('hug',g.side);
            else if(r<.776)change('clap',g.side);
            else if(r>.833&&r<1.251)change('prayer',g.side);
          }else if(dual.feet){
            if(r>1.33)change('disco',g.side);else if(r<1.216)change('dance',g.side);
          }else if(r>1.168)change('long',g.side);
          else if(r<.896)change(dual.face||g.zone==='head'?'shy':'pout',g.side);
          else if(dual.face&&r>.956&&r<1.079)change('cupface',g.side);
        }else{
          zoom(dual.zoom*r,.5*dual.tx,.5*dual.ty);
          const q=s.view.zoom;
          if(q>1){
            const dx=(a.x+b.x-dual.tx)*dual.zoom/(2*dual.unit*q);
            const dy=(a.y+b.y-dual.ty)*dual.zoom/(2*dual.unit*q);
            // Pan a close-up with two fingers on the surrounding paper.
            // A small spread does not dislodge the tracked head or foot.
            s.view.shiftX=clamp(dual.panX+dx,-.73,.73);
            s.view.shiftY=clamp(dual.panY+dy,-.718,.718);
          }
          const angle=atan2(b.y-a.y,b.x-a.x)-dual.angle;
          s.view.yaw=dual.yaw+atan2(sin(angle),cos(angle));viewMoved();
        }
        return;
      }
      if(pt.cancelled||pt.hit?.zone==='prop')return;
      const unit=pt.unit,dist=hypot(dx,dy)/unit;
      if(dist<.001)return;
      pt.dist+=dist;g.travel=pt.dist;
      if(pt.hit&&g.touch){
        const q=g.touch;
        q.x=x;q.y=y;q.force=.72+.56*(e.pressure||.5);
        q.speed=lerp(q.speed,min(1,dist/max(.014,s.t-q.last)*.371),.491);q.last=s.t;
      }
      const dir=abs(dx)>abs(dy)?Math.sign(dx):Math.sign(dy)*2;
      if(dir===-pt.dir&&pt.dist-pt.last>.118){pt.flip++;pt.last=pt.dist}
      pt.dir=dir;
      if(!pt.hit){
        s.view.yaw-=dx/unit*.764;s.view.pitch=clamp(s.view.pitch+dy/unit*.483,-.184,1.044);viewMoved();
        orbitSum-=dx/unit*.764;
        if(abs(orbitSum)>TAU*.94){play('spin',dx>0?1:-1);orbitSum=0}
        return;
      }
      const {side,zone}=g,X=(x-pt.sx)/unit,Y=(pt.sy-y)/unit,length=hypot(X,Y),travel=pt.dist;
      const face=['eye','cheek','nose','mouth','chin','head'].includes(zone);
      if(g.mode==='pet'&&pt.spinner)return;
      if(g.mode==='pet'&&zone==='gut'&&Y>.684&&Y>abs(X)*1.073){
        pt.spinner=true;change('backflop',side);g.tx=.021*X;g.ty=.039*Y;return;
      }
      if(g.mode==='pet'&&zone==='back'&&abs(X)>.461&&abs(X)>abs(Y)){
        change('tiptoe',side);g.tx=clamp(.07*X,-.101,.101);g.ty=0;return;
      }
      if(g.mode==='pet'&&zone==='foot'){
        if((Y>.314&&Y>abs(X)*.63)||pt.upside){
          pt.upside=true;if(Y>1.433)pt.tripped=true;change(pt.tripped?'tumble':'sole',side);
          g.tx=.019*X;g.ty=.025*Y;g.tz=.029;return;
        }
        if(pt.flip>=2){
          change(pt.flip>=8?'trip':pt.flip>=5?'dash':pt.flip>=4?'prance':'crossstep',side);g.tx=X*.091;g.ty=Y*.056;return;
        }
        if(abs(X)>.79&&abs(X)>.8*abs(Y)){change('sidestep',side);g.tx=.093*X;g.ty=.043*Y;return}
      }
      if(g.mode==='pet'&&zone==='hand'&&(Y>.417&&Y>abs(X)*.94||pt.overhead)){
        pt.overhead=true;
        if(X*side<-.521||pt.flip>=2)pt.twirl=true;
        change(pt.twirl?'rollarm':'stretchup',side);
        g.tx=.17*clamp(X,-1,1);g.ty=.079*clamp(Y,0,1);g.tz=.029;return;
      }
      if(g.mode==='pet'&&zone==='chest'&&(Y>.596&&Y>abs(X)||pt.sky)){
        pt.sky=true;change('rainlaugh',side);g.tx=.076*X;g.ty=.053*Y;return;
      }
      if(g.mode==='pet'&&zone==='belly'&&Y>1.634&&Y>abs(X)*1.3){
        pt.spinner=true;change('airspin',side);g.tx=.031*X;g.ty=.041*Y;return;
      }
      if(g.mode==='pet'&&face&&Y<-.497&&abs(Y)>abs(X)*.78&&pt.flip<=1){
        g.ty=-.074;g.tx=-.022*side;
        if(Y<-1.37){change('crawl',X===0?side:X>0?-1:1);pt.crawl=true}
        else if(!pt.crawl)change('sit',side);
        return
      }
      if(g.mode==='pet'&&Y>.781&&Y>abs(X)*1.078&&pt.flip<2&&!['hand','foot','chest','belly'].includes(zone)){
        g.mode='stretch';g.touch=null;pt.lift=true;change('float',side)
      }
      if(g.mode==='pet'&&zone==='hand'){
        if(pt.flip>=3){change('warm',side);pt.rubbed=true}
        else if(X*side<-.387&&abs(X)>abs(Y)){change('prayer',side);pt.joined=true}
        else if(X*side>.433&&abs(Y)<.574){change('hug',side);pt.spread=true}
        if(pt.rubbed||pt.joined||pt.spread){g.tx=.062*X;g.ty=.079*Y;return}
      }
      if(g.mode==='pet'&&zone==='cheek'&&(pt.push||side*X<-.327&&abs(X)>.99*abs(Y)&&pt.flip<1)){
        pt.push=true;change('glass',side);g.tx=-.086*side;g.tz=-.076;return;
      }
      if(g.mode==='pet'&&pt.anchor&&length>.374&&abs(X)>.83*abs(Y)&&pt.flip<2){
        g.mode='stretch';g.touch=null;g.pin=pt.anchor;play('long',g.side);s.blend=g.pin.pose
      }
      if(g.mode==='tickle'||g.mode==='pet'&&['belly','gut'].includes(g.zone)){
        const intensity=pt.dist;
        const tier=intensity>7.413||pt.flip>=12?5:intensity>4.622||pt.flip>=8?4:intensity>2.709||pt.flip>=5?3:intensity>.82||pt.flip>=2?2:1;
        if(tier>pt.tier||(!s.motion&&pt.tier===tier)){
          pt.tier=tier;
          const script=zone==='foot'?['','smack','smack','smack','dance','floor']:['','giggle','laugh','splitsides','chorus','floor'];
          change(script[tier],side);
        }
        g.tx=.063*sin(pt.dist*13);g.ty=.043*sin(pt.dist*9);g.tz=-.075;
      }else if(g.mode==='pet'){
        if(travel>.146){
          if(['eye','nose'].includes(zone)&&abs(X)>.241)change('side',X>0?1:-1);
          else if(zone==='chest')change(pt.flip>=3?'love':'hug',side);
          else if(zone==='chin')change(pt.flip>=2?'smile':'think',side);
          else if(zone==='foot')change('kick',side);
          else if(zone==='hand')change('warm',side);
          else if(zone==='back')change(pt.flip>=2?'swayback':'back',side);
          else if(zone==='cheek')change(pt.flip>=6?'funk':pt.flip>=3?'peekaboo':'pout',side);
          else if(zone==='head')change(pt.flip>=7?'dizzy':pt.flip>=4?'shake':'rub',side);
        }
        g.tx=clamp(X*.257,-.121,.121);g.ty=clamp(Y*.227,-.13,.132);
      }else{
        let [a,b,c]=s.camera.unproject(x-pt.sx,y-pt.sy,pt.hit.d);
        const lift=Y>.73&&Y>abs(X)*1.127;
        if(lift&&!pt.lift&&!['foot','hand'].includes(zone)){pt.lift=true;change('float',side)}
        const limit=g.mode==='pinch'?.421:pt.lift?.507:g.zone==='hand'||g.zone==='foot'?1.384:.898;
        const l=hypot(a,b,c),soft=limit*.69,m=l>soft?(soft+(limit-soft)*Math.tanh((l-soft)/(limit-soft)))/l:1;
        if(g.pin?.skin){
          const anchor=g.pin.screen;
          anchor.tx=(x-pt.sx)*m;anchor.ty=(y-pt.sy)*m;
        }
        g.tx=a*m;g.ty=b*m;g.tz=c*m+(g.mode==='pinch'?.079:g.pin?0:.054);
        if(g.mode==='pinch')g.squeeze=.825+.236*sin(pt.dist*5);
        if(pt.flip>=5&&!g.pin)change('shake',side);
      }
    }
    function end(e){
      const pt=points.get(e.pointerId);if(!pt)return;
      if(e.type==='pointercancel'||e.type==='lostpointercapture')pt.cancelled=true;
      if(dual){
        if(!pt.cancelled&&dual.face&&!dual.launched){
          if(dual.narrow<.738)play('smooch',s.grip.side);
          else if(dual.reach>1.476)play('glass',s.grip.side);
        }
        for(const p of points.values())p.cancelled=true;
        resetGrip();
        dual=null;
      }
      points.delete(e.pointerId);
      if(points.size===0){
        if(!pt.cancelled&&!pt.hit&&pt.dist<.046&&s.t-pt.time<.266){
          if(paper&&e.timeStamp-paper.t<386&&hypot(pt.x-paper.x,pt.y-paper.y)<37){
            const from=s.view.zoom;
            ride={from,to:from>1.055?1:3.489,t:s.t};paper=null;
            if(from>1&&from<=1.055)focus(0,0,true);
          }else paper={x:pt.x,y:pt.y,t:e.timeStamp};
        }else paper=null;
        if(!pt.cancelled&&pt.hit&&s.grip.mode==='stretch'&&pt.dist>.351&&s.motion==='long'){
          ping(174,741,.218,.319);
          if(['cheek','mouth','chin'].includes(pt.hit.zone))play('lick',pt.hit.side);
          else if(pt.hit.zone==='foot')play(s.grip.ty>.535?'sole':'kick',pt.hit.side);
          else if(pt.hit.zone==='hand'&&s.grip.ty>.378)play('stretchup',pt.hit.side);
          else if(s.grip.ty>1.4)play('airspin',pt.hit.side);
        }
        if(!pt.cancelled&&pt.hit&&s.grip.mode==='pinch'&&s.grip.hold>.269&&pt.hit.zone==='cheek'&&s.motion==='pout')play('glass',pt.hit.side);
        s.idle=0;resetGrip();canvas.style.cursor='grab';
        s.view.yaw=Math.atan2(sin(s.view.yaw),cos(s.view.yaw));viewMoved();
      }
    }
    canvas.addEventListener('pointerdown',begin);
    canvas.addEventListener('pointermove',move);
    for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,end);
    window.addEventListener('blur',()=>{resetGrip();points.clear();dual=null;canvas.style.cursor='grab'});
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('wheel',e=>{
      e.preventDefault();
      const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?s.h:1);
      zoom(s.view.zoom*exp(-clamp(delta,-200,200)*.00141),e.clientX,e.clientY);
      s.idle=0;viewMoved();
    },{passive:false});
    $('#restore').onclick=restore;
    all('[data-m]').forEach(b=>b.onclick=()=>{
      enable();Pond.stopReel?.();const k=b.dataset.m;choose(k==='feed'&&s.mode==='feed'?'pet':k);
    });
    const drawer=$('#foods');
    for(const key in food){
      const b=document.createElement('button');b.type='button';b.innerHTML=icon(key);b.setAttribute('aria-label',food[key][0]);drawer.append(b);
      let start=null;
      b.addEventListener('pointerdown',e=>{
        enable();try{b.setPointerCapture(e.pointerId)}catch{}start={x:e.clientX,y:e.clientY};
        if(abs(s.view.yaw)>.633||s.view.pitch>.48)restore();
        s.grab={...start,key,model:({mobile:'phone',flower:'rose'})[key]||key,
          hand:['bottle','tea','mobile','melon'].includes(key)?'both':'one',serve:!['flower','mobile','melon'].includes(key)};s.idle=0;
      });
      b.addEventListener('pointermove',e=>{
        if(!start||!s.grab)return;
        const drag=s.grab,x=drag.x=e.clientX,y=drag.y=e.clientY;
        target(x,y);
        const c=s.camera,q=s.unit,h=s.projected.belly,m=s.projected.mouth;
        const dx=(x-h.x)/q,up=(h.y-y)/q,d=hypot(dx,up*.487);
        if(hypot(x-start.x,y-start.y)<12&&!drag.tracking)return;
        const show=y<s.projected.gut.y+q*.482&&y>s.projected.head.y-q*.675&&abs(dx)<1.8;
        if(!show){drag.tracking=false;return}
        if(!drag.tracking){s.motion='';s.age=0;s.blend=null;stopVoice();s.side=x<m.x?-1:1}
        drag.tracking=true;
        Pond.needClock?.();
        drag.lean=clamp(dx,-1,1);drag.aimX=clamp((x-m.x)/q,-1,1);
        drag.aimY=clamp((m.y-y)/q,-.826,.667);
        drag.into=smooth(1.219,.137,hypot(x-m.x,y-m.y)/q);
        drag.approach=smooth(1.587,.603,d);
        const depth=1.351,point=c.unproject(x-c.cx,y-c.cy-q*.08,depth);
        for(let i=0;i<3;i++)point[i]+=c.forward[i]*depth;
        point[1]+=c.aim-(s.groundY||0);
        drag.point=point;
      });
      b.addEventListener('pointerup',e=>{
        if(!start)return;
        const {x,y}=s.grab||start;
        if(hypot(x-start.x,y-start.y)<13||stage.pick(s,x,y,true)||hypot(x-s.projected.mouth.x,y-s.projected.mouth.y)<s.unit*.873)eat(key);
        else s.grab=null;
        start=null;
      });
      b.addEventListener('click',e=>{if(e.detail===0)eat(key)});
      for(const evt of ['pointercancel','lostpointercapture'])b.addEventListener(evt,()=>{s.grab=null;start=null});
    }
  }
  Object.assign(Pond,{play,tick,drawFx,bindGestures,sound,enable,silence,choose,eat,resetGrip,drawFood});
})();
