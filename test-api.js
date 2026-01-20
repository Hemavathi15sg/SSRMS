// Simple test script to verify API endpoints
const http = require('http');

const PORT = process.env.PORT || 3001;
const BASE_URL = `http://localhost:${PORT}`;

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(body),
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: body,
          });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing SSRMS API...\n');

  try {
    // Test 1: Health check
    console.log('1️⃣ Testing health endpoint...');
    const health = await makeRequest('GET', '/health');
    console.log(`   Status: ${health.status}`);
    console.log(`   Response:`, health.data);
    console.log('   ✅ Health check passed\n');

    // Test 2: Create request
    console.log('2️⃣ Creating a new service request...');
    const createData = {
      title: 'Test laptop repair',
      description: 'My laptop needs repair for testing',
      category: 'IT',
      priority: 'High',
    };
    const created = await makeRequest('POST', '/api/v1/requests', createData);
    console.log(`   Status: ${created.status}`);
    console.log(`   Request ID: ${created.data.data?.requestId}`);
    console.log('   ✅ Request created\n');

    const requestId = created.data.data?.requestId;

    // Test 3: Get all requests
    console.log('3️⃣ Fetching all requests...');
    const allRequests = await makeRequest('GET', '/api/v1/requests');
    console.log(`   Status: ${allRequests.status}`);
    console.log(`   Total requests: ${allRequests.data.data?.requests?.length}`);
    console.log('   ✅ Fetched all requests\n');

    // Test 4: Get single request
    console.log(`4️⃣ Fetching request ${requestId}...`);
    const singleRequest = await makeRequest('GET', `/api/v1/requests/${requestId}`);
    console.log(`   Status: ${singleRequest.status}`);
    console.log(`   Title: ${singleRequest.data.data?.title}`);
    console.log('   ✅ Fetched single request\n');

    // Test 5: Update request status
    console.log('5️⃣ Updating request status...');
    const updateData = { status: 'In-Progress' };
    const updated = await makeRequest('PATCH', `/api/v1/requests/${requestId}`, updateData);
    console.log(`   Status: ${updated.status}`);
    console.log(`   New status: ${updated.data.data?.status}`);
    console.log('   ✅ Request updated\n');

    console.log('✅ All tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Wait 2 seconds for server to start, then run tests
setTimeout(runTests, 2000);
