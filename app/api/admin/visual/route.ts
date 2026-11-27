import { NextRequest, NextResponse } from 'next/server';
import { editorialCaseLayout } from '@/lib/case-layout';
import { paletteCSS } from '@/lib/public-palette';
import { load } from 'cheerio';
import { cmsAccess, cmsError } from '@/lib/cms-http';
import { getSiteDocument, renderHomepage } from '@/lib/db/site';
import { getWorksDocument } from '@/lib/db/works';
import { writeCMS, CMSConflict } from '@/lib/db/cms';
import { cleanVisualLayout } from '@/lib/visual-layout';
import { SiteSchema, siteFields } from '@/lib/site';
import { WorksDraftSchema } from '@/lib/works';
import { sitePublicationSummary } from '@/lib/publication-review';
import { z } from 'zod';
import { publishOneWork } from '@/lib/work-publication';
import { workPublicationCopy } from '@/lib/admin-copy';
import { summarizeSite, summarizeWorks } from '@/lib/publish-summary';
export const dynamic='force-dynamic';
const targetSchema=z.string().regex(/^(home|[a-zA-Z0-9_-]{1,100})$/);
export async function GET(request:NextRequest){
  const denied=await cmsAccess();if(denied)return denied;
  try{
    const target=targetSchema.parse(request.nextUrl.searchParams.get('target'));
    if(target==='home'){
      const [doc,works]=await Promise.all([getSiteDocument(),getWorksDocument()]);
      const rendered=await renderHomepage(doc.draft,works.draft.items.filter(item=>item.published&&item.caseStudy).flatMap(item=>[item.caseStudy!.slug,...(item.aliases||[])]),works.draft.items);
      const layout=doc.draft.layout?cleanVisualLayout({html:load(rendered)('body').html()||'',css:doc.draft.layout.css}):undefined;
      return NextResponse.json({publishSummary:summarizeSite(doc.draft,doc.published),publicationSections:sitePublicationSummary(doc.draft,doc.published),unpublished:JSON.stringify(doc.draft)!==JSON.stringify(doc.published),revision:doc.revision,paletteCss:paletteCSS(doc.draft.palette),layout,seedHtml:layout?undefined:rendered,title:'Homepage',seedUrl:'/api/admin/preview/site',previewUrl:'/api/admin/preview/site'}, {headers:{'Cache-Control':'no-store'}});
    }
    const [doc,paletteCss]=await Promise.all([getWorksDocument(),getSiteDocument().then(site=>paletteCSS(site.draft.palette)).catch(()=>'')]),item=doc.draft.items.find(item=>item.id===target);
    if(!item?.caseStudy)return NextResponse.json({error:'Studi kasus tidak ditemukan.'},{status:404});
    return NextResponse.json({publishSummary:{...summarizeWorks([item],doc.published.items.filter(value=>value.id===target)),scope:'Berlaku hanya untuk studi kasus ini.'},publicationCopy:workPublicationCopy(item,doc.published.items.find(value=>value.id===target)),unpublished:JSON.stringify(item)!==JSON.stringify(doc.published.items.find(value=>value.id===target)),revision:doc.revision,paletteCss,layout:item.caseStudy.layout?editorialCaseLayout(cleanVisualLayout(item.caseStudy.layout),item.caseStudy):undefined,title:item.title,seedUrl:`/admintgadink/preview/${target}`,previewUrl:`/admintgadink/preview/${target}`},{headers:{'Cache-Control':'no-store'}});
  }catch(error){return cmsError(error);}
}
export async function PUT(request:NextRequest){
  const denied=await cmsAccess(request);if(denied)return denied;
  try{
    const body=await request.json();
    const {target,revision,action}=z.object({target:targetSchema,revision:z.number().int().min(0),action:z.enum(['save','publish'])}).parse(body);
    const layout=cleanVisualLayout(body.layout);
    if(!layout.html.trim())return NextResponse.json({error:'Halaman kosong. Tambahkan section sebelum menyimpan.'},{status:400});
    if(target==='home'){
      const doc=await getSiteDocument();if(doc.revision!==revision)throw new CMSConflict();
      const values={...doc.draft.values},$=load(layout.html);
      for(const field of siteFields){
        const el=$(field.selector).first();if(!el.length||field.attribute==='content')continue;
        if(field.attribute)values[field.key]=el.attr(field.attribute)||'';
        else {const copy=el.clone();copy.find('br').replaceWith('\n');values[field.key]=copy.text().trim();if(field.key==='footerName')values[field.key]=values[field.key].replace(/^©\s*\d{4}\s*/,'');}
      }
      const draft=SiteSchema.parse({...doc.draft,values,layout});
      const saved=await writeCMS('site',doc,draft,action==='publish'?draft:doc.published);
      return NextResponse.json({publishSummary:summarizeSite(saved.draft,saved.published),publicationSections:sitePublicationSummary(saved.draft,saved.published),unpublished:JSON.stringify(saved.draft)!==JSON.stringify(saved.published),revision:saved.revision,layout:saved.draft.layout});
    }
    const doc=await getWorksDocument();if(doc.revision!==revision)throw new CMSConflict();
    const current=doc.draft.items.find(item=>item.id===target);if(!current?.caseStudy)return NextResponse.json({error:'Studi kasus tidak ditemukan.'},{status:404});
    const $=load(layout.html),title=$('h1').first().text().trim(),description=$('.case-intro p').first().text().trim();
    const overview=$('.case-summary-step p');
    const summary=overview.length===3?{problem:overview.eq(0).text(),solution:overview.eq(1).text(),impact:overview.eq(2).text()}:{};
    const actions=$('.case-app-actions');
    const appLinks=actions.find('a').toArray().map(element=>({label:$(element).text().trim(),url:$(element).attr('href')||''}));
    const linkPatch=actions.length?{appLinks,appUrl:appLinks[0]?.url||''}:{};
    if($('[data-cms-motion-slot]').length){const source=load(layout.html,null,false);source('[data-cms-motion-slot]').empty();layout.html=source.html();}
    const items=doc.draft.items.map(item=>item.id===target?{...item,...(title?{title}:{}),...(description?{description}:{}),caseStudy:{...item.caseStudy!,...summary,...linkPatch,layout}}:item);
    const draft=WorksDraftSchema.parse({items});
    let published=doc.published;
    if(action==='publish'){
      const item=draft.items.find(item=>item.id===target)!;
      const previous=doc.published.items.find(value=>value.id===target);
      if(previous?.caseStudy&&previous.caseStudy.slug!==item.caseStudy!.slug)item.aliases=[...new Set([...(item.aliases||[]),previous.caseStudy.slug])];
      published=publishOneWork(draft.items,doc.published.items,target);
    }
    const saved=await writeCMS('works',doc,draft,published);
    const updated=saved.draft.items.find(item=>item.id===target)!;
    return NextResponse.json({publishSummary:{...summarizeWorks([updated],saved.published.items.filter(value=>value.id===target)),scope:'Berlaku hanya untuk studi kasus ini.'},publicationCopy:workPublicationCopy(updated,saved.published.items.find(value=>value.id===target)),unpublished:JSON.stringify(updated)!==JSON.stringify(saved.published.items.find(value=>value.id===target)),revision:saved.revision,layout:updated.caseStudy!.layout,title:updated.title});
  }catch(error){return cmsError(error);}
}
