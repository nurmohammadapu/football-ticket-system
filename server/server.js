const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const db = require('./database');
const auth = require('./auth');
const matches = require('./matches');
const tickets = require('./tickets');
const users = require('./users');

const PORT = process.env.PORT || 3002;

// Helper to parse JSON body
function getJsonBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                resolve(JSON.parse(body));
            } catch (error) {
                reject(error);
            }
        });
    });
}

// Initialize the database connection pool
db.initialize()
  .then(() => {
    const server = http.createServer(async (req, res) => {
      const parsedUrl = url.parse(req.url, true);
      const requestPath = parsedUrl.pathname;
      const requestMethod = req.method;
  
      console.log(`Incoming request: ${requestMethod} ${requestPath}`);
  
      // Set CORS headers
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');
      res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type');
      res.setHeader('Access-Control-Allow-Credentials', true);
  
      // Handle OPTIONS method for preflight requests
      if (requestMethod === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
      }
      // const url = req.url; // This line is the duplicate
  
      // API Routes
      console.log(`Checking API routes for: ${requestPath}`);
      if (requestPath.startsWith('/api/')) {
        console.log(`Matched API route prefix for: ${requestPath}`);
        if (requestPath === '/api/register' && requestMethod === 'POST') {
          console.log('Handling /api/register POST request');
          try {
            const { username, password, email } = await getJsonBody(req);
            const result = await auth.registerUser(username, password, email);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(result));
          } catch (error) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, message: error.message }));
          }
        } else if (requestPath === '/api/login' && requestMethod === 'POST') {
          try {
            const { username, password } = await getJsonBody(req);
            const result = await auth.loginUser(username, password);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(result));
          } catch (error) {
            res.writeHead(401, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, message: error.message }));
          }
        } else if (requestPath === '/api/matches/upcoming' && requestMethod === 'GET') {
          const result = await matches.getUpcomingMatches();
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(result));
        } else if (requestPath.match(/\/api\/matches\/(\d+)\/tickets/) && requestMethod === 'GET') {
          const matchId = requestPath.split('/')[3];
          const result = await tickets.getTicketsByMatchId(matchId);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(result));
        } else if (requestPath === '/api/tickets/buy' && requestMethod === 'POST') {
          try {
            const { userId, matchId, ticketCount } = await getJsonBody(req);
            const result = await tickets.purchaseTickets(userId, matchId, ticketCount);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(result));
          } catch (error) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, message: error.message }));
          }
        } else if (requestPath.match(/\/api\/users\/(\d+)/) && requestMethod === 'GET') {
          const userId = requestPath.split('/')[3];
          const result = await users.getUserById(userId);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(result));
        } else if (requestPath === '/api/user' && requestMethod === 'GET') {
          // Placeholder for fetching current user data
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, user: { id: 1, username: 'testuser' } }));
        } else {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, message: 'API Endpoint Not Found' }));
        }
      } else { // Serve static files from the 'public' directory
        console.log('Serving static file for URL:', requestPath);
        let filePath = path.join(__dirname, '..', 'public', requestPath === '/' ? 'index.html' : requestPath);
        console.log('Attempting to serve file:', filePath);

        const extname = String(path.extname(filePath)).toLowerCase();
        const mimeTypes = {
          '.html': 'text/html',
          '.js': 'text/javascript',
          '.css': 'text/css',
          '.json': 'application/json',
          '.png': 'image/png',
          '.jpg': 'image/jpg',
          '.gif': 'image/gif',
          '.svg': 'image/svg+xml',
          '.wav': 'audio/wav',
          '.mp4': 'video/mp4',
          '.woff': 'application/font-woff',
          '.ttf': 'application/font-ttf',
          '.eot': 'application/vnd.ms-fontobject',
          '.otf': 'application/font-otf',
          '.wasm': 'application/wasm'
        };

        const contentType = mimeTypes[extname] || 'application/octet-stream';

        fs.readFile(filePath, (error, content) => {
          if (error) {
            console.error('Error reading file:', error);
            if (error.code == 'ENOENT') {
              fs.readFile(path.join(__dirname, '..', 'public', '404.html'), (error, content) => {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end(content, 'utf-8');
              });
            } else {
              res.writeHead(500);
              res.end('Sorry, check with the site admin for error: ' + error.code + ' ..\n');
            }
          } else {
            if (contentType === 'text/css') {
              // console.log(`Serving CSS file: ${filePath}`);
            }
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
          }
        });
      }
    });

    server.on('clientError', (err, socket) => {
      console.error('Client error:', err);
      socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
    });

    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

    process.on('SIGTERM', async () => {
      console.log('Received SIGTERM. Closing database connection pool.');
      await db.close();
      console.log('Server closed.');
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      console.log('Received SIGINT. Closing database connection pool.');
      await db.close();
      console.log('Server closed.');
      process.exit(0);
    });
  })
  .catch(err => {
    console.error('Error initializing database connection pool:', err);
    process.exit(1);
  });