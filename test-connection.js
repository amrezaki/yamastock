#!/usr/bin/env node

// Simple connection test script for the Spring backend
const axios = require('axios');

async function testConnection() {
  console.log('🔍 Testing API connections...\n');
  
  const urls = [
    'http://localhost:8082/api/public/products',
    'http://192.168.1.16:8082/api/public/products',
    'http://127.0.0.1:8082/api/public/products'
  ];
  
  for (const url of urls) {
    try {
      console.log(`Testing: ${url}`);
      const response = await axios.get(url, { timeout: 5000 });
      console.log(`✅ SUCCESS: ${response.data.count} products found\n`);
      return url; // Return the working URL
    } catch (error) {
      console.log(`❌ FAILED: ${error.message}\n`);
    }
  }
  
  return null;
}

async function main() {
  const workingUrl = await testConnection();
  
  if (workingUrl) {
    console.log('🎉 Working URL found:', workingUrl);
    console.log('\n📝 To fix the app, update the API configuration to use this URL');
  } else {
    console.log('❌ No working URL found. Check if the server is running.');
  }
}

main().catch(console.error);
