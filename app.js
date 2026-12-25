'use strict';
const MONTHS = [
  {name:'июнь',warm:92,hot:9},
  {name:'июль',warm:127,hot:14},
  {name:'август',warm:176,hot:18}
];
const FUNNELS = {warm:{name:'тёплых контактов',entry:'Тёплые контакты',values:[64,18,7]},hot:{name:'горячих заявок',entry:'Горячие заявки',values:[82,61,43]}};
const HOURS=48, HOURS_PER_MANAGER=7;
const num = (n,digits=2) => n.toLocaleString('ru-RU',{maximumFractionDigits:digits});
function staffing(n) {
  if(!Number.isInteger(n)||n<1) throw Error('Количество менеджеров должно быть положительным целым числом');
  const capacity=n*HOURS_PER_MANAGER, difference=capacity-HOURS;
  return {load:HOURS/n,capacity,difference,state:n<Math.ceil(HOURS/HOURS_PER_MANAGER)?'deficit':n===Math.ceil(HOURS/HOURS_PER_MANAGER)?'balance':'reserve'};
}
function weeklyStaff(shiftsPerWeek) {return Math.ceil(Math.ceil(HOURS/HOURS_PER_MANAGER)*7/shiftsPerWeek);}
function growth(value, base) {return (value-base)/base*100;}
if(typeof module!=='undefined' && module.exports) module.exports={MONTHS,FUNNELS,staffing,weeklyStaff,growth};
if(typeof document!=='undefined') {
  const el=id=>document.getElementById(id);
  const delta=(value,base)=>value===base?'Базовый месяц':`+${num(growth(value,base),1)}% к июню`;
  function setMonth(index){
    const data=MONTHS[index];
    el('warm-value').textContent=data.warm; el('hot-value').textContent=data.hot;
    el('warm-delta').textContent=delta(data.warm,MONTHS[0].warm);
    el('hot-delta').textContent=delta(data.hot,MONTHS[0].hot);
    el('selected-period-label').textContent='Выбран '+data.name;
    const contactsPerApplication = num(data.warm / data.hot, 1);
    el('flow-ratio').textContent = 'Соотношение тёплых контактов и горячих заявок — ' + contactsPerApplication + ' к 1.';
    document.querySelectorAll('.month-btn').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.month)===index)));
    document.querySelectorAll('.chart-row').forEach(row=>row.classList.toggle('selected',Number(row.dataset.index)===index));
  }
  function setFunnel(key){
    const f=FUNNELS[key];
    document.querySelectorAll('[data-funnel]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.funnel===key)));
    el('funnel-source').textContent='Из 100 '+f.name;
    el('funnel-entry').textContent=f.entry;
    f.values.forEach((v,i)=>{el('funnel-value-'+i).textContent=v;el('funnel-bar-'+i).style.width=v+'%';});
    el('conversion').textContent=f.values[2]+'%';
    el('conversion-label').textContent=f.name;
  }
  function setStaff(n){
    const s=staffing(n);
    const states={deficit:['Дефицит','deficit','Доступного времени не хватает: часть работы останется необработанной.'],balance:['Баланс','balance','Минимальное целое число менеджеров покрывает обычный поток, но запас всего 1 час.'],reserve:['Резерв','reserve-state','Есть дополнительное время для колебаний обычного потока; покрытие пиков запусков необходимо проверить отдельно.']};
    const [label,cls,note]=states[s.state];
    el('manager-count').textContent=n;el('load').textContent=num(s.load)+' ч';el('capacity').textContent=s.capacity+' ч';
    el('difference').textContent=(s.difference>0?'+':s.difference<0?'−':'')+Math.abs(s.difference)+' ч';
    el('difference').className=s.difference<0?'warning-text':'green-text';
    el('scenario-status').className='state '+cls;el('scenario-status').textContent=label;
    el('scenario-explanation').textContent=note;
    const fill=el('capacity-fill');fill.style.width=(s.capacity/98*100)+'%';fill.className=s.state==='deficit'?'deficit-fill':s.state==='reserve'?'reserve-fill':'';
  }
  document.querySelectorAll('.month-btn').forEach(button=>button.addEventListener('click',()=>setMonth(Number(button.dataset.month))));
  document.querySelectorAll('[data-funnel]').forEach(button=>button.addEventListener('click',()=>setFunnel(button.dataset.funnel)));
  el('manager-slider').addEventListener('input',event=>setStaff(Number(event.target.value)));
  el('recommendation-link').addEventListener('click',event=>{
    event.preventDefault();
    const section=el('recommendation');
    history.replaceState(null,'','#recommendation');
    section.focus({preventScroll:true});
    section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  setMonth(2);setFunnel('hot');setStaff(7);
}
