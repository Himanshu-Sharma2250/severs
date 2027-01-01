import http from "node:http";
import cron from 'node-cron';

const host = "localhost";
const port = 8000;

const slaveNodes = [
    { name: "slaveNode1", baseUrl: "http://localhost:3000", health: "HEALTHY", responseTimeInMilliSecond: null },
    { name: "slaveNode2", baseUrl: "http://localhost:4000", health: "HEALTHY", responseTimeInMilliSecond: null },
];

async function checkHealth(node) {
    const start = performance.now();
    try {
        const response = await fetch(`${node.baseUrl}/health`, {
            signal: AbortSignal.timeout(5000), // don't wait forever on a stuck node
        });
        const data = await response.json();
        node.health = response.ok && data.success ? "HEALTHY" : "NOT HEALTHY";
    } catch {
        // connection refused, timeout or invalid JSON
        node.health = "NOT HEALTHY";
    }

    const end = performance.now();
    const responseTime = end - start;
    node.responseTimeInMilliSecond = responseTime.toFixed(2);

    console.log(`${node.name}: ${node.health}`);
    console.log(`${node.name} - Response Time: ${node.responseTimeInMilliSecond}`);
}

const checkAll = () => Promise.all(slaveNodes.map(checkHealth));

function requestListener(req, res) {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
        res.statusCode = 204;
        return res.end();
    }

    const host = req.headers.host || `localhost:8000`;
    const url = new URL(req.url, `http://${host}`);

    switch (url.pathname) {
        case '/books': 
            if (req.method !== 'GET') {
                res.writeHead(405, { 'Allow': 'GET' });
                return res.end(JSON.stringify({ error: "This method is not Allowed" }));
            }

            if (slaveNodes[0].health === "HEALTHY") {
                if (slaveNodes[1].responseTimeInMilliSecond < slaveNodes[0].responseTimeInMilliSecond) {
                    res.writeHead(200);
                    return res.end(JSON.stringify({ success: true, url: `${slaveNodes[0].baseUrl}/books` }));
                }
            }
            else if (slaveNodes[1].health === "HEALTHY") {
                if (slaveNodes[0].responseTimeInMilliSecond < slaveNodes[1].responseTimeInMilliSecond) {
                    res.writeHead(200);
                    return res.end(JSON.stringify({ success: true, url: `${slaveNodes[1].baseUrl}/books` }));
                }
            }
            else {
                res.writeHead(500);
                return res.end(JSON.stringify({ success: false, message: "All slave servers are unhealthy" }))
            }
    }

    // res.end(JSON.stringify(slaveNodes));
}

const masterNode = http.createServer(requestListener);

masterNode.listen(port, host, function () {
    console.log(`Master Node is listening at http://${host}:${port}`);
    checkAll();                          // check once at startup
    cron.schedule("* * * * *", checkAll); // then every minute
});
