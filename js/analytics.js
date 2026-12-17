(()=>{
  const $=id=>document.getElementById(id);
  function readTasks(){
    try{
      const data=window.PRSMART?.getTasks?.() ?? JSON.parse(localStorage.getItem('prSmartTasks')||'[]');
      return Array.isArray(data)?data:[];
    }catch{return [];}
  }
  function draw(){
    const tasks=readTasks();
    const total=tasks.length;
    const completed=tasks.filter(t=>t.done===true).length;
    const pending=total-completed;
    const percent=total?Math.round(completed/total*100):0;

    if($('progressText'))$('progressText').textContent=percent+'%';
    if($('progressFill'))$('progressFill').style.width=percent+'%';
    if($('analyticsTotal'))$('analyticsTotal').textContent=total;
    if($('chartCompleted'))$('chartCompleted').textContent=completed;
    if($('chartPending'))$('chartPending').textContent=pending;

    const line=$('weeklyChartLine'),area=$('weeklyChartArea'),labels=$('weeklyChartLabels');
    if(line&&area&&labels){
      const start=new Date();
      start.setHours(0,0,0,0);
      start.setDate(start.getDate()-6);
      const days=Array.from({length:7},(_,i)=>{
        const d=new Date(start);d.setDate(start.getDate()+i);return d;
      });
      const counts=days.map(day=>tasks.reduce((count,t)=>{
        const created=t.createdAt&&new Date(t.createdAt).toDateString()===day.toDateString();
        const finished=t.completedAt&&new Date(t.completedAt).toDateString()===day.toDateString();
        return count+(created?1:0)+(finished?1:0);
      },0));
      const max=Math.max(1,...counts);
      const path=counts.map((n,i)=>`${i?'L':'M'}${(i*400/6).toFixed(1)} ${(130-n/max*105).toFixed(1)}`).join(' ');
      line.setAttribute('d',path);
      area.setAttribute('d',path+' L400 150 L0 150 Z');
      labels.innerHTML='';
      days.forEach(day=>{
        const span=document.createElement('span');
        span.textContent=day.toLocaleDateString('id-ID',{weekday:'short'}).toUpperCase();
        labels.append(span);
      });
      if($('weeklyActivitySummary')){
        $('weeklyActivitySummary').textContent=
          `${counts.reduce((a,b)=>a+b,0)} aktivitas dalam 7 hari terakhir · ${counts.filter(Boolean).length} hari aktif.`;
      }
    }
  }
  draw();
  window.addEventListener('prsmart-updated',draw);
  window.addEventListener('storage',e=>{if(e.key==='prSmartTasks')draw();});
})();
