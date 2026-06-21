"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectToMongo = connectToMongo;
exports.getDb = getDb;
exports.pingDb = pingDb;
exports.closeMongo = closeMongo;
const mongodb_1 = require("mongodb");
const config_1 = __importDefault(require("../config"));
let client = null;
async function connectToMongo() {
    if (client) {
        return client;
    }
    const options = {
        serverSelectionTimeoutMS: 10000,
    };
    const shouldUseTls = config_1.default.mongoTls || config_1.default.mongoUri.startsWith('mongodb+srv://');
    if (shouldUseTls) {
        options.tls = true;
    }
    if (config_1.default.mongoTlsAllowInvalidCertificates) {
        options.tlsAllowInvalidCertificates = true;
    }
    client = new mongodb_1.MongoClient(config_1.default.mongoUri, options);
    try {
        await client.connect();
    }
    catch (err) {
        // rethrow after logging for clarity
        // eslint-disable-next-line no-console
        console.error('MongoClient.connect error:', err);
        throw err;
    }
    return client;
}
function getDb() {
    if (!client)
        throw new Error('Mongo client not connected');
    return client.db(config_1.default.mongoDbName);
}
async function pingDb() {
    const c = await connectToMongo();
    const db = c.db(config_1.default.mongoDbName);
    // Use command ping for a lightweight check
    return db.command({ ping: 1 });
}
async function closeMongo() {
    if (client) {
        await client.close();
        client = null;
    }
}
