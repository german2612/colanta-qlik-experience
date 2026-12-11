(function secureBootstrap(){
  const scripts=[
    'curriculum-v5.js','studio-v6-content.js','qlik-tech-cases-v1.js',
    'qlik-official-resources-v1.js','qlik-acceptance-tests-v1.js','assessment-ui.js',
    'qlik-guided-v8.js'
  ];
  let user=null, initialized=false;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function load(src){
    await new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src=src+'?v=9.2';
      tag.onload=resolve;
      tag.onerror=()=>reject(new Error('No se pudo cargar '+src));
      document.head.appendChild(tag);
    });
  }
  function loginPage(info=''){
    document.title='Ingreso · Qlik Studio Colanta';
    document.body.className='ce-login-body';
    document.body.innerHTML='<div class="ce-login-layout"><section class="ce-login-left">'+
      '<div class="ce-login-brand"><img src="assets/colanta-logo.svg" alt="Colanta" /><span>QLIK STUDIO</span></div>'+
      '<div><span class="ce-login-kicker">PLATAFORMA DE DESARROLLO Y EVALUACIÓN</span><h1>Buenas prácticas<br>en Qlik Sense<span>.</span></h1>'+
      '<p>Analiza situaciones comerciales, construye soluciones y demuestra tus conocimientos mediante ejercicios prácticos.</p>'+
      '<div class="ce-login-features"><span>6 temas técnicos</span><span>Ejercicios interactivos</span><span>Resultados individuales</span></div></div>'+
      '<p class="ce-login-foot">COLANTA · GPSTRATEGY</p></section>'+
      '<section class="ce-login-right"><form id="ce-login-form" class="ce-login-card">'+
      '<span class="ce-login-overline">BIENVENIDO</span><h2>Accede a tu espacio</h2>'+
      '<p>Ingresa las credenciales asignadas para acceder a la aplicación y registrar tu evaluación.</p>'+
      '<label>Usuario<input name="username" autocomplete="username" autocapitalize="characters" spellcheck="false" placeholder="Tu usuario" required maxlength="64" /></label>'+
      '<label>Contraseña<input name="password" autocomplete="current-password" type="password" placeholder="Tu contraseña" required maxlength="128" /></label>'+
      '<div id="ce-login-error" class="ce-login-message" role="alert" '+(!info?'hidden':'')+'>'+esc(info)+'</div>'+
      '<button type="submit" id="ce-login-submit">Ingresar a la aplicación →</button>'+
      '<div class="ce-login-undertext">Tus respuestas y evaluaciones quedan vinculadas únicamente a tu usuario.</div>'+
      '</form></section></div>';
    const form=document.getElementById('ce-login-form');
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      const button=document.getElementById('ce-login-submit');
      const msg=document.getElementById('ce-login-error');
      button.disabled=true;button.textContent='Verificando acceso...';msg.hidden=true;
      try{
        const fields=new FormData(form);
        const response=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({username:fields.get('username'),password:fields.get('password')})});
        const payload=await response.json().catch(()=>({error:'El servidor de acceso no respondió correctamente'}));
        if(!response.ok)throw new Error(payload.error||'No se pudo ingresar');
        form.querySelector('[name="password"]').value='';
        user=payload.user;
        await enter();
      }catch(e){loginPage(e.message||'Error al ingresar');}
      finally{button.disabled=false;button.textContent='Ingresar a la aplicación →';}
    });
  }
  async function enter(){
    document.body.className='ce-login-body';
    document.body.innerHTML='<div class="ce-loading"><div class="ce-loading-icon">✓</div><h2>Preparando tu espacio</h2><p>Cargando módulos y evaluaciones.</p></div>';
    const result=await fetch('/api/assessments',{credentials:'same-origin',cache:'no-store'});
    if(!result.ok)throw new Error('No se pudieron consultar las evaluaciones');
    const saved=await result.json();
    window.ColantaCurrentUser=user;
    if(!initialized){
      for(const script of scripts)await load(script);
      initialized=true;
    }
    window.ColantaEvaluation?.setup(saved);
    attachAccount();
  }
  function attachAccount(){
    document.body.classList.remove('ce-login-body');
    const tools=document.querySelector('.qs-top-right');
    if(!tools)return;
    tools.insertAdjacentHTML('beforeend','<div class="ce-account"><span>'+esc(user.display_name||user.username)+'</span>'+
      '<button type="button" id="ce-scores" title="Mis evaluaciones">Mis resultados</button>'+
      (user.role==='admin'?'<button type="button" id="ce-admin" title="Administrar participantes">Participantes</button>':'')+
      '<button type="button" id="ce-logout" title="Cerrar sesión">Salir</button></div>');
    document.getElementById('ce-scores').addEventListener('click',()=>showScores());
    document.getElementById('ce-logout').addEventListener('click',async()=>{
      try{await fetch('/api/auth/logout',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}'});}catch{}
      location.reload();
    });
    document.getElementById('ce-admin')?.addEventListener('click',()=>showAdmin());
  }
  function modal(title,body){
    document.getElementById('ce-modal')?.remove();
    const node=document.createElement('div');
    node.id='ce-modal';
    node.className='ce-modal-wrap';
    node.innerHTML='<div class="ce-modal-surface" role="dialog" aria-modal="true" aria-label="'+esc(title)+'">'+
      '<div class="ce-modal-top"><h2>'+esc(title)+'</h2><button type="button" id="ce-close-modal">✕</button></div><div class="ce-modal-content">'+body+'</div></div>';
    document.body.appendChild(node);
    node.querySelector('#ce-close-modal').addEventListener('click',()=>node.remove());
    node.addEventListener('click',event=>{if(event.target===node)node.remove();});
    return node;
  }
  function showScores(){
    const rows=window.ColantaEvaluation?.saved()||[];
    const body='<p class="ce-modal-desc">Tus intentos se guardan en la base de datos. Puedes mejorar tus resultados desde la etapa Verificar de cada módulo.</p>'+
      '<div class="ce-scores-list">'+rows.map((r,i)=>'<div><span>'+String(i+1).padStart(2,'0')+'</span><strong>'+esc(r.name||('Módulo '+(i+1)))+'</strong><b>'+((r.bestScore===null||r.bestScore===undefined)?'Sin evaluación':r.bestScore+'/100')+'</b><small>'+Number(r.attempts||0)+' intentos</small></div>').join('')+'</div>';
    modal('Mis evaluaciones',body);
  }
  async function showAdmin(){
    const node=modal('Participantes y resultados','<p class="ce-modal-desc">Consultando registros...</p>');
    try{
      const [r1,r2]=await Promise.all([
        fetch('/api/admin/users',{credentials:'same-origin'}),
        fetch('/api/admin/results',{credentials:'same-origin'})
      ]);
      if(!r1.ok||!r2.ok)throw new Error('No fue posible consultar los participantes');
      const [u,r]=await Promise.all([r1.json(),r2.json()]);
      const users=u.users||[],results=r.results||[];
      const content=node.querySelector('.ce-modal-content');
      const best={};
      for(const entry of results){if(entry.module_id===null)continue;const k=entry.username;best[k]??={};best[k][entry.module_id]=Math.max(best[k][entry.module_id]||0,entry.score);}
      content.innerHTML='<p class="ce-modal-desc">Usuarios registrados: '+users.length+'. Solo el administrador puede agregar participantes.</p>'+
        '<div class="ce-admin-table-wrap"><table class="ce-admin-table"><thead><tr><th>Usuario</th><th>Nombre</th><th>Perfil</th><th>Resultados</th></tr></thead><tbody>'+
        users.map(x=>'<tr><td>'+esc(x.username)+'</td><td>'+esc(x.display_name)+'</td><td>'+esc(x.role)+'</td><td>'+Object.keys(best[x.username]||{}).length+'/6 módulos</td></tr>').join('')+
        '</tbody></table></div>'+
        '<section class="ce-attempts"><h3>Intentos y respuestas registradas</h3><p>Puedes desplegar cada intento para revisar las respuestas y los criterios evaluados.</p>'+
        (results.filter(x=>x.module_id!==null).length?results.filter(x=>x.module_id!==null).slice(0,100).map(x=>
        '<details class="ce-attempt"><summary><strong>'+esc(x.username)+'</strong><span>Módulo '+(Number(x.module_id)+1)+'</span><b>'+x.score+'/100</b><small>'+esc(new Date(x.submitted_at).toLocaleString('es-CO'))+'</small></summary>'+
        '<div><h4>Respuestas registradas</h4><pre>'+esc(JSON.stringify(x.answers||{},null,2))+'</pre>'+
        '<h4>Criterios de evaluación</h4><div class="ce-criteria">'+(Array.isArray(x.criteria)?x.criteria:[]).map(c=>'<p><span>'+(c.passed?'✓':'!')+'</span>'+esc(c.label)+' <b>'+c.earned+'/'+c.points+'</b></p>').join('')+'</div></div></details>').join(''):'<p>Todavía no hay evaluaciones enviadas.</p>')+
        '</section>'+
        '<form id="ce-add-user" class="ce-add-user"><h3>Registrar participante</h3><div><label>Usuario<input name="username" required minlength="3" maxlength="64"/></label>'+
        '<label>Nombre<input name="displayName" required maxlength="120"/></label>'+
        '<label>Contraseña inicial<input name="password" type="password" required minlength="10" autocomplete="new-password"/></label></div>'+
        '<button type="submit">Crear participante</button><p id="ce-add-feedback" role="status"></p></form>';
      content.querySelector('#ce-add-user').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget,raw=new FormData(form),msg=form.querySelector('#ce-add-feedback');
        msg.textContent='Registrando...';
        try{
          const response=await fetch('/api/admin/users',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:raw.get('username'),displayName:raw.get('displayName'),password:raw.get('password')})});
          const obj=await response.json();
          if(!response.ok)throw new Error(obj.error||'Error');
          msg.textContent='Participante creado: '+obj.user.username;
          form.reset();
        }catch(e){msg.textContent=e.message||'Error al crear usuario';}
      });
    }catch(e){node.querySelector('.ce-modal-content').innerHTML='<p class="ce-login-message">'+esc(e.message)+'</p>';}
  }
  async function start(){
    document.body.className='ce-login-body';
    document.body.innerHTML='<div class="ce-loading"><h2>Qlik Studio · Colanta</h2><p>Comprobando acceso...</p></div>';
    try{
      const response=await fetch('/api/auth/me',{credentials:'same-origin',cache:'no-store'});
      if(response.status===401)return loginPage();
      const payload=await response.json().catch(()=>null);
      if(!response.ok||!payload?.authenticated)throw new Error(payload?.error||'No se pudo conectar con el servicio de autenticación');
      user=payload.user;
      await enter();
    }catch(e){loginPage(e.message||'Servicio temporalmente no disponible');}
  }
  start();
})();
