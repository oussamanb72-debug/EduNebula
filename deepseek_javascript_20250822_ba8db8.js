const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const questions = [
  'NEXT_PUBLIC_FIREBASE_API_KEY: ',
  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: ',
  // ... جميع المتغيرات الأخرى
];

const answers = {};

function askQuestion(i) {
  if (i >= questions.length) {
    // إنشاء محتوى ملف .env
    let envContent = '';
    for (const [key, value] of Object.entries(answers)) {
      envContent += `${key}=${value}\n`;
    }
    
    // كتابة الملف
    fs.writeFileSync('.env.local', envContent);
    console.log('تم إنشاء ملف .env.local بنجاح!');
    rl.close();
    return;
  }
  
  rl.question(questions[i], (answer) => {
    answers[questions[i].split(': ')[0]] = answer;
    askQuestion(i + 1);
  });
}

console.log('مرحبًا! دعنا نساعدك في إعداد متغيرات البيئة للمشروع.');
askQuestion(0);