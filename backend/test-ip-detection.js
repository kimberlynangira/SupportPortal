// test-ip-detection.js
// Direct test of the isInternalIP function

const { isInternalIP, getUserType } = require('./utils/networkUtils');

console.log('================================');
console.log('Direct Function Test');
console.log('================================\n');

// Test various IPs
const testIPs = [
  '::1',              // IPv6 localhost
  '127.0.0.1',        // IPv4 localhost
  'localhost',        // Hostname
  '192.168.1.100',    // Private network
  '10.0.0.5',         // Private network
  '8.8.8.8',          // Public IP (Google DNS)
  '203.0.113.1',      // Public IP
];

testIPs.forEach(ip => {
  const result = isInternalIP(ip);
  const status = result ? '✅ INTERNAL' : '❌ EXTERNAL';
  console.log(`${status} - ${ip}`);
});

console.log('\n================================');
console.log('Testing with mock request object');
console.log('================================\n');

// Test with mock request
const mockRequestInternal = {
  ip: '::1',
  headers: {},
  connection: {},
  query: {}
};

const mockRequestExternal = {
  ip: '8.8.8.8',
  headers: {},
  connection: {},
  query: {}
};

console.log('Mock internal request (::1):');
console.log('Result:', getUserType(mockRequestInternal));
console.log();

console.log('Mock external request (8.8.8.8):');
console.log('Result:', getUserType(mockRequestExternal));
console.log();

console.log('================================');
console.log('Test Complete');
console.log('================================');
