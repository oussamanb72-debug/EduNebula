const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting deployment to Vercel...');

try {
  // التحقق من وجود ملف التكوين
  if (!fs.existsSync(path.join(process.cwd(), 'vercel.json'))) {
    console.log('Creating vercel.json configuration...');
    fs.writeFileSync(
      path.join(process.cwd(), 'vercel.json'),
      JSON.stringify({
        version: 2,
        buildCommand: 'npm run build',
        outputDirectory: '.next',
        functions: {
          'app/api/**/*.js': {
            maxDuration: 30
          }
        },
        env: {
          // إضافة المتغيرات البيئية المطلوبة
        }
      }, null, 2)
    );
  }

  // تنفيذ أوامر النشر
  console.log('Building project...');
  execSync('npm run build', { stdio: 'inherit' });

  console.log('Deploying to Vercel...');
  execSync('npx vercel --prod', { stdio: 'inherit' });

  console.log('✅ Deployment to Vercel completed successfully!');
} catch (error) {
  console.error('❌ Deployment failed:', error.message);
  process.exit(1);
}