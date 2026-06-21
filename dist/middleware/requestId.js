"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = requestIdMiddleware;
const uuid_1 = require("uuid");
function requestIdMiddleware(req, res, next) {
    const id = req.headers['x-request-id'];
    const requestId = id || (0, uuid_1.v4)();
    // attach to request
    req.requestId = requestId;
    res.setHeader('x-request-id', requestId);
    next();
}
