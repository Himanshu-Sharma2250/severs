import http from "node:http";

const host = 'localhost';
const port = 8000;

function requestListener(req, res) {
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment;filename=oceanpals.csv");
    res.writeHead(200);
    res.end(`id,name,email\n1,Sammy Shark, shark@ocean.com`);
};

const server = http.createServer(requestListener);
server.listen(port, host, function() {
    console.log(`Server is running on http://${host}:${port}`);
});
