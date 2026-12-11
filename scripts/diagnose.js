// scripts/diagnose.js
const path = require('path');
const fs = require('fs');

// Correctly resolve the path to the frontend's .env.local file
const frontendDir = path.resolve(__dirname, '..');
const envPath = path.join(frontendDir, '.env.local');

require('dotenv').config({ path: envPath });

console.log('🔍 ============ DIAGNOSIS ============');
console.log('📁 Frontend directory:', frontendDir);

// قراءة الملف .env.local مباشرة
console.log('📄 .env.local path:', envPath);

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  console.log('📋 .env.local content:');
  console.log(envContent);
} else {
  console.error('❌ .env.local not found!');
}

console.log('\n🔧 Process Environment:');
console.log('NEXT_PUBLIC_SANITY_PROJECT_ID:', process.env.NEXT_PUBLIC_SANITY_PROJECT_ID);
console.log('NEXT_PUBLIC_SANITY_DATASET:', process.env.NEXT_PUBLIC_SANITY_DATASET);
console.log('SANITY_API_TOKEN length:', process.env.SANITY_API_TOKEN?.length || 0);
console.log('SANITY_API_TOKEN first 10 chars:', process.env.SANITY_API_TOKEN?.substring(0, 10) + '...');

// اختبار الاتصال المباشر
async function testDirectConnection() {
  try {
    const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.replace(/"/g, '');
    const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.replace(/"/g, '');
    const token = process.env.SANITY_API_TOKEN?.replace(/"/g, '');
    
    if (!projectId || !dataset || !token) {
      console.error('❌ Missing required environment variables');
      return;
    }
    
    const query = encodeURIComponent('*[_type == "project"]{_id, title}');
    const url = `https://${projectId}.api.sanity.io/v2024-01-01/data/query/${dataset}?query=${query}`;
    
    console.log('\n🌐 Testing direct connection to Sanity...');
    console.log('URL:', url.substring(0, 100) + '...');
    
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    console.log('Status:', response.status, response.statusText);
    
    const data = await response.json();
    
    if (data.error) {
      console.error('❌ Sanity API Error:', data.error);
    } else {
      console.log(`✅ Success! Found ${data.result?.length || 0} projects`);
      if (data.result && data.result.length > 0) {
        console.log('Sample project:', data.result[0]);
      }
    }
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
  }
}

// تشغيل الاختبار
testDirectConnection();