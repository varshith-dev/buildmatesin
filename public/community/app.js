const $=s=>document.querySelector(s), dialog=$('dialog'),menu=$('.menu'), form=$('form'),draft=$('#draft')
function toggle(open){
 $('nav').classList.toggle('show',open)
 menu.setAttribute('aria-expanded',String(open))
}
menu.onclick=()=>toggle(!$('nav').classList.contains('show'))
$('nav').onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const content={
 join:['Join Buildmates','Join our WhatsApp community for project discussions and program updates. Introduce yourself with a skill you can share or a problem you’d like to solve.'],
 idea:['Share an idea','Write a short pitch here. Copy it, open the WhatsApp community and paste it into the discussion. Avoid sharing confidential details.','I’d like to solve …\nThis affects …\nMy first test would be …\nI could use help with …'],
 teach:['Volunteer to teach','Introduce yourself in the Buildmates WhatsApp community. Copy your message and paste it there to offer a session.','I can teach a one-hour online session for high school students.\nTopic and platform: …\nMy experience: …\nAvailability (IST): …']
}
let mode
document.querySelectorAll('[data-open]').forEach(button=>button.onclick=()=>{
 toggle(false)
 mode=button.dataset.open
 const [title,description,message]=content[mode]
 $('#title').textContent=title
 $('#intro').textContent=description
 form.hidden=mode==="join"
 draft.value=message||''
 $('[role=status]').textContent=''
 dialog.showModal()
})
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover'))dialog.close()}
draft.oninput=()=>{$('[role=status]').textContent='';content[mode][2]=draft.value}
form.onsubmit=async e=>{
 e.preventDefault()
 try{await navigator.clipboard.writeText(draft.value);$('[role=status]').textContent='Copied!'}
 catch{draft.select();$('[role=status]').textContent='Select Copy on your device.'}
}
document.querySelector('.all').onclick=()=>dialog.close()
