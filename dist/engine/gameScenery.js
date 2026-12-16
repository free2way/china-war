// 战役沙盘 · 游戏风。沿用沙盘的世界坐标、顶点格式和深度缓冲。
const tau = Math.PI * 2;
const brass = [.98,.76,.36], ink = [.15,.18,.18], tiles = [.24,.31,.32];
const timber = [.52,.30,.15], stone = [.63,.56,.42], plaster = [.94,.81,.58];

function mesh(out) {
  function triangle(a,b,c,color,light) {
    for (const p of [a,b,c]) out.push(...p,...color,light);
  }
  function quad(a,b,c,d,color,light) {
    triangle(a,b,c,color,light);
    triangle(a,c,d,color,light);
  }
  // 两个同心多边形之间的侧面，尖顶和扁顶共用。光向与山体保持一致。
  function tier(x,y,z,base,top,h,color,n=6,angle=0) {
    let a,b;
    for (let i=0; i<=n; i++) {
      const t=angle+tau*i/n, u=Math.cos(t), v=Math.sin(t);
      const c=[x+base*u,y+base*v,z], d=[x+top*u,y+top*v,z+h];
      if (i) {
        const light=.84+.26*Math.cos(t-Math.PI/n+2.35);
        triangle(a,c,d,color,light);
        if(top) triangle(a,d,b,color,light);
      }
      a=c; b=d;
    }
  }
  return {quad,triangle,tier};
}

export function buildGameScenery(engine, locations, out, box, hash, noise) {
  const {quad,triangle,tier}=mesh(out);
  const height=(x,y)=>engine.sampleElevation(x,y);
  const id=engine.battleId;
  const snow=engine.profile.weather==="snow", desert=id==="sinai-1973";
  const industrial=id==="stalingrad-1942", coastal=id==="normandy-1944";
  const east=["chishui-1935","chibi-208","guandu-200","feishui-383"].includes(id);
  const seed=engine.profile.seed;
  const frost=[.87,.90,.94], brick=[.64,.32,.19], slate=[.32,.37,.39];
  function house(x,y,z,w,h,roof) {
    const d=w*.72, e=z+h, ridge=e+w*.58;
    box(x,y,z-.007,e,w*.81,d*.8,plaster);
    box(x,y-d*.81,z,e-.001,w*.21,.0007,timber);
    for(const side of [-1,1]) {
      const a=[x-w,y+side*d,e], b=[x+w,y+side*d,e];
      const c=[x+w*.63,y,ridge], f=[x-w*.63,y,ridge];
      quad(a,b,c,f,roof,side<0?1.19:.76);
      triangle(a,f,[x-w,y,e],roof,1.04);
      triangle(b,c,[x+w,y,e],roof,.65);
      box(x,y+side*d,e-.0015,e,w,.0008,timber);
    }
    box(x,y,ridge-.001,ridge+.0012,w*.73,.0011,stone);
  }
  // 沿桥轴从中心向两岸取样，让桥台落在地面上。
  function bridge(loc,x,y,z) {
    const horizontal=desert || id==="feishui-383";
    const span=coastal || horizontal ? 17 : 24;
    const edge=s=>height(loc.x+(horizontal?s:0),loc.y+(horizontal?0:s));
    const deck=Math.max(z+.009,edge(span),edge(-span))+.005;
    const block=(a,b,bottom,top,w,d,col)=>{
      box(x+(horizontal?a:b),y+(horizontal?b:a),bottom,top,horizontal?w:d,horizontal?d:w,col);
    };
    const half=span*.00293;
    block(0,0,deck-.005,deck,half,.012,east?timber:stone);
    for(const side of [-1,1]) {
      block(0,side*.011,deck,deck+.004,half,.0015,slate);
      for(const k of [-.9,-.35,.35,.9]) {
        block(half*k,side*.009,Math.min(z,edge(span*k))-.006,deck,.004,.0035,slate);
      }
      if(!east) for(let j=0;j<=16;j++){
        const a=j/8-1, h=.024*(1-a*a);
        block(a*half,side*.012,deck+h,deck+h+.004,half/16+.0005,.0018,brick);
        if(j%2===0) block(a*half,side*.012,deck,deck+h+.003,.001,.001,slate);
      }
    }
  }

  function harbor(loc) {
    // 在地点周边查找水深足够的最近泊位，港口、江面与海滩共用。
    let best=null, score=-Infinity;
    for(let i=0;i<16;i++){
      const angle=tau*i/16;
      for(let d=10;d<=58;d+=8) {
        const mx=loc.x+d*Math.cos(angle),my=loc.y+d*Math.sin(angle);
        if(mx<20||mx>860||my<16||my>704) continue;
        const water=engine.profile.sample(mx,my).water;
        const rank=water-d*.006;
        if(water>.52 && rank>score){best=[mx,my];score=rank;}
      }
    }
    if(!best) return;
    const [mx,my]=best,[x,y]=engine.mapToWorldXY(mx,my),z=height(mx,my);
    const w=loc.kind==="beach"?.018:.032;
    box(x,y,z,z+.006,w,.008,timber);
    box(x,y,z+.006,z+.008,w*.93,.007,stone);
    for(const side of [-1,1]){
      triangle([x+w*side,y-.008,z+.006],[x+w*side,y+.008,z+.006],[x+1.29*w*side,y,z+.011],timber,1.3);
    }
    if(east) {
      box(x,y,z+.006,z+.066,.001,.001,timber);
      for(let j=0;j<3;j++){
        const base=z+.017+j*.015;
        quad([x-.017,y,base],[x+.017,y,base],[x+.013,y,base+.014],[x-.014,y,base+.014],plaster,1-j*.07);
      }
    } else {
      box(x-.005,y,z+.007,z+.016,w*.36,.006,slate);
      box(x-.005,y,z+.016,z+.019,w*.28,.006,frost);
      box(x+.004,y,z+.008,z+.027,.002,.002,ink);
    }
  }

  function town(loc,x,y,z) {
    const large=loc.kind==="capital" || loc.kind==="fortress";
    const count=industrial?12:large?8:5;
    for(let j=0;j<count;j++){
      const a=tau*j/count, r=large||industrial?14:10;
      const mx=loc.x+r*Math.cos(a), my=loc.y+r*Math.sin(a);
      if(engine.profile.sample(mx,my).water>.45) continue;
      const [px,py]=engine.mapToWorldXY(mx,my), ground=height(mx,my);
      if(industrial || desert) {
        const roof=ground+(desert?.014:.023)+hash(loc.x,j,seed)*.015;
        box(px,py,ground-.012,roof,.009,.008,desert?plaster:j%2?stone:brick);
        box(px,py,roof,roof+.003,.010,.009,snow?frost:stone);
        if(industrial) for(let k=0;k<3;k++) {
          box(px-.005+k*.005,py-.008,roof-.009,roof-.005,.0015,.0006,ink);
        }
      } else house(px,py,ground,.011,.014,snow?frost:j%2?brick:slate);
    }
    if(industrial) {
      box(x,y,z-.014,z+.024,.022,.015,brick);
      for(const side of [-1,1]) {
        const cx=x+.011*side;
        tier(cx,y,z+.023,.005,.003,.04,brick);
        tier(cx,y,z+.063,.0034,.0034,.005,slate);
      }
    } else if (desert) {
      box(x,y,z-.008,z+.018,.016,.014,plaster);
      tier(x,y,z+.018,.012,.008,.008,stone,10);
      tier(x,y,z+.026,.008,0,.005,stone,10);
    } else if (!snow) {
      box(x,y,z-.012,z+.037,.009,.009,plaster);
      tier(x,y,z+.037,.016,0,.033,slate,4,Math.PI/4);
    } else house(x,y,z,.017,.024,frost);
  }

  for(const loc of locations) {
    const [x,y]=engine.mapToWorldXY(loc.x,loc.y);
    const z=height(loc.x,loc.y);
    const isBridge=loc.kind==="bridge" || (id==="changjin-1950" && loc.kind==="ford");
    if(isBridge) { bridge(loc,x,y,z); continue; }
    if(loc.kind==="port" || (coastal && loc.kind==="beach") || (id==="changjin-1950" && loc.kind==="capital" && loc.y>600)) harbor(loc);
    if(loc.kind==="beach") continue;
    if(loc.kind==="dropzone") {
      // 地面标示与短旗杆，不以城市建筑代替空降场。
      box(x,y,z,z+.002,.024,.004,plaster);
      box(x,y,z,z+.002,.004,.024,plaster);
      box(x-.016,y,z,z+.034,.001,.001,ink);
      triangle([x-.016,y,z+.034],[x+.008,y,z+.028],[x-.016,y,z+.023],brick,1.4);
      continue;
    }
    if(loc.kind==="ford" && id==="chibi-208") {
      for(let k=-2;k<=2;k++) house(x+k*.014,y+.006*(k%2),height(loc.x+k*4.8,loc.y-2*(k%2)),.008,.009,tiles);
      continue;
    }
    if(loc.kind==='ford') {
      // 木栈埠与渡船。沿水道两侧取最近的岸，避免把渡口画成横跨整河的桥。
      let dir=0, best=-1;
      for(let j=0;j<16;j++) {
        const t=tau*j/16;
        const h=height(loc.x+24*Math.cos(t),loc.y-24*Math.sin(t));
        if(h>best){best=h;dir=t;}
      }
      const u=Math.cos(dir),v=Math.sin(dir);
      const p=(a,b,h)=>[x+u*a-v*b,y+v*a+u*b,z+h];
      for(let j=0;j<11;j++) {
        const a=.008+.004*j;
        quad(p(a,-.009,.006),p(a,.009,.006),p(a+.004,.009,.006),p(a+.004,-.009,.006),timber,j%2?1.42:1.15);
        if(j%4===0) for(const side of [-1,1]) {
          const [px,py]=p(a,side*.008,0);
          box(px,py,z-.002,z+.011,.0015,.0015,timber);
        }
      }
      const [bx,by]=p(.044,0,0);
      house(bx,by,z+.005,.012,.010,snow?frost:tiles);
      for(const s of [-1,1]) {
        quad(p(-.003,0,.002),p(.003,0,.002),p(.003,s*.012,.004),p(-.003,s*.012,.004),plaster,.93);
        triangle(p(.003,s*.012,.004),p(-.003,s*.012,.004),p(0,s*.019,.009),timber,1.4);
        quad(p(s*.003,-.012,.003),p(s*.003,.012,.003),p(s*.005,.012,.007),p(s*.005,-.012,.007),timber,1.16);
      }
    } else if(!east) {
      if(loc.kind) town(loc,x,y,z);
    } else if(loc.kind) {
      const w=loc.kind==='capital'?.043:loc.kind==='fortress'?.027:.036;
      box(x,y,z-.023,z+.005,w,w*.81,stone);
      for(const s of [-1,1]) {
        box(x+s*w,y,z-.026,z+.014,.003,w*.83,stone);
        box(x,y+s*w*.8,z-.026,z+.014,w,.003,stone);
        for(const t of [-1,1]) house(x+s*w,y+t*w*.8,z+.013,.010,.009,tiles);
        house(x+s*w*.63,y,z+.006,w*.26,.012,tiles);
      }
      house(x,y,z+.005,w*.58,.023,[.56,.23,.12]);
      house(x,y,z+.035,w*.39,.010,tiles);
      house(x,y-w*.8,z+.012,.014,.010,tiles);
      box(x,y-w*.8-.003,z-.003,z+.013,.006,.001,ink);
    } else {
      for(const s of [-1,1]) house(x+s*.009,y+s*.006,height(loc.x+s*3,loc.y-s*2),.009,.009,tiles);
    }
  }
  // 按林地噪声聚类，固定种子。地形换镜头或切回合时不重建。
  const patches=desert?175:industrial?215:east?760:560;
  for(let i=0;i<patches;i++){
    const a=15+850*hash(i,1,seed), b=15+690*hash(i,2,seed);
    if(desert && a>375) continue;
    const density=noise(a*.019,b*.019,987);
    if(density<.35) continue;
    for(let j=0;j<4+7*density;j++){
      const k=i*16+j, mx=a+26*(hash(k,3,44)-.5), my=b+26*(hash(k,4,44)-.5);
      const cell=engine.profile.sample(mx,my);
      if(cell.water>.01 || cell.road>.08 || cell.h<.12 || cell.h>.88) continue;
      if(locations.some(l=>(l.x-mx)**2+(l.y-my)**2<(l.kind?22:9)**2)) continue;
      const [x,y]=engine.mapToWorldXY(mx,my), z=height(mx,my);
      const r=.005+.008*hash(k,9,65), t=hash(k,6,9);
      if (snow) {
        tier(x,y,z-r*.72,r*1.03,0,r*2.7,[.13,.26,.25],6,t);
        tier(x,y,z+r*.61,r*.89,0,r*2.45,frost,6,t);
        continue;
      }
      if (desert) {
        tier(x,y,z-.005,.002,.001,.026,timber,5);
        tier(x,y,z+.018,.009,0,.011,[.27,.39,.16],6,t);
        continue;
      }
      const col=[.09+t*.19,.21+t*.18,.12-t*.045];
      tier(x,y,z-r*.9,r*.49,r*1.04,r*1.6,col,5,t);
      const light=col.map((c,i)=>c*(i===0?1.46:1.22));
      if(j%3===0) tier(x,y,z+r*.7,r*1.04,0,r*2.35,light,5,t);
      else {
        tier(x,y,z+r*.7,r*1.04,r*.69,r*.74,light,5,t);
        tier(x,y,z+r*1.44,r*.69,0,r*.39,light.map(c=>c*1.22),5,t);
      }
    }
  }
}

// 每方只上传一次。部队移动只更新世界位置，旗面的摆动由顶点着色器完成。
export function buildCompany(red) {
  const out=[], {tier,quad,triangle}=mesh(out);
  const cloth=red?[.90,.12,.064]:[.12,.51,.94];
  const uniform=red?[.64,.21,.12]:[.20,.36,.53];
  tier(0,0,-.013,.028,.028,.017,ink,20);
  tier(0,0,.004,.028,.026,.004,brass,20);
  tier(0,0,.008,.026,0,.0001,uniform,20);
  for(const [x,y] of [[-.016,-.009],[0,-.014],[.016,-.009],[-.009,.008],[.009,.008]]) {
    for(const s of [-1,1]) tier(x+s*.0025,y,.008,.002,.0024,.008,ink,4);
    tier(x,y,.016,.0058,.0043,.009,uniform);
    tier(x,y,.025,.0042,.0038,.006,[.92,.68,.43]);
    tier(x,y,.031,.0055,.004,.003,cloth);
    tier(x,y,.034,.004,0,.0008,cloth);
  }
  tier(0,.01,.008,.0016,.0012,.068,brass,6);
  tier(0,.01,.076,.003,0,.005,brass);
  for(let j=0;j<6;j++){
    const f=j/6, g=(j+1)/6;
    const p=(t,z)=>[.044*t,.01+.004*Math.sin(6*t),z-.004*t];
    quad(p(f,.048),p(g,.048),p(g,.073),p(f,.073),cloth,.92+.16*Math.cos(j));
    quad(p(f,.072),p(g,.072),p(g,.074),p(f,.074),brass,1);
  }
  triangle([.044,.009,.048],[.054,.01,.044],[.044,.009,.058],cloth,.94);
  return new Float32Array(out);
}

// 高优先级标注先落位，按与锚点的距离寻找空位，避免静止时的迭代抖动。
export function placeCompanies(units, places, markers, width, panelBottom) {
  const blocked = markers.map(p=>({x:p.x,y:p.y,w:23,h:25}));
  for (const {p,ox,oy,el} of places) {
    if (p.visible && el.classList.contains("is-major"))
      blocked.push({x:p.sx+ox,y:p.sy+oy-10,w:32,h:12});
  }
  for(const {p} of units) {
    if(p.visible) blocked.push({x:p.sx,y:p.sy+17,w:15,h:13});
  }
  units.sort((a,b)=>Number(b.u.focused)-Number(a.u.focused));
  for (const item of units) {
    const {p,u}=item;
    if(!p.visible) continue;
    const w=u.labelWidth;
    const x0=p.sx, y0=p.sy-15;
    let best=Infinity;
    for(const dy of [0,-27,-54,27,54]) {
      for(const dx of [0,-37,37,-72,72]) {
        const x=Math.min(width-w-4,Math.max(w+4,x0+dx)), y=y0+dy;
        let score=(x-x0)**2+dy**2;
        if (p.sy>panelBottom-20 && y<panelBottom+15) score+=50000;
        for (const b of blocked) {
          score+=Math.max(0,b.w+w-Math.abs(x-b.x))*Math.max(0,b.h+14-Math.abs(y-b.y))*48;
        }
        if(score<best){
          item.ox=x-x0;
          item.oy=dy;
          best=score;
        }
      }
    }
    blocked.push({x:x0+item.ox,y:y0+item.oy,w,h:13});
    const line=u.leader, len=Math.hypot(item.ox,item.oy-13);
    line.style.height=Math.max(0,len-4)+'px';
    line.style.transform='rotate('+Math.atan2(item.ox,13-item.oy)+'rad)';
  }
}
