const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {runtime}=require('./cms-script-runtime.cjs'),run=runtime();
const {caseMoment,splitAround,shuffled,participants,teams,clock}=run('lib/case-moment.ts');
const {caseTour,cameraTransform}=run('lib/case-story.ts');
const block=(id,block_type,content_json)=>({id,block_type,content_json});
const story=(heading,url)=>[
  block('a','heading',{text:'Opening'}),block('b','paragraph',{text:'Awal'}),
  block('h','heading',{text:heading}),block('p','paragraph',{text:'Isi bab'}),
  ...(url?[block('i','image',{url})]:[]),block('z','heading',{text:'Ending'}),
];

test('each moment takes its published chapter and falls back when the chapter is renamed',()=>{
  for(const [slug,heading] of [['twibbon','Framing the shot'],['mockup-studio','One design, eight colors'],['spin','Make room for four teams.'],['sporty','Two phones. One match.']]){
    assert.equal(caseMoment({slug,blocks:story(heading)}).body,'Isi bab');
    assert.equal(caseMoment({slug,blocks:story('Renamed')}),null);
  }
  assert.equal(caseMoment({slug:'constructor',blocks:story('Framing the shot')}),null);
});

test('only the known still image is replaced',()=>{
  const used=url=>caseMoment({slug:'twibbon',blocks:story('Framing the shot',url)}).usedBlocks.includes('i');
  assert.equal(used('https://cdn.test/works/twibbon/abc-detail.webp'),true);
  assert.equal(used('https://cdn.test/works/owner-photo.webp'),false);
});

test('the story keeps its order and loses no block around the moment',()=>{
  const blocks=story('Two phones. One match.','/flow.webp'),moment=caseMoment({slug:'sporty',blocks});
  assert.deepEqual(splitAround(blocks,moment).map(part=>part.map(({id})=>id)),[['a','b'],['i','z']]);
  assert.deepEqual(splitAround(blocks,null),[blocks,[]]);
});

test('a draw keeps every participant once and the teams even',()=>{
  const drawn=shuffled(participants);
  assert.deepEqual([...drawn].sort(),[...participants].sort());
  assert.equal(participants.length%teams.length,0);
  assert.notDeepEqual(shuffled(participants,()=>0),participants);
});

test('the match clock reads as minutes and seconds',()=>{
  assert.deepEqual([420,61,0].map(clock),['07:00','01:01','00:00']);
});

test('the PROGRAM MBG tour covers four chapters without showing the image edge',()=>{
  const blocks=['Agent activity and rewards','Points and program rules','Point history','Activity entry for admins'].flatMap((text,i)=>[block(`h${i}`,'heading',{text}),block(`p${i}`,'paragraph',{text})]);
  const tour=caseTour({slug:'mbg',blocks});
  assert.equal(tour.steps.length,4);
  assert.equal(tour.replacesVideo,false);
  for(const {wide,close} of tour.steps)for(const camera of [wide,close]){
    const {xPercent,yPercent,scale}=cameraTransform(camera);
    for(const offset of [xPercent,yPercent])assert.ok(offset<=0&&offset>=(1-scale)*100-.01);
  }
  assert.equal(caseTour({slug:'mbg',blocks:blocks.slice(2)}),null);
});

test('every image used by the demos ships with the site',()=>{
  const source=fs.readFileSync('components/public/study-case/CaseMoment.tsx','utf8');
  for(const id of [...source.matchAll(/\['([a-z-]+)', '[^']+', '#/g)].map(match=>match[1]))assert.ok(fs.existsSync(`public/assets/work/mockup-colors/${id}.webp`),id);
  for(const file of ['frame','portrait'])assert.ok(fs.existsSync(`public/assets/work/twibbon/${file}.webp`));
});
