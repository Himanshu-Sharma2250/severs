import http from "node:http";

const host = 'localhost';
const port = 8000;

const MAX_BODY = 1 * 1024 * 1024; // 1MB limit prevents memory exhaustion

const data = {};

function parseJSONBody(req, res) {
    return new Promise(function (resolve, reject) {
        let body = '';
        let received = 0;

        // Validate Content-Type before processing
        const contentType = req.headers['content-type'] || '';
        if (!contentType.startsWith('application/json')) {
            res.writeHead(415, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Unsupported Content-Type' }));
            return reject(new Error('Unsupported Content-Type'));
        }

        // Collect data chunks
        req.on('data', function (chunk) {
            received += chunk.length;

            // prevent memory exhaustion form huge payloads
            if (received > MAX_BODY) {
                res.writeHead(413, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Payload too large' }));
                req.destroy(); // Stop receiving more data
                return reject(new Error('Payload too large'));
            }
            body += chunk.toString(); // convert buffer to string
        });

        // All chunks received, now parse
        req.on('end', function () {
            try {
                if (!body) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify(new Error('Empty request body')));
                    return reject(new Error('Empty request body'));
                }

                const data = JSON.parse(body);

                // Validate it's an object (not a string, number, etc);
                if (typeof data !== 'object' || data === null || Array.isArray(data)) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: "Invalid JSON object" }));
                    return reject(new Error('Invalid JSON object'));
                }

                resolve(data);
            } catch (parseError) {
                // JSON.parse() throws for malformed JSON
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Malformed JSON' }));
                console.error("JSON parse error:", parseError.message);
            }
        });

        // Handle network errors
        req.on("error", function (error) {
            console.error('Request error:', error.message);
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Request error' }));
        });
    });
}

async function requestListener(req, res) {
    res.setHeader('Content-Type', 'application/json');

    if (req.method === 'POST' && req.url === '/books') {
        const bookData = await parseJSONBody(req, res);

        data.books = bookData;

        res.writeHead(201);
        res.end(JSON.stringify({success: true, message: 'Books created successfully', data: data}));
    }
};

const server = http.createServer(requestListener);
server.listen(port, host, function() {
    console.log(`Server is running on http://${host}:${port}`);
});
