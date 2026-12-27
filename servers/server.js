import http from "node:http";

const host = 'localhost';
const port = 8000;

// Request listener: handles every incoming HTTP request
function requestListener (req, res) {
    // Set HTTP status code to 200 (OK)
    res.writeHead(200);

    // Send the response body and close the connection
    res.end("My first http server!");
};

const server = http.createServer(requestListener);
server.listen(port, host, function(){
    console.log(`Server is running on http://${host}:${port}`);
});
