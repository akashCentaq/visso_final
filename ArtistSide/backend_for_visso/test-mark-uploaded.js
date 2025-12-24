/**
 * Test script for the mark-uploaded endpoint
 * This demonstrates how an external server should call the endpoint
 */

const axios = require('axios');

// Configuration
const BASE_URL = `${process.env.BACKEND_URL || 'http://localhost:8000'}`; // Update with your server URL
const API_KEY = 'your-secure-random-api-key-here'; // Update with your actual API key
const EXTERNAL_ORDER_NUMBER = 'ORD-000004'; // Update with actual external order number to test

async function testMarkUploaded() {
  try {
    console.log('Testing mark-uploaded endpoint...');
    console.log(`External Order Number: ${EXTERNAL_ORDER_NUMBER}`);
    
    const response = await axios.post(
      `${BASE_URL}/api/externalOrder/mark-uploaded`,
      {
        externalOrderNumber: EXTERNAL_ORDER_NUMBER
      },
      {
        headers: {
          'x-api-key': API_KEY,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('\n✅ Success!');
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('\n❌ Error:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('Error:', error.message);
    }
  }
}

// Run the test
testMarkUploaded();
