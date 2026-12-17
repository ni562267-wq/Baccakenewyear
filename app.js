const $ = id => document.getElementById(id)
const dialog = document.querySelector('dialog')
const form = document.querySelector('form')
const setPhoto = (id,i) => {
  $(id).src = works[i][0]
  $(id).alt = works[i][1]
}
let current = 4, preview, selected=null
function slide(step){
  current=(current+step+works.length)%works.length
  setPhoto('heroPic',current)
}
if(!form){
slide(0)
$('prev').onclick=()=>slide(-1)
$('next').onclick=()=>slide(1)
$('notice').hidden=!examples
function choose(i){
  if(dialog.open)dialog.close()
  try{localStorage.setItem('baccake-style',String(i))}catch{}
  window.open('cart.html?style='+i,'_blank','noopener')
}
$('like').onclick=()=>choose(current)
function present(winter){
$('gallery').replaceChildren()
$('works').querySelector('h2').textContent=winter?'Новогодняя коллекция':'Другие идеи оформления'
$('switch').textContent=winter?'Другие идеи оформления ↓':'К новогодним тортам ↑'
$('switch').onclick=()=>{present(!winter);$('works').scrollIntoView()}
const names=['Пряничный городок','Клюква в инее','Снеговик','Зимний лес']
const indices=winter?[6,7,5,4]:[0,1,2,3]
indices.forEach(i=>{
  const [file,title]=works[i]
  const card=document.createElement('article')
  card.innerHTML='<button class="zoom"><img loading="lazy"></button><button class="want">Хочу похожий торт <svg><use href="#arrow"/></svg></button>'
  const img=card.querySelector('img')
  img.src=file
  img.alt=title
  card.firstChild.setAttribute('aria-label','Увеличить фото — '+title)
  card.firstChild.onclick=()=>{
    preview=i
    setPhoto('large',i)
    dialog.showModal()
  }
  card.lastChild.onclick=()=>choose(i)
  if(winter){
    const text=document.createElement('h3')
    text.textContent=names[i-4]
    card.firstChild.after(text)
  }
  $('gallery').append(card)
})
}
present(true)
$('choose').onclick=()=>choose(preview)

$('close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('priceNote').textContent=priceNote
}
const bentoNames=['Ягодный','Молочная нежность','Макфлури','Медовик','Наполеон','Сникерс']
const sizes={300:35,500:40,700:50}
const rub=n=>Number(n.toFixed(2)).toLocaleString('ru-RU')+' руб.'
const storageKey='baccake-basket-v1'
let cart=[]
function loadBasket(){
try{
  cart=JSON.parse(localStorage.getItem(storageKey)||'[]').filter(x=>
    Number.isInteger(x.qty)&&x.qty>0&&Number.isInteger(x.id)&&x.id>=0&&
    (x.bento?bentoNames[x.id]&&Object.hasOwn(sizes,x.weight):fillings[x.id]&&Number.isFinite(x.weight)&&x.weight>=1))
}catch{cart=[]}
}
loadBasket()
function itemName(x){
  return x.bento?'Бенто «'+bentoNames[x.id]+'», '+x.weight+' г':
    'Торт «'+fillings[x.id][0]+'», '+x.weight.toLocaleString('ru-RU')+' кг'
}
function cost(x){
  return x.qty*(x.bento?sizes[x.weight]:x.weight*fillings[x.id][1])
}
function add(item){
  const found=cart.find(x=>itemName(x)===itemName(item))
  if(found)found.qty++
  else cart.push({...item,qty:1})
  render()
}
function product([name,price,description],id){
  const bento=id===fillings.length
  const block=document.createElement('details')
  block.innerHTML='<summary><b></b><span></span></summary><p></p><div class="picker"></div>'
  block.querySelector('b').textContent=name
  block.querySelector('span').textContent=bento?'от 35 руб.':rub(price)+'/кг'
  block.querySelector('p').textContent=description
  const picker=block.querySelector('.picker')
  picker.innerHTML=bento?
    '<label>Начинка<select>'+bentoNames.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label><label>Вес<select class="weight">'+Object.entries(sizes).map(([g,p])=>'<option value="'+g+'">'+g+' г · '+rub(p)+'</option>').join('')+'</select></label>':
    '<label>Вес, кг<input class="weight" type="number" step="0.1" min="1" value="1" required></label>'
  const button=document.createElement('button')
  button.className='btn primary'
  const weight=picker.querySelector('.weight')
  const read=()=>({id:bento?Number(picker.querySelector('select').value):id,weight:Number(weight.value),bento,qty:1})
  const update=()=>button.textContent=weight.validity.valid?'В корзину · '+rub(cost(read())):'В корзину'
  picker.oninput=update
  update()
  let timer
  button.onclick=()=>{
    if(!weight.reportValidity())return
    add(read())
    button.textContent='Добавлено ✓'
    clearTimeout(timer)
    timer=setTimeout(update,1600)
  }
  picker.append(button)
  $('options').append(block)
}
if(!form){
fillings.forEach(product)
product(['Бенто-торты',35,conditions['Бенто-торты']],fillings.length)
for(const [name,value] of Object.entries(conditions)){
  if(!value||name==='Бенто-торты')continue
  const d=document.createElement('details')
  d.innerHTML='<summary></summary><p></p>'
  d.firstChild.textContent=name
  d.lastChild.textContent=value
  $('options').append(d)
}
}
function render(save=true){
  if(save)try{localStorage.setItem(storageKey,JSON.stringify(cart))}catch{}
  const count=cart.reduce((n,x)=>n+x.qty,0)
  const total=rub(cart.reduce((n,x)=>n+cost(x),0))
  if(!form){
  $('count').textContent=count
  for(const link of document.querySelectorAll('.intro .primary,#sticky,.finale .primary')){
    link.href=count?'cart.html':'https://ig.me/m/baccake_'
    if(count)link.textContent='К заказу · '+count+' →'
    else link.innerHTML='<svg><use href="#ig"/></svg>Написать в Direct'
  }
  $('review').hidden=!count

  $('review').textContent='К заказу · '+total+' →'
  return
  }
  $('bill').hidden=$('estimate').hidden=!count
  $('total').textContent=total
  $('items').textContent=count?'':'Выберите начинку и вес или сразу напишите о своей идее.'
  cart.forEach((item,i)=>{
    const row=document.createElement('div')
    row.className='item'
    row.innerHTML='<strong></strong><div><button type="button">−</button><span></span><button type="button">+</button><b></b><button type="button">×</button></div>'
    row.firstChild.textContent=itemName(item)
    row.querySelector('span').textContent=item.qty
    row.querySelector('b').textContent=rub(cost(item))
    row.querySelectorAll('button').forEach((btn,j)=>{
      btn.setAttribute('aria-label',['Уменьшить','Увеличить','Удалить'][j]+' — '+itemName(item))
      btn.onclick=()=>{
        if(j===2||(!j&&item.qty===1))cart.splice(i,1)
        else item.qty+=j===1?1:-1
        render()
      }
    })
    $('items').append(row)
  })
  refresh()
}
function photo(i){
  selected=Number.isInteger(i)&&works[i]?i:null
  $('selected').hidden=selected===null
  if(selected!==null){
    setPhoto('thumbnail',selected)
    $('choice').textContent=works[selected][1]
  }
}
function loadPhoto(){
  try{const id=localStorage.getItem('baccake-style');photo(id===null?null:Number(id))}catch{}
}
if(form){
  loadPhoto()
  const url=new URL(location.href)
  if(url.searchParams.has('style')){
    photo(Number(url.searchParams.get('style')))
    history.replaceState(null,'',url.pathname)
  }
  $('remove').onclick=()=>{
    try{localStorage.removeItem('baccake-style')}catch{}
    photo(null)
    refresh()
  }
}
window.addEventListener('storage',e=>{
  if(e.key===storageKey){loadBasket();render(false)}
  if(form&&e.key==='baccake-style'){loadPhoto();refresh()}
})
function clearStatus(){
  $('manual').hidden=true
  $('copy').classList.add('primary')
  $('copy').textContent='Скопировать заказ'
  $('status').textContent='Скопируйте заказ, затем откройте Direct и вставьте текст в чат.'
}
const now=new Date()
if(form)$('date').min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
function refresh(){
  clearStatus()
  const date=$('date').value, guests=$('guests').value, notes=$('notes').value.trim()
  const lines=['Здравствуйте! Хочу обсудить заказ'+(cart.length?':':' торта.')]
  for(const x of cart)lines.push('• '+itemName(x)+' — '+x.qty+' шт.')
  if(selected!==null)lines.push('Оформление как на примере «'+works[selected][1]+'».')
  if(date)lines.push('Дата: '+date.split('-').reverse().join('.'))
  if(guests)lines.push('Количество гостей: '+guests)
  if(notes)lines.push('Пожелания: '+notes)
  lines.push('Подскажите, пожалуйста, сможете ли принять заказ и сколько он будет стоить?')
  $('draft').value=lines.join('\n')
  $('draft').rows=Math.min(12,lines.length+2)
}
function orderCard(){
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  const font='36px Manrope, sans-serif'
  ctx.font=font
  const lines=[]
  for(const para of $('draft').value.split('\n')){
    let line=''
    for(const word of para.split(/\s+/)){
      if(ctx.measureText(line+' '+word).width>946){lines.push(line);line=''}
      if(line)line+=' '
      for(const ch of word){
        if(ctx.measureText(line+ch).width>946){lines.push(line);line=''}
        line+=ch
      }
    }
    lines.push(line)
  }
  canvas.width=1080
  canvas.height=250+lines.length*56
  ctx.fillStyle='#fff9f0'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.fillStyle='#742037'
  ctx.font='bold 62px Manrope, sans-serif'
  ctx.fillText('baccake',66,104)
  ctx.font=font
  lines.forEach((line,i)=>ctx.fillText(line,66,201+i*56))
  const data=canvas.toDataURL('image/png')
  const bytes=Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0))
  return {data,file:new File([bytes],'baccake.png',{type:'image/png'})}
}
if(form){
  form.oninput=refresh
  form.onsubmit=async e=>{
    e.preventDefault()
    const area=$('draft')
    const text=area.value
    let ok=false
    try{await navigator.clipboard.writeText(text);ok=true}
    catch{
      area.focus()
      area.select()
      area.setSelectionRange(0,text.length)
      try{ok=document.execCommand('copy')}catch{}
    }
    if(area.value!==text)return
    $('copy').classList.remove('primary')
    $('manual').hidden=false
    $('copy').textContent=ok?'Скопировать ещё раз':'Повторить копирование'
    $('status').textContent=ok?'Заказ скопирован. В чате @baccake_ нажмите «Вставить», затем отправьте сообщение.':'Скопируйте выделенный текст вручную перед переходом в Direct.'
  }
  let canShare=false
  try{canShare=!!navigator.share&&navigator.canShare({files:[new File(['test'],'test.png',{type:'image/png'})]})}catch{}
  if(canShare){
    $('share').textContent='Поделиться заказом'
    $('hint').textContent='Выберите Instagram в меню, если он доступен, и отправьте картинку в Direct @baccake_.'
  }
  $('share').onclick=async()=>{
    if(!form.reportValidity())return
    const {file,data}=orderCard()
    if(canShare){
      try{await navigator.share({files:[file]});return}
      catch(e){if(e.name==='AbortError')return}
    }
    const a=document.createElement('a')
    a.href=data
    a.download='baccake.png'
    a.click()
    $('hint').textContent='Прикрепите сохранённую картинку в Direct @baccake_.'
    $('manual').hidden=false
  }
}
render(false)
