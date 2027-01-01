"use strict";

const { createApp } = require("./server/app");

const port = Number.parseInt(process.env.PORT || "8000", 10);
const server = createApp();

server.listen(port, () => {
  console.log(`Little Mind Games is running at http://localhost:${port}`);
});
