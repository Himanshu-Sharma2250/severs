import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";

const host = 'localhost';
const port = 8000;

function requestListener(req, res) {
    const filePath = path.join(import.meta.dirname, "index.html");
    fs.readFile(filePath)
        .then(function (contents) {
            indexFile = contents;
            server.listen(port, host, function () {
                console.log(`Server is running on http://${host}:${port}`);
            })
        })
        .catch(function (err) {
            console.error(`Could not read index.html file: ${err}`);
            process.exit(1);
        });
};

const server = http.createServer(requestListener);
server.listen(port, host, function () {
    console.log(`Server is running on http://${host}:${port}`);
});
