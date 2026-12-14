(function secureBootstrap(){
  // Fallback Vercel temporal: el proyecto original carece de DATABASE_URL.
  if (window.location.hostname === 'colanta-qlik-experience.vercel.app') {
    const target = 'https://colanta-qlik-experience-k1eq.vercel.app' +
      window.location.pathname + window.location.search + window.location.hash;
    window.location.replace(target);
    return;
  }
  const scripts=[
    'curriculum-v5.js','studio-v6-content.js','qlik-tech-cases-v1.js',
    'qlik-script-examples-audit-v15.js','qlik-editorial-v19.js',
    'qlik-code-style-v20.js','qlik-official-resources-v1.js',
    'qlik-visual-cases-v21.js','qlik-sense-cases-v24.js',
    'qlik-visual-labs-v21.js','qlik-visual-labs-v22.js','qlik-visual-labs-v24.js',
    'qlik-dar-v25.js','qlik-remediation-v26.js','qlik-remediation-v26-1.js',
    'qlik-guided-labs-v43.js',
    'qlik-terminology-v46.js',
    'assessment-v13.js','qlik-admin-v35.js','qlik-native-config-v30.js','qlik-native-labs-v30.js','qlik-guided-v8.js'
  ];
  let user=null, initialized=false;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function load(src){
    await new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src=src+'?v='+(src==='qlik-remediation-v26.js'?'47.0.0':['qlik-remediation-v26-1.js','qlik-visual-labs-v21.js','qlik-visual-labs-v22.js','qlik-visual-cases-v21.js','qlik-guided-labs-v43.js'].includes(src)?'48.0.0':['qlik-guided-v8.js','qlik-guided-labs-v43.js','qlik-remediation-v26.js','qlik-visual-cases-v21.js','qlik-terminology-v46.js'].includes(src)?'46.0.0':src==='qlik-guided-v8.js'?'45.0.0':src==='qlik-guided-labs-v43.js'?'43.0.0':src==='qlik-remediation-v26-1.js'?'42.0.0':['studio-v6-content.js','qlik-guided-v8.js','qlik-remediation-v26-1.js','qlik-remediation-v26.js','qlik-visual-labs-v24.js','qlik-visual-labs-v22.js','qlik-visual-labs-v21.js','qlik-visual-cases-v21.js','qlik-dar-v25.js'].includes(src)?'37.0.0':src==='qlik-remediation-v26-1.js'?'26.1':src==='qlik-remediation-v26.js'?'26.0':src==='qlik-dar-v25.js'?'25.2':src==='qlik-visual-cases-v21.js'?'25.1':src==='qlik-visual-labs-v22.js'?'22.1':['qlik-guided-v8.js','qlik-sense-cases-v24.js','qlik-visual-labs-v24.js'].includes(src)?'24.0':src==='qlik-editorial-v19.js'?'23.0':src==='qlik-visual-labs-v21.js'?'22.0':src==='qlik-official-resources-v1.js'?'24.0':src==='qlik-code-style-v20.js'?'20.0':src==='qlik-tech-cases-v1.js'?'19.0':src==='qlik-script-examples-audit-v15.js'?'15.0':src==='qlik-native-labs-v30.js'?'40.0.0':src==='assessment-v13.js'?'37.0.0':src==='qlik-admin-v35.js'?'37.0.0':'9.2');
      tag.onload=resolve;
      tag.onerror=()=>reject(new Error('No se pudo cargar '+src));
      document.head.appendChild(tag);
    });
  }

  function loadingMarkup(stage='session'){
    return '<main class="ce-preload" data-stage="'+stage+'" aria-label="Preparación de Qlik Studio" aria-busy="true">'+
      '<div class="ce-preload-glow ce-preload-glow-a" aria-hidden="true"></div>'+
      '<div class="ce-preload-glow ce-preload-glow-b" aria-hidden="true"></div>'+
      '<section class="ce-preload-center">'+
        '<header class="ce-preload-brand"><img src="assets/colanta-logo.svg" alt="Colanta" width="54" height="54"><div><strong>QLIK STUDIO</strong><span>DATA INTELLIGENCE EXPERIENCE</span></div></header>'+
        '<div class="ce-preload-content" role="status" aria-live="polite" aria-atomic="true">'+
          '<div class="ce-preload-live"><span class="ce-preload-live-dot" aria-hidden="true"></span><span id="ce-preload-step">INICIALIZANDO ENTORNO</span></div>'+
          '<h1 id="ce-preload-title">Preparando tu espacio</h1>'+
          '<p id="ce-preload-desc">Comprobando tu sesión de forma segura.</p>'+
        '</div>'+
        '<div class="ce-preload-progress" aria-hidden="true"><div class="ce-preload-progress-shimmer"></div><div class="ce-preload-progress-fill" id="ce-preload-progress-fill"></div></div>'+
        '<div class="ce-preload-milestones" aria-label="Etapas de preparación">'+
          '<span data-phase="session">Acceso</span>'+
          '<span data-phase="records">Resultados</span>'+
          '<span data-phase="assets">Módulos y evaluaciones</span>'+
        '</div>'+
      '</section>'+
      '<footer class="ce-preload-footer">QLIK STUDIO · COLANTA</footer>'+
    '</main>';
  }
  function setLoadingStage(stage,done=0,total=1){
    const root=document.querySelector('.ce-preload');
    if(!root)return;
    const info={
      session:['VERIFICANDO ACCESO','Comprobando tu acceso','Validando tu sesión de forma segura.'],
      records:['SINCRONIZANDO RESULTADOS','Recuperando tu progreso','Consultando tus evaluaciones y resultados guardados.'],
      assets:['PREPARANDO RECURSOS','Preparando tu espacio','Organizando contenidos y evaluaciones.'],
      ready:['ABRIENDO QLIK STUDIO','Todo está preparado','Activando tu experiencia de aprendizaje.']
    }[stage]||['PREPARANDO ENTORNO','Preparando tu espacio','Cargando recursos.'];
    root.dataset.stage=stage;
    const step=root.querySelector('#ce-preload-step'),title=root.querySelector('#ce-preload-title'),desc=root.querySelector('#ce-preload-desc');
    if(step)step.textContent=info[0];
    if(title)title.textContent=info[1];
    if(desc)desc.textContent=info[2];
    const bar=root.querySelector('#ce-preload-progress-fill');
    if(bar){
      const fraction=Math.max(0,Math.min(1,done/Math.max(1,total)));
      bar.style.width=stage==='assets'?(fraction*100)+'%':stage==='ready'?'100%':'0%';
    }
  }
  function showLoading(stage='session'){
    const existing=document.body.querySelector('.ce-preload');
    document.body.className='ce-login-body ce-is-preparing';
    // Keep animations continuous when switching from session verification to loading resources.
    if(!existing)document.body.innerHTML=loadingMarkup(stage);
    setLoadingStage(stage);
  }

  function premiumLoginMarkup(info=''){
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const eye='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>';
  const user='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>';
  const lock='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  const arrow='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
  return `<div class="ce-login-layout ce-login-v12">
    <section class="ce-login-left ce-hero" id="ce-login-hero" aria-label="Qlik Studio">
      <div class="ce-hero-light" aria-hidden="true"><i></i><i></i></div>
      <div class="ce-hero-mesh" aria-hidden="true"></div>
      <header class="ce-hero-brand">
        <img class="ce-brand-colanta" src="assets/colanta-logo.svg?v=12.2" alt="Colanta" width="184" height="142">
        <span class="ce-brand-separator" aria-hidden="true"></span>
        <div class="ce-brand-title"><strong>QLIK STUDIO</strong><span>Data Intelligence Experience</span></div>
      </header>
      <div class="ce-hero-copy">
        <h1>Domina el <span>desarrollo</span><br>en Qlik Sense.</h1>
        <p>Explora buenas prácticas, experimenta con datos y fortalece tus habilidades a través de una experiencia interactiva.</p>
      </div>
      <div class="ce-network-stage">
        <svg class="ce-network" viewBox="0 0 970 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Flujo conceptual: fuentes de datos conectadas con un modelo asociativo que permite obtener análisis.">
          <defs>
            <linearGradient id="ce-path-gradient" x1="0" y1="0" x2="1" y2="0">
              <stop stop-color="#6bb58c" stop-opacity=".30"/>
              <stop offset=".45" stop-color="#c6f1b0" stop-opacity=".82"/>
              <stop offset="1" stop-color="#8ddcaa" stop-opacity=".40"/>
            </linearGradient>
            <radialGradient id="ce-central-fill"><stop stop-color="#154c3c"/><stop offset="1" stop-color="#083529"/></radialGradient>
            <radialGradient id="ce-node-glow"><stop stop-color="#a7faad" stop-opacity=".24"/><stop offset="1" stop-color="#a7faad" stop-opacity="0"/></radialGradient>
            <filter id="ce-light-dot" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="4"/></filter>
          </defs>
          <g class="ce-network-background">
            <path d="M55 190H915M485 19V341" stroke="#b1f5b2" stroke-opacity=".07" stroke-dasharray="2 11"/>
            <circle cx="485" cy="183" r="147" fill="none" stroke="#bdf6bf" stroke-opacity=".09" stroke-dasharray="4 11"/>
            <circle cx="485" cy="183" r="119" fill="none" stroke="#bdf6bf" stroke-opacity=".16"/>
            <circle cx="485" cy="183" r="163" fill="none" stroke="#bdf6bf" stroke-opacity=".045"/>
          </g>
          <g class="ce-network-connections">
            <path id="ce-flow-source-a" class="ce-path ce-path-source" d="M259 183 C330 183 345 132 408 166"/>
            <path id="ce-flow-source-b" class="ce-path ce-path-source ce-path-muted" d="M263 183 C337 189 356 241 408 199"/>
            <path id="ce-flow-analytics-a" class="ce-path ce-path-analytics" d="M562 166 C637 118 653 183 712 183"/>
            <path id="ce-flow-analytics-b" class="ce-path ce-path-analytics ce-path-muted" d="M562 200 C640 248 655 188 712 183"/>
            <path class="ce-path-draw ce-path-source" d="M259 183 C330 183 345 132 408 166"/>
            <path class="ce-path-draw ce-path-analytics" d="M562 166 C637 118 653 183 712 183"/>
            <circle class="ce-connection-dot" r="4" fill="#d6ffbf">
              <animateMotion dur="5.2s" repeatCount="indefinite" path="M259 183 C330 183 345 132 408 166"/>
            </circle>
            <circle class="ce-connection-dot" r="3.6" fill="#b3f6ba">
              <animateMotion dur="4.5s" begin="-1.3s" repeatCount="indefinite" path="M562 166 C637 118 653 183 712 183"/>
            </circle>
            <circle class="ce-connection-dot ce-connection-dot-soft" r="2.5" fill="#e8ffcb">
              <animateMotion dur="7.4s" begin="-3.1s" repeatCount="indefinite" path="M263 183 C337 189 356 241 408 199"/>
            </circle>
          </g>
          <g class="ce-network-node ce-network-node--source" role="group" aria-label="Fuentes: información del ERP, archivos y APIs">
            <circle cx="208" cy="183" r="61" class="ce-node-halo"/>
            <circle cx="208" cy="183" r="52" class="ce-node-disc"/>
            <g transform="translate(190 162)" stroke="#dbf9dc" stroke-width="1.8" fill="none" stroke-linejoin="round">
              <ellipse cx="18" cy="6" rx="17" ry="6"/><path d="M1 6v17c0 3.3 7.6 6 17 6s17-2.7 17-6V6M1 16c0 3.3 7.6 6 17 6s17-2.7 17-6"/>
            </g>
            <text x="208" y="267" class="ce-node-name" text-anchor="middle">Fuentes</text>
            <text x="208" y="285" class="ce-node-caption" text-anchor="middle">ERP · ARCHIVOS · API</text>
          </g>
          <g class="ce-network-node ce-network-node--model" role="group" aria-label="Modelo asociativo: conecta los datos y establece relaciones">
            <circle cx="485" cy="183" r="110" fill="url(#ce-node-glow)"/>
            <circle cx="485" cy="183" r="91" class="ce-model-ring"/>
            <circle cx="485" cy="183" r="78" class="ce-model-disc"/>
            <circle cx="485" cy="183" r="65" class="ce-model-ring-inner"/>
            <g transform="translate(464 162)" stroke="#d8f8d4" stroke-width="2" fill="none">
              <circle cx="7" cy="7" r="5"/><circle cx="34" cy="7" r="5"/><circle cx="20" cy="34" r="5"/>
              <path d="m11 11 7 17m13-17-7 17M13 7h16"/>
            </g>
            <text x="485" y="231" class="ce-model-label" text-anchor="middle">MODELO</text>
            <text x="485" y="312" class="ce-node-name" text-anchor="middle">Motor asociativo</text>
          </g>
          <g class="ce-network-node ce-network-node--analytics" role="group" aria-label="Analítica: información preparada para interpretar y tomar decisiones">
            <circle cx="763" cy="183" r="61" class="ce-node-halo"/>
            <circle cx="763" cy="183" r="52" class="ce-node-disc"/>
            <g transform="translate(745 159)" stroke="#e3fbe1" stroke-width="1.9" fill="none" stroke-linecap="round">
              <path d="M1 43h36M7 38V25M19 38V11M31 38V19"/><circle cx="7" cy="19" r="2" fill="#bdf4a5" stroke="none"/><circle cx="19" cy="5" r="2" fill="#bdf4a5" stroke="none"/><circle cx="31" cy="14" r="2" fill="#bdf4a5" stroke="none"/>
            </g>
            <text x="763" y="267" class="ce-node-name" text-anchor="middle">Analítica</text>
            <text x="763" y="285" class="ce-node-caption" text-anchor="middle">DECISIONES</text>
          </g>
          <g class="ce-graph-details">
            <circle cx="85" cy="79" r="2" fill="#d4f6c2" fill-opacity=".5"/><circle cx="921" cy="68" r="2" fill="#d4f6c2" fill-opacity=".5"/>
            <path d="M70 96v-22h22M907 88h21v-21" fill="none" stroke="#baf2b6" stroke-opacity=".14"/>
          </g>
        </svg>
      </div>
      <footer class="ce-hero-footer" aria-label="Desarrollado por GPStrategy">
        <div class="ce-hero-powered"><span>Powered by</span><img src="assets/gpstrategy-logo.svg?v=12.2" width="190" height="45" alt="GPStrategy"></div>
      </footer>
    </section>
    <section class="ce-login-right ce-access-panel">
      <div class="ce-access-ambient" aria-hidden="true"></div>
      <form id="ce-login-form" class="ce-access-form">
        <div class="ce-access-accent" aria-hidden="true"></div>
        <h2>Bienvenido a Qlik Studio</h2>
        <p class="ce-access-intro">Acceso reservado a la cuenta administradora.</p>
        <div class="ce-access-fields">
          <label class="ce-credential-label" for="ce-username">Correo o usuario
            <span class="ce-input-shell">${user}<input id="ce-username" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Usuario administrador" required maxlength="64"></span>
          </label>
          <label class="ce-credential-label" for="ce-password">Contraseña
            <span class="ce-input-shell">${lock}<input id="ce-password" name="password" autocomplete="current-password" type="password" placeholder="Tu contraseña" required maxlength="128"><button type="button" id="ce-toggle-password" class="ce-show-password" aria-label="Mostrar contraseña" aria-pressed="false">${eye}</button></span>
          </label>
        </div>
        <div id="ce-login-error" class="ce-login-message" role="alert" aria-live="assertive" ${!info?'hidden':''}>${esc(info)}</div>
        <button id="ce-login-submit" type="submit" class="ce-access-button">
          <span class="ce-button-text">Entrar a Qlik Studio</span>
          <span class="ce-button-arrow">${arrow}</span>
          <span class="ce-button-spinner" aria-hidden="true"></span>
        </button>
        
      </form>
    </section>
  </div>`;
}
  function loginPage(info=''){
    document.title='Qlik Studio Colanta';
    document.body.className='ce-login-body';
    document.body.innerHTML=premiumLoginMarkup(info);
    if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){document.querySelectorAll('#ce-login-hero .ce-connection-dot').forEach(el=>el.remove());}
    const form=document.getElementById('ce-login-form');
    const pass=document.getElementById('ce-password');
    const toggle=document.getElementById('ce-toggle-password');
    toggle?.addEventListener('click',()=>{
      const visible=pass.type==='password';
      pass.type=visible?'text':'password';
      toggle.setAttribute('aria-pressed',String(visible));
      toggle.setAttribute('aria-label',visible?'Ocultar contraseña':'Mostrar contraseña');
      toggle.classList.toggle('is-visible',visible);
      pass.focus({preventScroll:true});
    });
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      const button=document.getElementById('ce-login-submit');
      const msg=document.getElementById('ce-login-error');
      button.disabled=true;button.classList.add('is-loading');button.setAttribute('aria-busy','true');msg.hidden=true;
      try{
        const fields=new FormData(form);
        const response=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({username:fields.get('username'),password:fields.get('password')})});
        const payload=await response.json().catch(()=>({error:'El servidor de acceso no respondió correctamente'}));
        if(!response.ok)throw new Error(payload.error||'No se pudo ingresar');
        form.querySelector('[name="password"]').value='';
        user=payload.user;
        await enter();
      }catch(e){
        if(!document.body.contains(form)){loginPage(e.message||'Error al ingresar');}
        else{
          msg.hidden=false;
          msg.textContent=e.message||'No fue posible iniciar sesión';
          const secret=form.querySelector('[name="password"]');
          if(secret){secret.value='';secret.setAttribute('aria-invalid','true');secret.focus({preventScroll:true});}
        }
      }
      finally{button.disabled=false;button.classList.remove('is-loading');button.removeAttribute('aria-busy');}
    });
  }
  async function enter(){
    showLoading('records');
    const result=await fetch('/api/assessments',{credentials:'same-origin',cache:'no-store'});
    if(!result.ok)throw new Error('No se pudieron consultar las evaluaciones');
    const saved=await result.json();
    window.ColantaCurrentUser=user;
    window.ColantaQlikClient='';
    if(user.role==='participant'||(user.role==='admin'&&user.username==='GPSTRATEGY')){
      try{
        const response=await fetch('/api/auth/me?qlik=status',{
          method:'POST',headers:{'X-Qlik-Session':'1'},credentials:'same-origin',
          cache:'no-store',signal:AbortSignal.timeout(3000)
        });
        if(response.ok){
          const status=await response.json();
          if(status.available) window.ColantaQlikClient=status.clientId;
        }
      }catch{ /* La capacitación sigue disponible sin Qlik. */ }
    }
    setLoadingStage('assets',0,scripts.length);
    if(!initialized){
      for(let i=0;i<scripts.length;i++){
        await load(scripts[i]);
        setLoadingStage('assets',i+1,scripts.length);
      }
      initialized=true;
    }else setLoadingStage('assets',scripts.length,scripts.length);
    window.ColantaEvaluation?.setup(saved);
    window.COLANTA_SYNC_ASSESSMENTS?.(saved.summary);
    setLoadingStage('ready');
    attachAccount();
    // Precarga del SDK en tiempo ocioso y solo tras autenticación.
    // No crea sesiones Qlik ni solicita datos al motor.
    if(window.ColantaQlikClient){
      const warmup=()=>window.COLANTA_QLIK_NATIVE_LABS?.warmup?.();
      if(typeof window.requestIdleCallback==='function')
        window.requestIdleCallback(warmup,{timeout:3000});
      else setTimeout(warmup,1800);
    }
  }
  function attachAccount(){
    const stagedApp=document.body.querySelector('.qs-app');
    document.body.classList.remove('ce-login-body','ce-is-preparing');
    if(stagedApp)stagedApp.style.removeProperty('display');
    document.body.querySelector('.ce-preload')?.remove();
    const tools=document.querySelector('.qs-top-right');
    if(!tools)return;
    tools.insertAdjacentHTML('beforeend','<div class="ce-account"><span>'+esc(user.display_name||user.username)+'</span>'+
      '<button type="button" id="ce-account-menu" aria-expanded="false" aria-controls="ce-account-actions" aria-haspopup="true">Cuenta ▾</button><div class="ce-account-actions" id="ce-account-actions">'+
      '<button type="button" id="ce-scores" title="Mis evaluaciones">Mis resultados</button>'+
      (user.role==='admin'?'<button type="button" id="ce-admin" title="Gestionar cuentas e importaciones">Gestionar cuentas</button>':'')+
      '<button type="button" id="ce-logout" title="Cerrar sesión">Salir</button></div></div>');
    const accountMenu=document.getElementById('ce-account-menu');
    const account=document.querySelector('.ce-account');
    accountMenu?.addEventListener('click',()=>{
      const open=accountMenu.getAttribute('aria-expanded')!=='true';
      accountMenu.setAttribute('aria-expanded',String(open));
      account?.classList.toggle('is-open',open);
    });
    document.addEventListener('click',ev=>{
      if(!account?.contains(ev.target)){account?.classList.remove('is-open');accountMenu?.setAttribute('aria-expanded','false');}
    });
    document.addEventListener('keydown',ev=>{
      if(ev.key==='Escape'&&account?.classList.contains('is-open')){account.classList.remove('is-open');accountMenu?.setAttribute('aria-expanded','false');accountMenu?.focus();}
    });
    document.getElementById('ce-scores').addEventListener('click',()=>showScores());
    document.getElementById('ce-logout').addEventListener('click',async()=>{
      try{await fetch('/api/auth/logout',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}'});}catch{}
      location.reload();
    });
    document.getElementById('ce-admin')?.addEventListener('click',()=>showAdmin());
  }
  function modal(title,body){
    document.getElementById('ce-modal')?.remove();
    const opener=document.activeElement;
    const app=document.querySelector('.qs-app');
    const originallyInert=app?.inert||false;
    const node=document.createElement('div');
    node.id='ce-modal';
    node.className='ce-modal-wrap';
    node.innerHTML='<div class="ce-modal-surface" role="dialog" aria-modal="true" aria-labelledby="ce-modal-heading" tabindex="-1">'+
      '<div class="ce-modal-top"><h2 id="ce-modal-heading">'+esc(title)+'</h2><button type="button" id="ce-close-modal" aria-label="Cerrar ventana">✕</button></div><div class="ce-modal-content">'+body+'</div></div>';
    document.body.appendChild(node);
    if(app)app.inert=true;
    const surface=node.querySelector('.ce-modal-surface');
    const focusables=()=>Array.from(node.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')).filter(el=>el.getClientRects().length>0&&!el.closest('[hidden]'));
    function hasUnsaved(){
      return !!node.querySelector('form input,form textarea,form select')&&
        Array.from(node.querySelectorAll('form input,form textarea,form select')).some(el=>{
          if(el.type==='file')return el.files?.length>0;
          if(el.type==='checkbox'||el.type==='radio')return el.checked!==el.defaultChecked;
          return el.value!==el.defaultValue;
        });
    }
    function close(){
      if(hasUnsaved()&&!window.confirm('Hay datos sin guardar. ¿Cerrar esta ventana?'))return;
      document.removeEventListener('keydown',onKey,true);
      node.remove();
      if(app)app.inert=originallyInert;
      if(opener?.isConnected&&typeof opener.focus==='function')opener.focus({preventScroll:true});
    }
    function onKey(ev){
      if(!node.isConnected)return;
      if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();close();return;}
      if(ev.key!=='Tab')return;
      const xs=focusables();
      if(!xs.length){ev.preventDefault();surface.focus();return;}
      const first=xs[0],last=xs[xs.length-1],active=document.activeElement;
      if(ev.shiftKey&&(active===first||!node.contains(active))){ev.preventDefault();last.focus();}
      else if(!ev.shiftKey&&(active===last||!node.contains(active))){ev.preventDefault();first.focus();}
    }
    node.querySelector('#ce-close-modal').addEventListener('click',close);
    node.addEventListener('click',ev=>{if(ev.target===node)close();});
    document.addEventListener('keydown',onKey,true);
    node.querySelector('#ce-close-modal').focus({preventScroll:true});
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
      content.innerHTML='<nav class="ce-admin-tabs" aria-label="Administración"><button type="button" class="is-active" aria-pressed="true" data-ce-panel="participants">Participantes</button><button type="button" aria-pressed="false" data-ce-panel="results">Evaluaciones</button><button type="button" aria-pressed="false" data-ce-panel="manage">Registrar e importar</button></nav>'+
        '<section class="ce-admin-panel" data-ce-section="participants"><p class="ce-modal-desc">Usuarios registrados: '+users.length+'. Solo el administrador puede agregar participantes.</p>'+
        '<div class="ce-admin-table-wrap"><table class="ce-admin-table"><thead><tr><th>Usuario</th><th>Nombre</th><th>Perfil</th><th>Resultados</th></tr></thead><tbody>'+
        users.map(x=>'<tr><td>'+esc(x.username)+'</td><td>'+esc(x.display_name)+'</td><td>'+esc(x.role)+'</td><td>'+Object.keys(best[x.username]||{}).length+'/6 módulos</td></tr>').join('')+
        '</tbody></table></div></section>'+
        '<section class="ce-admin-panel" data-ce-section="results" hidden><section class="ce-attempts"><h3>Intentos y respuestas registradas</h3><p>Puedes desplegar cada intento para revisar las respuestas y los criterios evaluados.</p>'+
        (results.filter(x=>x.module_id!==null).length?results.filter(x=>x.module_id!==null).slice(0,100).map(x=>
        '<details class="ce-attempt"><summary><strong>'+esc(x.username)+'</strong><span>Módulo '+(Number(x.module_id)+1)+'</span><b>'+x.score+'/100</b><small>'+esc(new Date(x.submitted_at).toLocaleString('es-CO'))+'</small></summary>'+
        '<div><h4>Respuestas registradas</h4><pre>'+esc(JSON.stringify(x.answers||{},null,2))+'</pre>'+
        '<h4>Criterios de evaluación</h4><div class="ce-criteria">'+(Array.isArray(x.criteria)?x.criteria:[]).map(c=>'<p><span>'+(c.passed?'✓':'!')+'</span>'+esc(c.label)+' <b>'+c.earned+'/'+c.points+'</b></p>').join('')+'</div></div></details>').join(''):'<p>Todavía no hay evaluaciones enviadas.</p>')+
        '</section></section><section class="ce-admin-panel" data-ce-section="manage" hidden>'+
        '<form id="ce-add-user" class="ce-add-user"><h3>Registrar participante</h3><div><label>Correo o usuario<input name="username" autocomplete="off" autocapitalize="none" required minlength="3" maxlength="64" placeholder="correo@colanta.com.co"/></label>'+
        '<label>Nombre<input name="displayName" required maxlength="120"/></label>'+
        '<label>Contraseña inicial<input name="password" type="password" required minlength="10" autocomplete="new-password"/></label></div>'+
        '<button type="submit">Crear participante</button><p id="ce-add-feedback" role="status"></p></form>'+
        '<form id="ce-bulk-users" class="ce-add-user ce-bulk-users"><h3>Importar participantes desde CSV</h3>'+
        '<p>Archivo con columnas Nombre y Correo. Las cuentas existentes conservan su historial y sus contraseñas.</p>'+
        '<div><label>Archivo CSV<input name="file" type="file" accept=".csv,text/csv" required /></label>'+
        '<label>Contraseña inicial común<input name="password" type="password" autocomplete="new-password" minlength="10" maxlength="128" required /></label></div>'+
        '<button type="submit">Crear cuentas del archivo</button><p id="ce-bulk-feedback" role="status" aria-live="polite"></p></form></section>';
      content.querySelectorAll('[data-ce-panel]').forEach(btn=>btn.addEventListener('click',()=>{
        const name=btn.dataset.cePanel;
        content.querySelectorAll('[data-ce-panel]').forEach(b=>{const active=b.dataset.cePanel===name;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});
        content.querySelectorAll('[data-ce-section]').forEach(section=>{section.hidden=section.dataset.ceSection!==name;});
      }));
      // Parse comma/semicolon-separated CSV with quoted names and UTF-8 BOM.
      function parseUsersCsv(source){
        const text=String(source||'').replace(/^\uFEFF/,'');
        const first=text.split(/\r?\n/).find(x=>x.trim())||'';
        const sep=first.includes(';')?';':',';
        const table=[];let row=[],field='',quoted=false;
        for(let i=0;i<text.length;i++){
          const c=text[i];
          if(c==='"'){
            if(quoted&&text[i+1]==='"'){field+='"';i++;}
            else quoted=!quoted;
          }else if(c===sep&&!quoted){row.push(field.trim());field='';}
          else if((c==='\n'||c==='\r')&&!quoted){
            if(c==='\r'&&text[i+1]==='\n')i++;
            row.push(field.trim());field='';
            if(row.some(x=>x!==''))table.push(row);
            row=[];
          }else{field+=c;}
        }
        row.push(field.trim());if(row.some(x=>x!==''))table.push(row);
        if(table.length<2)return [];
        const head=table[0].map(x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''));
        const n=head.findIndex(x=>/^(nombre|name)$/.test(x));
        const e=head.findIndex(x=>/^(correo|correo electronico|email|e-mail)$/.test(x));
        if(n<0||e<0)throw new Error('El CSV necesita las columnas Nombre y Correo.');
        const users=table.slice(1).map(row=>({
          displayName:String(row[n]||'').replace(/\s+/g,' ').trim(),
          username:String(row[e]||'').trim().toLowerCase()
        })).filter(u=>u.displayName||u.username);
        if(!users.length||users.length>50)throw new Error('Se permiten entre 1 y 50 usuarios por importación.');
        return users;
      }
      content.querySelector('#ce-bulk-users').addEventListener('submit',async event=>{
        event.preventDefault();
        const form=event.currentTarget;
        const file=form.querySelector('input[name="file"]').files?.[0];
        const password=form.querySelector('input[name="password"]').value;
        const msg=form.querySelector('#ce-bulk-feedback');
        const button=form.querySelector('button[type="submit"]');
        if(!file||!password)return;
        button.disabled=true;
        msg.textContent='Registrando participantes...';
        try{
          if(file.size>60000)throw new Error('El archivo CSV supera el límite permitido.');
          const users=parseUsersCsv(await file.text());
          const response=await fetch('/api/admin/bulk-users',{
            method:'POST',credentials:'same-origin',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({users,password})
          });
          const result=await response.json();
          if(!response.ok)throw new Error(result.error||'No fue posible registrar los participantes.');
          msg.textContent='Importación finalizada: '+result.created+' nuevos, '+result.skipped+' ya registrados. Vuelve a abrir Participantes para verlos.';
          form.reset();
        }catch(err){msg.textContent=err.message||'Error al importar participantes.';}
        finally{button.disabled=false;}
      });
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
    showLoading('session');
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
