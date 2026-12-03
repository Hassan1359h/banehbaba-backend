
const http = require('http');
const apiHandler = require('./api/index');

const PORT = Number(process.env.PORT) || 3000;
const MAX_BODY_SIZE = 25 * 1024 * 1024;

const server = http.createServer((req, res) => {
  const chunks = [];
  let size = 0;
  let rejected = false;

  req.on('data', (chunk) => {
    if (rejected) return;

    size += chunk.length;

    if (size > MAX_BODY_SIZE) {
      rejected = true;

      res.writeHead(413, {
        'Content-Type': 'application/json; charset=utf-8'
      });

      res.end(JSON.stringify({
        success: false,
        error: 'حجم درخواست بیش از حد مجاز است'
      }));

      return;
    }

    chunks.push(chunk);
  });

  req.on('end', async () => {
    if (rejected) return;

    try {
      const rawBody = Buffer.concat(chunks).toString('utf8');
      const contentType = req.headers['content-type'] || '';

      if (rawBody && contentType.includes('application/json')) {
        req.body = JSON.parse(rawBody);
      } else {
        req.body = {};
      }

      if (req.url === '/api') {
        req.url = '/api/';
      } else if (!req.url.startsWith('/api/')) {
        req.url = '/api' + (
          req.url.startsWith('/') ? req.url : '/' + req.url
        );
      }

      const response = {
        setHeader(name, value) {
          res.setHeader(name, value);
        },

        status(code) {
          res.statusCode = code;
          return this;
        },

        json(data) {
          if (!res.headersSent) {
            res.setHeader(
              'Content-Type',
              'application/json; charset=utf-8'
            );
          }

          res.end(JSON.stringify(data));
          return this;
        },

        end() {
          res.end();
          return this;
        }
      };

      await apiHandler(req, response);

      if (!res.writableEnded) {
        if (!res.headersSent) {
          res.writeHead(500, {
            'Content-Type': 'application/json; charset=utf-8'
          });
        }

        res.end(JSON.stringify({
          success: false,
          error: 'پاسخی از API دریافت نشد'
        }));
      }

    } catch (error) {
      console.error('Request error:', error);

      if (!res.headersSent) {
        res.writeHead(400, {
          'Content-Type': 'application/json; charset=utf-8'
        });
      }

      if (!res.writableEnded) {
        res.end(JSON.stringify({
          success: false,
          error: 'درخواست نامعتبر است'
        }));
      }
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Banehbaba API running on port ${PORT}`);
});

server.on('error', (error) => {
  console.error('Server startup error:', error);
  process.exit(1);
});
