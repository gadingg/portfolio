const test=require('node:test'),assert=require('node:assert/strict'),{load}=require('cheerio');
const {runtime}=require('./cms-script-runtime.cjs'),run=runtime();
const {caseOutcomes,caseTour,cameraTransform,withoutRepeatedHeading}=run('lib/case-story.ts');
const block=(id,block_type,content_json)=>({id,block_type,content_json});
const result='Pengelolaan budget Meta Ads IDR 20M turut berkontribusi pada 3 property closings dan IDR 118M gross commission. Hasil ini merupakan kontribusi bersama proses marketing dan penanganan leads, bukan revenue yang dihasilkan iklan sendirian.';
const blocks=[
  block('r-h','heading',{text:'Campaign results'}),block('r-p','paragraph',{text:result}),
  ...['Manual reporting in Figma','Campaign records','Campaign and agent performance','AI-assisted campaign review'].flatMap((text,i)=>[block(`h${i}`,'heading',{text}),block(`p${i}`,'paragraph',{text:`Cerita ${i}`})]),
];

test('Meta Ads figures keep their shared-contribution note and disappear when the copy changes',()=>{
  const outcomes=caseOutcomes({slug:'metaads',blocks});
  assert.equal(outcomes.lead.amount,118);
  assert.deepEqual(outcomes.supporting.map(({amount})=>amount),[3,20]);
  assert.match(outcomes.note,/^Hasil ini merupakan kontribusi bersama/);
  assert.deepEqual(outcomes.usedBlocks,['r-h','r-p']);
  const edited=text=>caseOutcomes({slug:'metaads',blocks:[block('r-h','heading',{text:'Campaign results'}),block('r-p','paragraph',{text})]});
  assert.equal(edited(result.replace('118M','130M')),null);
  assert.equal(edited(result.split('. ')[0]+'.'),null);
  assert.equal(caseOutcomes({slug:'metaads',blocks:[...blocks,block('m','metrics',{items:[]})]}),null);
});

test('Twibbon count is read from the published result',()=>{
  assert.equal(caseOutcomes({slug:'twibbon',impact:'Peserta membuat 140 twibbon. Ramai dibagikan.',blocks:[]}).lead.amount,140);
  assert.equal(caseOutcomes({slug:'twibbon',impact:'Ramai dibagikan.',blocks:[]}),null);
  assert.equal(caseOutcomes({slug:'mbg',blocks}),null);
});

test('the tour uses published copy and falls back when a chapter is renamed',()=>{
  const image=block('img','image',{url:'/assets/work/meta-report-macbooks.webp'}),own=block('own','image',{url:'/api/media/owner.webp'});
  const withImages=[...blocks.slice(0,6),image,...blocks.slice(6,8),own,...blocks.slice(8)];
  const tour=caseTour({slug:'metaads',blocks:withImages});
  assert.deepEqual(tour.steps.map(({body})=>body),['Cerita 0','Cerita 1','Cerita 2','Cerita 3']);
  assert.equal(tour.usedBlocks.includes('img'),true);
  assert.equal(tour.usedBlocks.includes('own'),false);
  assert.equal(caseTour({slug:'metaads',blocks:blocks.map(item=>item.id==='h1'?block('h1','heading',{text:'Renamed'}):item)}),null);
  assert.equal(caseTour({slug:'listinghub',blocks}),null);
});

test('camera moves never expose the edge of the image',()=>{
  for(const step of caseTour({slug:'metaads',blocks}).steps)for(const camera of [step.wide,step.close]){
    const {xPercent,yPercent,scale}=cameraTransform(camera);
    for(const offset of [xPercent,yPercent]){assert.ok(offset<=0);assert.ok(offset>=(1-scale)*100-.01);}
  }
});

test('a chapter heading already shown above the walkthrough is not repeated',()=>{
  assert.equal(withoutRepeatedHeading(blocks,'campaign  results')[0].id,'r-p');
  assert.equal(withoutRepeatedHeading(blocks,'Another title').length,blocks.length);
  assert.equal(withoutRepeatedHeading(blocks).length,blocks.length);
});

test('saved layouts gain navigation and heading order on public pages only',()=>{
  const {editorialCaseLayout}=run('lib/case-layout.ts');
  const layout={html:'<main><header class="case-intro"><h1>App</h1></header><figure class="case-cover-art"><img src="/cover.webp"></figure></main>',css:''},summary={problem:'P',solution:'S',impact:'I'};
  const page=load(editorialCaseLayout(layout,summary,true).html);
  assert.equal(page('.case-back').attr('href'),'/#work');
  assert.equal(page('.case-summary-step>h3').length,3);
  assert.equal(load(editorialCaseLayout(layout,summary).html)('.case-back').length,0);
});
