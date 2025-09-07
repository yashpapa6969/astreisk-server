
const WebSocket = require("ws");
const http = require("http");
const fs = require("fs");

const PORT = process.env.PORT || 8080;

const server = http.createServer((req, res) => {
  if (req.url === "/healthz") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("ok");
    return;
  }
  res.writeHead(404);
  res.end();
});

const wss = new WebSocket.Server({ server });

server.listen(PORT, "0.0.0.0", () => {
  console.log(` WebSocket server running on ws://0.0.0.0:${PORT}/`);
});

wss.on("connection", (ws, req) => {
  console.log(" New Asterisk connection:", req.socket.remoteAddress);
  const filename = `call_${Date.now()}.raw`;
  const writeStream = fs.createWriteStream(filename);
  let totalBytes = 0;

  ws.on("message", (data) => {
    const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
    totalBytes += buf.length;
    writeStream.write(buf);
  });

  const iv = setInterval(() => {
    console.log(`${filename}: ${totalBytes} bytes so far`);
  }, 2000);

  ws.on("close", () => {
    clearInterval(iv);
    writeStream.end();
    console.log(` Connection closed, saved ${totalBytes} bytes to ${filename}`);
  });

  ws.on("error", (err) => {
    clearInterval(iv);
    writeStream.end();
    console.error(" WebSocket error:", err);
  });
});
