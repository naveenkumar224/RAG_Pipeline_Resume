"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const config_1 = __importDefault(require("./config"));
const mongo_1 = require("./repositories/mongo");
const logger_1 = __importDefault(require("./middleware/logger"));
async function start() {
    try {
        await (0, mongo_1.connectToMongo)();
        const server = app_1.default.listen(config_1.default.port, () => {
            logger_1.default.info({ port: config_1.default.port }, 'Server listening');
        });
        const shutdown = async () => {
            logger_1.default.info('Shutting down');
            server.close();
            await (0, mongo_1.closeMongo)();
            process.exit(0);
        };
        process.on('SIGINT', shutdown);
        process.on('SIGTERM', shutdown);
    }
    catch (err) {
        logger_1.default.error({ err }, 'Failed to start server');
        process.exit(1);
    }
}
start();
