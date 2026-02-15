// utils/networkUtils.js - FIXED VERSION
const ipaddr = require('ipaddr.js');

// Define internal networks
const INTERNAL_NETWORKS = [
  '127.0.0.1/32',      // Localhost IPv4
  '::1/128',           // IPv6 localhost
  '192.168.0.0/16',    // Private network range
  '10.0.0.0/8',        // Private network range
  '172.16.0.0/12',     // Private network range
];

/**
 * Check if an IP address is internal
 */
function isInternalIP(ipString) {
  if (!ipString) return false;
  
  try {
    // Clean up the IP (remove IPv4-mapped IPv6 prefix)
    let cleanIP = ipString.replace(/^::ffff:/, '');
    
    // CRITICAL FIX: Don't split on ':' for IPv6 addresses!
    // Only remove port for IPv4 addresses (they have a single colon for port)
    // IPv6 addresses have multiple colons, so we need to be smarter
    if (cleanIP.includes(':') && !cleanIP.includes('[')) {
      // If it's an IPv6 address (multiple colons), leave it alone
      // If it's IPv4 with port like "127.0.0.1:3000", remove the port
      const colonCount = (cleanIP.match(/:/g) || []).length;
      if (colonCount === 1) {
        // Single colon = IPv4 with port
        cleanIP = cleanIP.split(':')[0];
      }
      // Multiple colons = IPv6, keep as is
    }
    
    // Handle localhost explicitly BEFORE parsing
    if (cleanIP === 'localhost' || cleanIP === '127.0.0.1' || cleanIP === '::1') {
      console.log('✓ Localhost detected - treating as INTERNAL');
      return true;
    }
    
    // Parse the IP address
    const addr = ipaddr.process(cleanIP);
    
    // Check if it's a loopback address
    if (addr.range() === 'loopback') {
      console.log('✓ Loopback address detected - treating as INTERNAL');
      return true;
    }
    
    // Check against internal networks
    for (const network of INTERNAL_NETWORKS) {
      try {
        const range = ipaddr.parseCIDR(network);
        
        if (addr.kind() === range[0].kind() && addr.match(range)) {
          console.log(`✓ Matched internal network: ${network}`);
          return true;
        }
      } catch (err) {
        console.error(`Error checking network ${network}:`, err.message);
      }
    }
    
    console.log('✗ No internal network match found');
    return false;
  } catch (error) {
    console.error('Error processing IP:', error);
    return false;
  }
}

/**
 * Get user type from request
 */
function getUserType(req) {
  // Allow testing override - useful for local development
  if (req.query.testUserType) {
    const testType = req.query.testUserType.toLowerCase();
    if (testType === 'internal' || testType === 'external') {
      return testType;
    }
  }
  
  // Get IP from request
  const ip = req.ip || 
             req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
             req.connection.remoteAddress ||
             req.socket.remoteAddress;
  
  console.log('Detected IP:', ip);
  
  const isInternal = isInternalIP(ip);
  console.log('Is internal:', isInternal);
  
  return isInternal ? 'internal' : 'external';
}

/**
 * Get client IP address
 */
function getClientIP(req) {
  return req.ip || 
         req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
         req.connection.remoteAddress ||
         req.socket.remoteAddress;
}

module.exports = {
  isInternalIP,
  getUserType,
  getClientIP,
  INTERNAL_NETWORKS
};
