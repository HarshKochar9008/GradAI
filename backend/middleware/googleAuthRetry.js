const { googleAuthLimiter } = require('./rateLimiter');

// Middleware to handle Google OAuth rate limiting with retry logic
const googleAuthRetryMiddleware = (req, res, next) => {
  // Check if this is a rate limit error from Google
  const originalSend = res.send;
  
  res.send = function(data) {
    // If we get a rate limit error, provide helpful information
    if (res.statusCode === 429) {
      const retryAfter = res.get('Retry-After') || 900; // Default to 15 minutes
      
      const errorResponse = {
        error: 'Google OAuth rate limit exceeded',
        message: 'Too many authentication requests. Please try again later.',
        retryAfter: parseInt(retryAfter),
        suggestions: [
          'Wait 15-30 minutes before trying again',
          'Clear your browser cache and cookies',
          'Try using an incognito/private browser window',
          'Check your Google Cloud Console OAuth configuration'
        ]
      };
      
      return originalSend.call(this, JSON.stringify(errorResponse));
    }
    
    return originalSend.call(this, data);
  };
  
  next();
};

module.exports = { googleAuthRetryMiddleware };
