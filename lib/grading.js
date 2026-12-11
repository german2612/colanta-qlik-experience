// Evaluaciones v13: todas las respuestas se validan y califican en servidor.
import { examBank, moduleTitles } from './assessment-bank-v13.js';
export const moduleNames=moduleTitles;
export function gradeAssessment(moduleId,answers){
 if(!Number.isInteger(moduleId)||moduleId<0||moduleId>=examBank.length)throw new Error('Módulo inválido');
 if(!answers||Array.isArray(answers)||typeof answers!=='object'||answers.version!=='v13'||!answers.responses||typeof answers.responses!=='object'||Array.isArray(answers.responses))throw new Error('Formato de evaluación inválido');
 const questions=examBank[moduleId];
 const selected=answers.responses;
 if(questions.some(q=>!Number.isInteger(selected[q.id])||selected[q.id]<0||selected[q.id]>=q.options.length))throw new Error('Debes responder las 10 preguntas antes de enviar');
 const metrics=questions.map((q,i)=>{
   const choice=selected[q.id];
   const passed=choice===q.correct;
   return {id:q.id,kind:'quiz-v13',label:(i+1)+'. '+q.topic,points:10,earned:passed?10:0,passed,choice,correctOption:q.correct,explanation:q.why};
 });
 const score=metrics.reduce((sum,m)=>sum+m.earned,0);
 return {moduleId,module:moduleTitles[moduleId],version:'v13',totalQuestions:10,correctAnswers:score/10,score,passed:score>=80,metrics};
}
