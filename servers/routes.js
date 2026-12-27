import http from "node:http";

const host = 'localhost';
const port = 8000;

function requestListener(req, res) {};

const server = http.createServer(requestListener);
server.listen(port, host, function() {
    console.log(`Server is running on http://${host}:${port}`);
});
