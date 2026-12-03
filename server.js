
const http = require('http');
const apiHandler = require('./api/index');

const PORT = process.env.PORT || 3000;
const MAX_BODY_SIZE = 25 * 1024 * 1024;

const server = http.createServer((req, res) => {
  const chunks = [];
  let size = 0;

  req.on('data', chunk => {
    size += chunk.length;

    if (size > MAX_BODY_SIZE) {
      res.writeHead(413, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'حجم درخواست بیش از حد مجاز است' }));
      req.destroy();
      return;
    }

    chunks.push(chunk);
  });

  req.on('end', async () => {
    try {
      const rawBody = Buffer.concat(chunks).toString('utf8');
      req.body = rawBody ? JSON.parse(rawBody) : {};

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
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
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

    } catch (error) {
      console.error('Server error:', error);

      if (!res.headersSent) {
        res.writeHead(400, {
          'Content-Type': 'application/json; charset=utf-8'
        });
      }

      if (!res.writableEnded) {
        res.end(JSON.stringify({ error: 'درخواست نامعتبر است' }));
      }
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Banehbaba API running on port ${PORT}`);
});
