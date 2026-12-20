import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source=await readFile(new URL('../src/lib/dinosaurs/roaming.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext}});
const {createRoamingArea,headingDelta}=await import(`data:text/javascript;base64,${Buffer.from(compiled.outputText).toString('base64')}`);
const area={width:1800,height:1000,bodyWidth:320,bodyHeight:200,padding:16,obstacles:[{x:600,y:250,width:650,height:400}]};

test('walking routes use the available stage while keeping the full body away from content',()=>{
 const stage=createRoamingArea(area,()=>0.99);
 let point=stage.place({x:1600,y:500});
 assert.ok(point);
 let traveled=0;
 for(let trip=0;trip<8;trip++){
  const route=stage.route(point);
  assert.ok(route.length>0);
  for(const destination of route){
   for(let sample=0;sample<=100;sample++){
    const t=sample/100;
    const x=point.x+(destination.x-point.x)*t,y=point.y+(destination.y-point.y)*t;
    assert.ok(x-area.bodyWidth/2>=area.padding-0.0001);
    assert.ok(x+area.bodyWidth/2<=area.width-area.padding+0.0001);
    assert.ok(y-area.bodyHeight/2>=area.padding-0.0001);
    assert.ok(y+area.bodyHeight/2<=area.height-area.padding+0.0001);
    for(const obstacle of area.obstacles)assert.ok(x+area.bodyWidth/2<obstacle.x||x-area.bodyWidth/2>obstacle.x+obstacle.width||y+area.bodyHeight/2<obstacle.y||y-area.bodyHeight/2>obstacle.y+obstacle.height);
   }
   assert.equal(destination.y,point.y,'Walks follow a horizontal ground line');
   traveled+=Math.hypot(destination.x-point.x,destination.y-point.y);
   point=destination;
  }
 }
 assert.ok(traveled>area.width*2,'The creature should travel across the stage, not oscillate in place');
});

test('a lap visits one edge, the opposite edge and comes back to the centre',()=>{
 const lane={width:1800,height:300,bodyWidth:400,bodyHeight:200,padding:16,obstacles:[]};
 const sides=new Set();
 for(const toss of [0.2,0.8]){
  const stage=createRoamingArea(lane,()=>toss);
  const start=stage.place({x:900,y:250});
  assert.ok(Math.abs(start.x-900)<15,`appears centred: ${start.x}`);
  const lap=stage.route(start);
  assert.equal(lap.length,3);
  const [first,second,last]=lap;
  const minX=lane.bodyWidth/2+lane.padding,maxX=lane.width-minX;
  assert.ok([minX,maxX].some(x=>Math.abs(first.x-x)<1),'first leg reaches an edge');
  assert.ok(Math.abs(second.x-(minX+maxX-first.x))<1,'second leg crosses to the opposite edge');
  assert.ok(Math.abs(last.x-start.x)<1,'and it returns to where it appeared');
  sides.add(first.x>start.x?'right':'left');
 }
 assert.equal(sides.size,2,'the coin toss picks either side');
});

test('routes cannot pass through a thin obstacle between grid nodes',()=>{
 const stage=createRoamingArea({...area,obstacles:[{x:895,y:0,width:3,height:1000}]},()=>0.9);
 const point=stage.place({x:1500,y:500});
 assert.ok(point);
 assert.ok(stage.route(point).every(destination=>destination.x>1058));
 assert.equal(stage.canTravel({x:500,y:500},{x:1500,y:500}),false);
});

test('a fully occupied or undersized stage has no invalid fallback route',()=>{
 for(const settings of [{...area,obstacles:[{x:0,y:0,width:1800,height:1000}]},{...area,width:100,height:100}]){
  const stage=createRoamingArea(settings);
  assert.equal(stage.place({x:50,y:50}),null);
  assert.deepEqual(stage.route({x:50,y:50}),[]);
 }
});

test('a valid pose in a narrow lane exposes too little travel for a walking lap',()=>{
 const stage=createRoamingArea({width:360,height:240,bodyWidth:320,bodyHeight:180,padding:16,obstacles:[]});
 const point=stage.place({x:180,y:120});
 assert.ok(point);
 assert.equal(stage.travelSpan(point),8);
 const wide=createRoamingArea({width:800,height:240,bodyWidth:320,bodyHeight:180,padding:16,obstacles:[]});
 assert.equal(wide.travelSpan(wide.place({x:400,y:120})),448);
 const occupied=createRoamingArea({...area,obstacles:[{x:0,y:0,width:1800,height:1000}]});
 assert.equal(occupied.travelSpan({x:400,y:120}),0);
});

test('the ground line favors a long free row near the preferred point',()=>{
 const stage=createRoamingArea(area,()=>0.5);
 const point=stage.place({x:1600,y:500});
 // The row at y=500 is cut by the obstacle; a full-width row is preferred.
 assert.ok(point.y<250-100||point.y>650+100,`${point.y}`);
});

test('the hero can prefer a free ground line beside its introduction without crossing it',()=>{
 const hero={width:1440,height:720,bodyWidth:500,bodyHeight:280,padding:16,groundPreference:3,obstacles:[{x:296,y:80,width:400,height:500}]};
 const stage=createRoamingArea(hero,()=>0.5);
 const point=stage.place({x:1100,y:300});
 assert.ok(point);
 assert.ok(Math.abs(point.y-300)<30,'the resident stays beside the introduction');
 const lap=stage.route(point);
 assert.ok(lap.length>0);
 let previous=point;
 for(const destination of lap){assert.ok(stage.canTravel(previous,destination));previous=destination;}
});

test('turn deltas take the shortest way around',()=>{
 assert.equal(headingDelta(150,-150),60);
 assert.equal(headingDelta(-60,60),120);
 assert.equal(headingDelta(30,-30),-60);
});

test('from the centre of a lane the first walk goes left or right with equal odds',()=>{
 const lane={width:1800,height:300,bodyWidth:400,bodyHeight:200,padding:16,obstacles:[]};
 // Off-centre on purpose: the side with more room must not be favoured.
 let seed=7;
 const random=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
 let rightward=0;
 const runs=2000;
 for(let run=0;run<runs;run++){
  const stage=createRoamingArea(lane,random);
  const start=stage.place({x:lane.width*0.4,y:250});
  const [destination]=stage.route(start);
  assert.ok(destination);
  if(destination.x>start.x)rightward++;
 }
 assert.ok(Math.abs(rightward/runs-0.5)<0.05,`${rightward}/${runs}`);
});
