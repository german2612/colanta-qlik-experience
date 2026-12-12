// El servidor devuelve el identificador público solo para perfiles vinculados.
window.COLANTA_QLIK_EMBED_CONFIG={clientId:""};
if(window.ColantaQlikClient) window.COLANTA_QLIK_EMBED_CONFIG.clientId=window.ColantaQlikClient;
window.colantaQlikToken=async function(){
  const response=await fetch('/api/auth/me?qlik=token',{
    method:'POST',headers:{'X-Qlik-Session':'1'},mode:'same-origin',
    credentials:'same-origin',cache:'no-store',redirect:'error'
  });
  const token=response.ok && (await response.json()).access_token;
  if(!token)throw new Error('Sesión de Qlik no disponible.');
  return token;
};
