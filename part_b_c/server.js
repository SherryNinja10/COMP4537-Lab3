import http from 'node:http'
import fs from 'node:fs/promises'
import utils from './modules/utils.js'
import { messages } from './locals/en/en.js';

const server = http.createServer(async (req, res) => {
    const myURL = new URL(req.url, `http://${req.headers.host}`);

    const path = myURL.pathname;
    const name = myURL.searchParams.get('name');
    const text = myURL.searchParams.get('text');

    if (path === "/") {
        res.writeHead(200, {'Content-Type': 'text/html'});
        res.end(`
            <h1>This server is up and running. Here are the following paths you can go too:</h>
            <h1>Go to the path /getDate?name=(enter your name)</h1>
            <h1>Go to the path /writeFile?text=(enter your text here)</h1>
        `)
    } else if (path === "/getDate" && name) {
        const utils_instance = new utils();
        const datetime = utils_instance.getDate();

        const responseMessage = messages.greeting.replace("%1", name).replace("%2", datetime)
        res.writeHead(200, {'Content-Type': 'text/html'});
        res.end(`
            <p style="color: blue;">${responseMessage}</p>
        `)
    } else if (path === "/writeFile" && text) {
        await fs.appendFile('./file.txt', `${text}\n`)

        res.writeHead(301, {
            'location': '/'
        });

        res.end();
    } else if (path.startsWith("/readFile/")) {
        const fileName = path.split("/").pop(); 
        const filePath = `./${fileName}`;

        try {

            const data = await fs.readFile(filePath, 'utf-8');
            
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(`<h3>Content of ${fileName}:</h3><pre>${data}</pre>`);

        } catch (err) {

            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end(`<h1>404 Error: File "${fileName}" not found.</h1>`);
        }

    } else {
        res.writeHead(404, {'Content-Type': 'text/plain'});
        res.end('404 Not Found');
    }
});

server.listen(3000, () => {
    console.log('Server running at http://localhost:3000/');
});