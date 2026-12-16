import test from 'node:test';
import assert from 'node:assert/strict';
import { loadBattle, battleRegistry } from '../dist/data/battles.js';
import { campaignCamera, campaignPath, campaignCompare, sceneUnits } from '../dist/data/campaignMovement.js';
import { positionAt } from '../dist/data/chishuiMovement.js';
import { TURN_SCRIPTS } from '../dist/data/turnScripts.js';
import { EVENT_META } from '../dist/data/eventMeta.js';
import { Terrain3DEngine } from '../dist/engine/terrain3d.js';

const battles = battleRegistry.filter(entry=>entry.status==='available');
assert.equal(battles.length,9);

for(const {id} of battles) {
  const battle = await loadBattle(id);
  test(id+' · 每幕的剧本、棋子、视角与移动连续性',()=>{
    const last=new Map(), sides=new Set();
    let sceneCount=0;
    for(const [phaseIndex,phase] of battle.phases.entries()){
      const turns=TURN_SCRIPTS[id][phase.id];
      for(const [i,turn] of turns.entries()){
        const units=sceneUnits(battle,phaseIndex,turn);
        for (const key of turn.focusUnits) assert.ok(units.has(key),key);
        const camera=campaignCamera(id,phaseIndex,i);
        assert.ok(camera && Object.values(camera).every(Number.isFinite));
        const meta=EVENT_META[id+':'+phase.id+':'+i];
        for(const key of meta?.compareUnits||[]){
          if(typeof key==='string') assert.ok(campaignCompare(id,key,phaseIndex,i,meta.compareToNextPhase),key);
        }
        let moving=false;
        const anchors=[];
        for(const u of units.values()){
          const path=campaignPath(id,u.id,phaseIndex,i);
          assert.ok(path?.length,u.id+' missing in '+phase.id);
          const prev=last.get(u.id);
          if(prev?.scene===sceneCount-1) assert.deepEqual(prev.pos,path[0],u.id);
          for(let step=0;step<=20;step++){
            const [x,y]=positionAt(path,step/20);
            assert.ok(x>=0 && x<=880 && y>=0 && y<=720);
          }
          if(path.length>1){
            sides.add(u.side);
            moving=true;
          }
          const end=positionAt(path,1);
          if(id!=="chishui-1935") for(const [x,y] of anchors)
            assert.ok(Math.hypot(x-end[0],y-end[1])>=20,u.id+" overlaps another piece");
          anchors.push(end);
          last.set(u.id,{scene:sceneCount,pos:end});
        }
        assert.ok(moving,phase.id+' #'+(i+1));
        sceneCount++;
      }
    }
    assert.equal(sceneCount,16);
    assert.deepEqual(sides,new Set(['red','blue']));
  });

  test(id+' · 游戏风地形和地景几何，画风切换与环境粒子',()=>{
    const engine=new Terrain3DEngine(null);
    engine.ready=true;
    engine.gl={
      createBuffer(){return {};}, bindBuffer(){}, deleteBuffer(){},
      bufferData(target, arr) {
        assert.ok(arr.length>0 && arr.every(Number.isFinite));
        if(arr instanceof Uint16Array) {
          const size=engine.gridX*engine.gridY;
          assert.ok(size<=65535 && arr.every(i=>i<size));
          assert.ok(arr.includes(size-1));
        }
      }
    };
    for(const style of ['game','civ5']){
      engine.setRenderStyle(style);
      engine.loadBattle(battle);
      assert.equal(engine.heightGrid.length,style==='game'?62376:25344);
      engine.buildFortresses(battle.mapConfig.locations);
      assert.ok(engine.fortBuf?.count>0);
      if(style==='game'){
        engine.setParticles([{x:325,y:330,type:'clash'}]);
        assert.equal(engine.ambientParticleCount,engine.profile.weather==='snow'?180:0);
        assert.ok(engine.particleCount>engine.ambientParticleCount);
        for(const side of ['red','blue']) assert.ok(engine.companies[side].count>0);
      }
    }
  });
}
