/* Colanta v46 · Corrección editorial sobre textos visibles, nunca sobre scripts Qlik.
 * En modelamiento y datos hablamos de "llaves"; "idea clave" sigue siendo correcto.
 * Se ejecuta antes de que se muestre cada vista, sin observadores ni trabajo continuo.
 */
(function(){
 "use strict";
 const excluded='pre,code,kbd,textarea,script,style,[contenteditable="true"],.qs-code-editor,.qs-code-scroll,.q26-code,.q27-code-view,.q44-code-column,.q27-code-line,.q21-code';
 function normalize(text){
  if(!text||!/\b(?:claves?|granos?)\b/i.test(text))return text;
  return text.replace(/\b(claves|clave|granos|grano)\b/gi,(word,_found,index,src)=>{
   const before=src.slice(Math.max(0,index-60),index);
   if(/^clave$/i.test(word)&&/\b(?:idea|pregunta|punto|factor|aspecto|mensaje|palabra|pieza|dato|elemento|es|muy|resulta)\s+$/i.test(before))return word;
   const term=word.toLowerCase();
   const next=term==="clave"?"llave":term==="claves"?"llaves":term==="grano"?"nivel de detalle":"niveles de detalle";
   return word[0]===word[0].toUpperCase()?next.charAt(0).toUpperCase()+next.slice(1):next;
  });
 }
 function apply(root){
  if(!root||!root.ownerDocument||!root.ownerDocument.createTreeWalker)return 0;
  const doc=root.ownerDocument;
  const walker=doc.createTreeWalker(root,4);
  const nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  let changed=0;
  for(const node of nodes){
   if(!node.parentElement||node.parentElement.closest(excluded))continue;
   const updated=normalize(node.nodeValue);
   if(updated!==node.nodeValue){node.nodeValue=updated;changed++;}
  }
  return changed;
 }
 window.COLANTA_TERMINOLOGY_V46={apply,normalize,version:"46.0"};
})();
