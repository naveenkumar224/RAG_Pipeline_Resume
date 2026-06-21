"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = __importDefault(require("../config"));
const mongo_1 = require("./mongo");
function getCollection() {
    return (0, mongo_1.getDb)().collection(config_1.default.mongoCollection);
}
class ResumeingestionRepository {
    async saveResume(document) {
        const doc = {
            ...document,
            createdAt: document.createdAt ?? new Date(),
            processedAt: document.processedAt ?? new Date()
        };
        const result = await getCollection().insertOne(doc);
        return {
            _id: result.insertedId,
            ...doc
        };
    }
}
exports.default = ResumeingestionRepository;
