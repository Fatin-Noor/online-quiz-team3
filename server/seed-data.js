import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
const dir=path.resolve('data'); fs.mkdirSync(dir,{recursive:true});
const write=(name,data)=>{const file=path.join(dir,name);let current=[];if(fs.existsSync(file)){try{current=JSON.parse(fs.readFileSync(file,'utf8'));}catch{current=[];}}if(!Array.isArray(current))current=[];const ids=new Set(current.map(x=>x.id));for(const item of data)if(!ids.has(item.id))current.push(item);fs.writeFileSync(file,JSON.stringify(current,null,2)+'\n');};
const hash=await bcrypt.hash('QuizDemo123',10);
write('users.json',[
 {id:'seed-teacher-1',name:'Demo Teacher',email:'teacher@quiz.local',password:hash,role:'teacher'},
 {id:'seed-student-1',name:'Demo Student One',email:'student1@quiz.local',password:hash,role:'student'},
 {id:'seed-student-2',name:'Demo Student Two',email:'student2@quiz.local',password:hash,role:'student'}
]);
write('quizzes.json',[{
 id:'seed-quiz-1',ownerId:'seed-teacher-1',title:'General Knowledge Demo Quiz',timeLimit:10,published:true,attemptCount:0,
 questions:[
  {id:'q1',text:'What is the capital of Bangladesh?',options:['Dhaka','Chattogram','Khulna','Rajshahi'],correctOption:0},
  {id:'q2',text:'Which planet is known as the Red Planet?',options:['Earth','Mars','Venus','Jupiter'],correctOption:1},
  {id:'q3',text:'How many days are in a leap year?',options:['364','365','366','367'],correctOption:2}
 ]
}]);
write('attempts.json',[]);
console.log('Shared demo data seeded. Teacher: teacher@quiz.local / QuizDemo123; students: student1@quiz.local and student2@quiz.local / QuizDemo123');
