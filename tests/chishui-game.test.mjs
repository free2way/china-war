import test from 'node:test';
import assert from 'node:assert/strict';
import battle from '../dist/data/chishui-1935.js';
import { turnPath, positionAt, valleyCamera, comparePath } from '../dist/data/chishuiMovement.js';
import { Terrain3DEngine } from '../dist/engine/terrain3d.js';

test('16 幕的棋子坐标连续，双方都有调动，首渡经过土城、元厚', () => {
  const last = new Map(), sides = new Set();
  for (const [phase, data] of battle.phases.entries()) {
    for (let turn=0;turn<4;turn++) {
      const cam=valleyCamera(phase,turn);
      assert.ok(Object.values(cam).every(Number.isFinite));
      for (const unit of data.formations) {
        const path=turnPath(unit.id,phase,turn);
        assert.ok(path?.length,unit.id);
        if (last.has(unit.id)) assert.deepEqual(positionAt(path,0),last.get(unit.id));
        if (path.length>1) sides.add(unit.side);
        for (let step=0;step<=20;step++) {
          const [x,y]=positionAt(path,step/20);
          assert.ok(x>=0 && x<=880 && y>=0 && y<=720);
        }
        last.set(unit.id,positionAt(path,1));
      }
    }
  }
  assert.equal(sides.size,2);
  assert.deepEqual(turnPath('red-1',0,2)[1],[282,272]);
  assert.deepEqual(turnPath('red-command',0,2)[1],[300,292]);
});

test('三渡与四渡对照保持镜头，对照点绑定前后棋子位置',()=>{
  for (let f=11;f<=13;f++) assert.deepEqual(valleyCamera(Math.floor(f/4),f%4),valleyCamera(2,2));
  for (const id of ['central-zhou','yunnan']) {
    const next=comparePath(id,2,3,true);
    assert.deepEqual(next.end,turnPath(id,3,0).at(-1));
    assert.deepEqual(next.start,comparePath(id,3,1,false).start);
  }
});

test('沙盘网格索引、全部渡口、水面和模型缓冲区均有效，切换画风恢复旧网格',()=>{
  const engine=new Terrain3DEngine(null);
  engine.ready=true;
  // 仅测试 CPU 几何生成。真实着色器和交互在浏览器验证。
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
  engine.setRenderStyle('game');
  engine.loadBattle(battle);
  assert.equal(engine.heightGrid.length,62376);
  for(const loc of battle.mapConfig.locations.filter(l=>l.kind==='ford')){
    assert.ok(engine.profile.sample(loc.x,loc.y).water>.9,loc.name);
    assert.ok(engine.sampleElevation(loc.x,loc.y)<.02,loc.name);
  }
  engine.buildFortresses(battle.mapConfig.locations);
  assert.ok(engine.fortBuf.count>10000);
  for(const side of ['red','blue']) assert.equal(engine.companies[side].count%3,0);
  engine.setRenderStyle('civ5');
  engine.loadBattle(battle);
  assert.equal(engine.heightGrid.length,176*144);
});
