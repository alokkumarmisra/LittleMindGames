"use strict";

const { createApp } = require("./server/app");

const port = Number.parseInt(process.env.PORT || "8000", 10);
const server = createApp();

server.on("error", (error) => {
  if (error && error.code === "EADDRINUSE") {
    console.error("");
    console.error(`[Little Mind Games] Port ${port} is already in use —`);
    console.error("another instance of the game server is probably still running.");
    console.error("");
    console.error("Either stop that instance (close its terminal, or run:");
    console.error(`  netstat -ano | findstr :${port}   then   taskkill /PID <pid> /F`);
    console.error(`or start this one on a free port (PORT=${port + 1} npm start).`);
    console.error("");
    process.exit(1);
  }
  throw error;
});

server.listen(port, () => {
  console.log(`Little Mind Games is running at http://localhost:${port}`);
});
