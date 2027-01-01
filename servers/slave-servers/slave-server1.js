import http from "node:http";

const host = "localhost";
const port = 3000;

const books = [
    { title: "The Alchemist", author: "Paulo Coelho", year: 1988 },
    { title: "The Prophet", author: "Kahlil Gibran", year: 1923 }
];

const requestListener = async function(req, res) {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
        res.statusCode = 204;
        return res.end();
    }

    const host = req.headers.host || "localhost:3000";
    const url = new URL(req.url, `http://${host}`);

    switch (url.pathname) {
        case '/health': 
            if (req.method !== 'GET') {
                res.writeHead(405, { 'Allow': 'GET' });
                return res.end(JSON.stringify({ error: "This method is not Allowed" }));
            }

            res.writeHead(200);
            return res.end(JSON.stringify({ success: true, health: "OK", message: "Slave Node 1 is healthy", slaveNode: 1 }));
        case '/books': 
            if (req.method !== 'GET') {
                res.writeHead(405, { 'Allow': 'GET' });
                return res.end(JSON.stringify({ error: "This method is not Allowed" }));
            }
            res.writeHead(200);
            return res.end(JSON.stringify({ success: true, message: "Books fetched successfully", books: books, node: "Slave Node 2" }));
    }
};

const slaveNode1 = http.createServer(requestListener);

slaveNode1.listen(port, host, function () {
    console.log(`Slave Node 1 is listening at http://${host}:${port}`);
});
