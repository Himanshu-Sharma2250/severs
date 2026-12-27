import http from "node:http";

const host = 'localhost';
const port = 8000;

function requestListener(req, res) {
    res.setHeader("Content-Type", "application/json");
    res.writeHead(200);
    // The response must always be string because
    // The http module only accepts strings or Buffers. If you try res.end({ message: "test" })
    res.end(`{"message": "This is a JSON response"}`);
};

const server = http.createServer(requestListener);
server.listen(port, host, function() {
    console.log(`Server is running on http://${host}:${port}`);
});
