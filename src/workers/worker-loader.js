const path = require("node:path");
const { workerData } = require("node:worker_threads");
require("ts-node").register({ transpileOnly: true });
require(workerData.tsFile);
