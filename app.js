const $=s=>document.querySelector(s);
const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const bar=$('#bar'),sticky=$('#sticky');
const onScroll=()=>{const y=scrollY;bar.classList.toggle('scrolled',y>40);const ap=$('#apply').getBoundingClientRect();sticky.classList.toggle('on',y>520&&!(ap.top<innerHeight*0.6&&ap.bottom>0))};
addEventListener('scroll',onScroll,{passive:true});onScroll();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.reveal').forEach((el,i)=>{el.style.transitionDelay=(i%4)*70+'ms';io.observe(el)});
$('#phone').addEventListener('input',e=>{let v=e.target.value.replace(/\D/g,'').slice(0,11);e.target.value=v.length>7?v.replace(/(\d{3})(\d{4})(\d{0,4})/,'$1-$2-$3'):v.length>3?v.replace(/(\d{3})(\d{0,4})/,'$1-$2'):v});
document.querySelectorAll('input[name=cal]').forEach(r=>r.addEventListener('change',()=>{const l=$('#cl').checked;$('#leapBox').classList.toggle('on',l);if(!l)$('#leap').checked=false}));
const ta=$('#concern');ta.addEventListener('input',()=>$('#cc').textContent=ta.value.length+' / 1000');
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.classList.toggle('on');const t=b.textContent;const has=ta.value.includes('['+t+']');if(b.classList.contains('on')&&!has)ta.value=('['+t+'] '+ta.value).trimEnd()+(ta.value?'':' ');else if(!b.classList.contains('on'))ta.value=ta.value.replace('['+t+'] ','').replace('['+t+']','');ta.dispatchEvent(new Event('input'))});
const err=m=>{const e=$('#err');e.textContent=m;e.classList.toggle('on',!!m);if(m)e.scrollIntoView({block:'center',behavior:'smooth'})};
$('#form').addEventListener('submit',async ev=>{ev.preventDefault();err('');
if($('#hp').value)return;
const g=document.querySelector('input[name=gender]:checked');const name=$('#name').value.trim();const phone=$('#phone').value.replace(/\D/g,'');
const y=$('#by').value,m=$('#bm').value,d=$('#bd').value;const cal=document.querySelector('input[name=cal]:checked').value;
if(!g)return err('성별을 선택해 주세요.');if(!name)return err('이름을 입력해 주세요.');
if(!/^01\d{8,9}$/.test(phone))return err('연락처를 정확히 입력해 주세요. (예: 010-1234-5678)');
if(!y||!m||!d)return err('생년월일을 모두 선택해 주세요.');
if(cal==='solar'&&new Date(+y,+m-1,+d).getMonth()!==+m-1)return err('존재하지 않는 날짜예요. 날짜를 다시 확인해 주세요.');
if(!$('#concern').value.trim())return err('고민 내용을 적어 주세요.');
if(!$('#agree').checked)return err('개인정보 수집·이용에 동의해 주세요.');
const btn=$('#submit');btn.disabled=true;btn.textContent='보내는 중...';
const {error}=await sb.from('applications').insert({name,phone,gender:g.value,birth_year:+y,birth_month:+m,birth_day:+d,calendar:cal,is_leap:cal==='lunar'&&$('#leap').checked,birth_time:$('#bt').value,concern:$('#concern').value.trim(),consent:true});
if(error){btn.disabled=false;btn.innerHTML='상담 신청하기';err('접수 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.');console.warn(error);return}
$('#form').style.display='none';$('#done').classList.add('on');$('#done').scrollIntoView({block:'center',behavior:'smooth'});
});
/* 무료 만세력에서 넘어온 값 채우기 */
(function(){const q=new URLSearchParams(location.search);if(!q.get('y'))return;
const g=q.get('g');if(g==='남성')$('#gm').checked=true;if(g==='여성')$('#gf').checked=true;
if(q.get('n'))$('#name').value=q.get('n');
$('#by').value=q.get('y');$('#bm').value=q.get('m');$('#bd').value=q.get('d');
if(q.get('c')==='lunar'){$('#cl').checked=true;$('#leapBox').classList.add('on');if(q.get('l')==='1')$('#leap').checked=true}
if(q.get('t'))$('#bt').value=q.get('t');
})();