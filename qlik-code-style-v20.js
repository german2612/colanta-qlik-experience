/* Qlik Studio Colanta — estándar de formato de Qlik Script v20.
 * Formato de lectura, sin cambios a expresiones ni filas INLINE.
 */
(function(){
 "use strict";
 const isCode=name=>/\.(qvs|qvf|qlik)$/i.test(name||"");
 const sourceClause=/^\s*(?:FROM|RESIDENT|WHERE|GROUP\s+BY|ORDER\s+BY|WHILE|AUTOGENERATE|INLINE)\b/i;
 const startLoad=/^(\s*)((?:(?:NoConcatenate|Concatenate(?:\s*\([^)]*\))?|MAPPING|DISTINCT|LEFT|RIGHT|INNER|OUTER|JOIN|KEEP)\s+)*)(LOAD|SQL\s+SELECT|SELECT)\b\s*(.*)$/i;
 function quoted(ch){return ch==="'"||ch==='"'||ch.charCodeAt(0)===96;}
 function topLevelSplit(text){
   const out=[];let buf="",depth=0,bracket=0,quote="";
   const s=String(text||"");
   for(let i=0;i<s.length;i++){
     const ch=s[i],next=s[i+1];
     if(quote){buf+=ch;if(ch===quote){if(next===quote){buf+=next;i++;}else quote="";}continue;}
     if(quoted(ch)){quote=ch;buf+=ch;continue;}
     if(ch==="["){bracket++;buf+=ch;continue;}
     if(ch==="]"&&bracket){bracket--;buf+=ch;continue;}
     if(!bracket&&(ch==="("||ch==="{")){depth++;buf+=ch;continue;}
     if(!bracket&&(ch===")"||ch==="}")){depth=Math.max(0,depth-1);buf+=ch;continue;}
     if(ch===","&&!depth&&!bracket){out.push(buf.trim()+",");buf="";continue;}
     buf+=ch;
   }
   if(buf.trim())out.push(buf.trim());
   return out;
 }
 function normalizeAlias(text){
   // Do not touch keywords contained in string literals or [field names].
   return String(text).split(/('(?:''|[^'])*'|"(?:\"\"|[^"])*"|\[[^\]]*\])/g)
      .map((part,index)=>index%2?part:part.replace(/\bAS\b/gi,"AS")).join("");
 }
 function cutSource(text){
   const s=String(text||"");let depth=0,bracket=0,quote="";
   for(let i=0;i<s.length;i++){
     const ch=s[i];
     if(quote){if(ch===quote){if(s[i+1]===quote)i++;else quote="";}continue;}
     if(quoted(ch)){quote=ch;continue;}
     if(ch==="["){bracket++;continue;}
     if(ch==="]"&&bracket){bracket--;continue;}
     if(!bracket&&(ch==="("||ch==="{")){depth++;continue;}
     if(!bracket&&(ch===")"||ch==="}")){depth=Math.max(0,depth-1);continue;}
     if(!depth&&!bracket&&i>0&&/\s/.test(s[i-1])&&sourceClause.test(s.slice(i)))
       return [s.slice(0,i).trim(),s.slice(i).trim()];
   }
   return [s.trim(),""];
 }
 function format(raw){
   const input=String(raw??"").replace(/\r\n?/g,"\n").replace(/\t/g,"    ").split("\n");
   const out=[],emit=(t,origin)=>out.push({text:String(t).replace(/[ \t]+$/,""),origin});
   const blank=()=>{if(out.length&&out[out.length-1].text!=="")emit("",null);};
   let fieldMode=false,inline=false;
   for(let n=0;n<input.length;n++){
     const origin=n+1,line=input[n],trimmed=line.trim();
     if(inline){emit(line,origin);if(/]\s*;/.test(line)){inline=false;blank();}continue;}
     if(!trimmed){blank();continue;}
     if(/^\s*(?:\/\/|--)/.test(line)){emit(line.trimEnd(),origin);continue;}
     if(/^[a-z_áéíóúüñ][\w.%áéíóúüñ-]*:\s*$/i.test(trimmed)){
       fieldMode=false;blank();emit(trimmed,origin);continue;
     }
     if(sourceClause.test(line)){
       fieldMode=false;emit(trimmed,origin);
       if(/INLINE\s*\[/i.test(trimmed)&&!/\]\s*;/.test(trimmed))inline=true;
       else if(/;\s*(?:\/\/.*)?$/.test(trimmed))blank();
       continue;
     }
     const start=line.match(startLoad);
     if(start){
       fieldMode=true;
       let head=(start[2]+start[3]).trim().replace(/\s+/g," ").replace(/SQL SELECT/i,"SQL SELECT");
       let rest=start[4]||"";
       // DISTINCT modifies LOAD/SELECT, it is not a field.
       if(/^DISTINCT\b/i.test(rest)){
         head+=" DISTINCT";
         rest=rest.replace(/^DISTINCT\b\s*/i,"");
       }
       if(/\bINLINE\s*\[/i.test(rest)){emit(head+" "+rest.trim(),origin);fieldMode=false;inline=!/\]\s*;/.test(rest);continue;}
       emit(head,origin);
       if(rest.trim()){
         const [fields,clause]=cutSource(rest);
         const semi=/;\s*$/.test(fields);
         const parts=topLevelSplit(semi?fields.replace(/;\s*$/,""):fields);
         for(const item of parts)emit("    "+normalizeAlias(item),origin);
         if(semi&&out.length)out[out.length-1].text+=";";
         if(clause){emit(clause,origin);fieldMode=false;}
         if(/;\s*$/.test(rest)){fieldMode=false;blank();}
       }
       continue;
     }
     if(fieldMode){
       const [fields,clause]=cutSource(trimmed);
       const semi=/;\s*$/.test(fields);
       const parts=topLevelSplit(semi?fields.replace(/;\s*$/,""):fields);
       for(const item of parts)emit("    "+normalizeAlias(item),origin);
       if(semi&&out.length)out[out.length-1].text+=";";
       if(clause){emit(clause,origin);fieldMode=false;}
       if(semi){fieldMode=false;blank();}
       continue;
     }
     const normalized=sourceClause.test(trimmed)
       ?trimmed.replace(/^(FROM|RESIDENT|WHERE|GROUP\s+BY|ORDER\s+BY)\b/i,x=>x.toUpperCase())
       :line.trimEnd();
     emit(normalized,origin);
     if(/;\s*(?:\/\/.*)?$/.test(trimmed)&&/^(?:STORE|DROP|LET|SET|EXIT|LIB|SQL|LOAD|END|TRACE)\b/i.test(trimmed))blank();
   }
   while(out.length&&!out[out.length-1].text)out.pop();
   const compact=[],remap={};
   for(const record of out){
     if(record.text===""&&(!compact.length||compact[compact.length-1].text===""))continue;
     if(record.text&&compact.length&&/;\s*$/.test(compact[compact.length-1].text)){
       compact.push({text:"",origin:null});
     }
     if(record.text&&/^\s*\[(?:lib:|\\)/i.test(record.text)
         &&compact.length&&/\bINTO\s*$/i.test(compact[compact.length-1].text)){
       record.text="    "+record.text.trim();
     }
     compact.push(record);
     if(record.origin&&!remap[record.origin])remap[record.origin]=compact.length;
   }
   return {code:compact.map(x=>x.text).join("\n"),lineMap:remap,lines:compact.length};
 }
 const modules=window.QLIK_LEARNING?.modules||[];
 const cases=window.QLIK_TECH_CASES||[];
 let concepts=0,core=0;
 for(const module of modules)for(const c of module.concepts||[]){
   if(c.audit?.kind==="ux"||c.audit?.kind==="expression")continue;
   if(typeof c.before==="string"){
     const styled=format(c.before);
     c.before=styled.code;
     if(c.codeRiskLine)c.codeRiskLine=styled.lineMap[c.codeRiskLine]||c.codeRiskLine;
     concepts++;
   }
   if(typeof c.after==="string"){
     const styled=format(c.after);
     c.after=styled.code;
     if(c.codeFixLine)c.codeFixLine=styled.lineMap[c.codeFixLine]||c.codeFixLine;
   }
 }
 for(const item of cases)for(const kind of ["risk","solution"]){
   const collection=item[kind];if(!collection?.files)continue;
   const maps=[];
   collection.files.forEach((file,i)=>{
     if(!isCode(file.name))return;
     const styled=format(file.code);file.code=styled.code;
     maps[i]=styled.lineMap;core++;
   });
   const annotations=kind==="risk"?collection.risk?.findings:collection.solution?.phases;
   for(const marker of annotations||[]){
     const target=maps[marker.file];
     if(target)marker.line=target[marker.line]||marker.line;
   }
 }
 window.QLIK_CODE_STYLE={format,version:"20.0",formattedConcepts:concepts,formattedFiles:core};
})();
