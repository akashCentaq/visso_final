/**
 * Test script for External Revision Webhook
 * 
 * This script demonstrates how to send a revision request to the webhook endpoint.
 * 
 * Usage:
 * 1. Make sure your server is running
 * 2. Update the BASE_URL if needed
 * 3. Run: node test-revision-webhook.js
 */

const https = require('https');
const http = require('http');

// Configuration
const BASE_URL = 'http://localhost:3000'; // Update this to your server URL
const ENDPOINT = '/api/revisions/webhook';

// Test data
const testRevisionData = {
  organization: {
    id: "test_org_001",
    name: "Test Organization",
    contact_email: "testorg@example.com",
    contact_phone: "+1234567890",
    address: "123 Test Street, Test City, TC 12345"
  },
  requester: {
    id: "test_user_001",
    email: "testclient@example.com",
    full_name: "Test Client",
    role: "client"
  },
  external_order_id: "test_ext_order_001", // Optional - will link to external order if it exists
  service: {
    service_unique_id: "test_service_001",
    service_name: "Test Logo Design Service"
  },
  revision_notes: "Please change the logo color from red to blue and increase the font size of the company name by 20%. Also, adjust the spacing between elements.",
  for_version: 1,
  next_version: 2,
  reference_links: [
    {
      url: "https://example.com/color-reference",
      description: "Preferred blue color palette"
    },
    {
      url: "https://example.com/font-reference",
      description: "Font size examples"
    }
  ],
  files: [
    {
      file_name: "revision_feedback.pdf",
      file_type: "application/pdf",
      file_size: 1024000,
      storage_url: "https://storage.example.com/files/revision_feedback.pdf",
      storage_key: "revisions/test_001/revision_feedback.pdf",
      description: "Detailed revision feedback document"
    },
    {
      file_name: "color_reference.jpg",
      file_type: "image/jpeg",
      file_size: 512000,
      storage_url: "https://storage.example.com/files/color_reference.jpg",
      storage_key: "revisions/test_001/color_reference.jpg",
      description: "Visual reference for color changes"
    }
  ]
};

// Function to make HTTP/HTTPS request
function sendWebhook(url, data) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const client = isHttps ? https : http;
    
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(JSON.stringify(data))
      }
    };
    
    const req = client.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: parsedData
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: responseData
          });
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.write(JSON.stringify(data));
    req.end();
  });
}

// Main test function
async function testRevisionWebhook() {
  console.log('🚀 Testing External Revision Webhook...\n');
  console.log('📍 Endpoint:', BASE_URL + ENDPOINT);
  console.log('📦 Sending test revision data...\n');
  
  try {
    const response = await sendWebhook(BASE_URL + ENDPOINT, testRevisionData);
    
    console.log('📊 Response Status:', response.statusCode);
    console.log('📄 Response Body:');
    console.log(JSON.stringify(response.body, null, 2));
    
    if (response.statusCode === 201) {
      console.log('\n✅ SUCCESS! Revision request received successfully.');
      console.log('\n📋 Summary:');
      console.log('  - Revision ID:', response.body.data?.revisionRequest?.id || 'N/A');
      console.log('  - Requester:', response.body.data?.revisionRequest?.requester?.name || 'N/A');
      console.log('  - Organization:', response.body.data?.revisionRequest?.externalOrder?.organisationId || testRevisionData.organization.id);
      console.log('  - Created Organization:', response.body.data?.createdOrganisation);
      console.log('  - Created Requester:', response.body.data?.createdRequester);
      console.log('  - Created Service:', response.body.data?.createdService);
      console.log('  - Status:', response.body.data?.revisionRequest?.status || 'N/A');
      console.log('  - Files Uploaded:', response.body.data?.revisionRequest?.revisionFiles?.length || 0);
      console.log('  - Reference Links:', response.body.data?.revisionRequest?.revisionReferenceLinks?.length || 0);
    } else {
      console.log('\n❌ FAILED! Status:', response.statusCode);
      console.log('Error:', response.body.msg || 'Unknown error');
    }
    
  } catch (error) {
    console.log('\n❌ ERROR! Failed to send webhook:');
    console.error(error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Tip: Make sure your server is running on', BASE_URL);
    }
  }
}

// Run the test
console.log('═══════════════════════════════════════════════════════');
console.log('  External Revision Webhook Test');
console.log('═══════════════════════════════════════════════════════\n');

testRevisionWebhook();
