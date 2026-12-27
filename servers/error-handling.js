import http from "node:http";
import fs from "node:fs/promises";

const host = 'localhost';
const port = 8000;

const connections = new Set();

// Simple logging utility
const log = {
    info: function(msg) {
        console.log(`[INFO] ${new Date().toISOString()} - ${msg}`);
    },
    error: function(msg) {
        console.error(`[ERROR] ${new Date().toISOString()} - ${msg}`);
    },
    warn: function(msg) {
        console.warn(`[WARN] ${new Date().toISOString()} - ${msg}`);
    },
};

async function requestListener(req, res) {
    try {
        log.info(`${req.method} ${req.url} - ${req.headers['user-agent'] || 'Unknown'}`);
        if (req.url === '/') {
            try {
                const data = await fs.readFile(import.meta.dirname + '/index.html');
                res.setHeader("Content-Type", "text/html");
                res.writeHead(200);
                res.end(data);
            } catch (error) {
                log.error('Failed to read index.html', error);
                res.writeHead(500);
                res.end('<h1>Internal Server Error</h1><p>Unable to load page.</p>');
            }
        }
        else if (req.url === '/error') {
            throw new Error('Simulated error for testing');
        }
        else {
            res.writeHead(404);
            res.end('<h1>Not Found</h1><p>The requested resource was not found.</p>');
        }
    } catch (error) {
        log.error('Unhandled error in request handler', error);
        const errorMessage = process.env.NODE_ENV !== 'production'
            ? error.message
            : 'An unexpected error occurred';
        res.writeHead(500);
        res.end(`<h1>Internal Server Error</h1><p>${errorMessage}</p>`);
    }
};

const server = http.createServer(requestListener);

// handle server level errors
server.on('error', function(error) {
    if (error.code === 'EADDRINUSE') {
        log.error(`Port ${port} is already in use`);
    }
    else {
        log.error("Server error", error);
    }
    process.exit(1);
});

server.on('clientError', function(err, socket) {
    log.warn('Client Error: ' + err.message);
    socket.end('HTTP/1.1 400 Bad Request\r\r\n');
});

server.on('connection', function(socket) {
    connections.add(socket);
    socket.on('close', function() {
        return connections.delete(socket);
    })
});

const shutdown = function(signal) {
    log.warn(`${signal} received: shutting down gracefully...`);
    server.close(function() {
        log.info('Server is closed.');
        process.exit(0);
    });
    setTimeout(function() {
        log.warn("Forcing socker close...");
        connections.forEach(s => s.destroy());
        process.exit(1);
    }, 10000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

server.listen(port, host, function() {
    log.info(`Server is running on http://${host}:${port}`);
});
