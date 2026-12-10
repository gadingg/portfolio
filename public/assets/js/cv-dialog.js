(()=>{
  if(!window.HTMLDialogElement?.prototype.showModal || document.body.dataset.cmsPreview)return;
  const dialog=document.createElement('dialog');
  dialog.className='cv-dialog';
  dialog.setAttribute('aria-labelledby','cv-dialog-title');
  dialog.innerHTML='<header class="cv-dialog-header"><h2 id="cv-dialog-title">Curriculum Vitae</h2><div class="cv-dialog-actions"><a class="cv-dialog-open" href="/cv" data-cv-direct>Open full page <svg class="icon" aria-hidden="true"><use href="/assets/icons/lucide.svg#arrow-up-right"></use></svg></a><button class="work-dialog-close" type="button" aria-label="Close CV"><svg class="icon" aria-hidden="true"><use href="/assets/icons/lucide.svg#x"></use></svg></button></div></header>';
  const close=dialog.querySelector('button');
  let trigger,frame;
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{
    frame?.remove();
    frame=null;
    trigger?.focus({preventScroll:true});
  });
  document.addEventListener('click',event=>{
    const link=event.target.closest?.('a[href]');
    if(event.defaultPrevented||!link||link.hasAttribute('data-cv-direct')||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    let url;
    try{url=new URL(link.href,location.href);}catch{return;}
    if(url.origin!==location.origin||url.pathname!=='/cv'||url.searchParams.has('preview'))return;
    event.preventDefault();
    if(dialog.open)return;
    trigger=link;
    const directHref=url.href;
    url.searchParams.set('dialog','1');
    dialog.querySelector('.cv-dialog-status')?.remove();
    const status=document.createElement('div');
    status.className='cv-dialog-status';
    status.innerHTML='<p role="status">Loading CV…</p>';
    const fallbackLink=document.createElement('a');
    fallbackLink.className='button button-outline';
    fallbackLink.href=directHref;
    fallbackLink.textContent='Open CV directly';
    frame=document.createElement('iframe');
    frame.title='Curriculum vitae';
    frame.hidden=true;
    frame.src=url.href;
    let settled=false;
    const failTimer=setTimeout(()=>{
      if(settled)return;
      status.replaceChildren();
      const msg=document.createElement('p');
      msg.setAttribute('role','status');
      msg.textContent='CV preview is taking longer than expected.';
      status.append(msg,fallbackLink);
    },8000);
    frame.addEventListener('load',()=>{
      settled=true;
      clearTimeout(failTimer);
      status.remove();
      if(frame)frame.hidden=false;
      frame?.contentDocument?.addEventListener('keydown',event=>{
        if(event.key==='Escape'&&dialog.open){event.preventDefault();dialog.close();}
      });
    });
    frame.addEventListener('error',()=>{
      settled=true;
      clearTimeout(failTimer);
      frame?.remove();
      frame=null;
      status.replaceChildren();
      const msg=document.createElement('p');
      msg.setAttribute('role','alert');
      msg.textContent='Unable to load CV preview here.';
      status.append(msg,fallbackLink);
    });
    dialog.append(status,frame);
    if(!dialog.isConnected)document.body.append(dialog);
    dialog.showModal();
    close.focus();
  });
})();
