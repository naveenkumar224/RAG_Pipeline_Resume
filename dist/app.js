"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const multer_1 = __importDefault(require("multer"));
const config_1 = __importDefault(require("./config"));
const requestId_1 = __importDefault(require("./middleware/requestId"));
const logger_1 = require("./middleware/logger");
const health_1 = __importDefault(require("./routes/health"));
const embeddings_1 = __importDefault(require("./routes/embeddings"));
const search_1 = __importDefault(require("./routes/search"));
const ingestionRoutes_1 = __importDefault(require("./routes/ingestionRoutes"));
const batchRoutes_1 = __importDefault(require("./routes/batchRoutes"));
const ApiError_1 = require("./errors/ApiError");
const app = express();
app.use(express.json({ limit: config_1.default.requestSizeLimit }));
app.use(requestId_1.default);
app.use(logger_1.httpLogger);
app.use('/v1/embeddings', embeddings_1.default);
app.use('/v1/health', health_1.default);
app.use('/v1/search', search_1.default);
app.use('/v1', ingestionRoutes_1.default);
app.use('/v1', batchRoutes_1.default);
// basic 404
app.use((req, res) => res.status(404).json({ error: 'not_found', meta: { path: req.path, requestId: req.requestId } }));
// error handler
app.use((err, req, res, _next) => {
    let status = 500;
    let errorCode = 'internal_server_error';
    let message = err.message || 'Internal server error';
    let details = undefined;
    if (err instanceof ApiError_1.ApiError) {
        status = err.status;
        errorCode = err.code;
        message = err.message;
        details = err.details;
    }
    else if (err instanceof multer_1.default.MulterError) {
        status = 400;
        errorCode = 'file_upload_error';
        message = err.message;
        details = { code: err.code };
    }
    const payload = {
        error: errorCode,
        message,
        status,
        requestId: req.requestId
    };
    if (details) {
        payload.details = details;
    }
    res.status(status).json(payload);
});
exports.default = app;
