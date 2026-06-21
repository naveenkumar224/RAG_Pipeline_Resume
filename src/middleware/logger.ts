import pinoHttp from 'pino-http';
import pino from 'pino';

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

export const httpLogger = pinoHttp({ logger });

export default logger;
