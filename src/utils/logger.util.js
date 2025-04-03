import { blue, green, magenta, red, yellow } from 'colorette';
import * as sourceMapSupport from 'source-map-support';
import { createLogger, format, transports } from 'winston';
import util from 'util'
import { environment } from '../constant/environments.js';
import envKeys from '../config/env.config.js';
import { fileURLToPath } from "url";
import path from "path";

// Define __dirname manually for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

sourceMapSupport.install();

const colorizeLevel = (level) => {
    switch (level) {
        case 'ERROR':
            return red(level)
        case 'INFO':
            return blue(level)
        case 'WARN':
            return yellow(level)
        default: 
            return level
    }
};

const consoleLogFormat = format.printf((info) => {
    const { level, message, timestamp, meta = {} } = info;

    const customLevel = colorizeLevel(level.toUpperCase())
    const customTimeStamp = green(timestamp)

    const customMessage = message

    const customMeta = util.inspect(meta, {
        showHidden: false,
        depth: null,
        colors: true
    })

    const customLog = `${customLevel} [${customTimeStamp}] ${customMessage}\n${magenta('META')} ${customMeta}\n`;
    return customLog
})

const consoleTransport = () => {
    if(envKeys.ENV === environment.DEVELOPMENT){
        return [
            new transports.Console({
                level: 'debug',
                format: format.combine(format.timestamp(), consoleLogFormat)
            })
        ]
    }
    return []
}

const fileLogFormat = format.printf((info) => {
    const { level, message, timestamp, meta = {} } = info;

    const logMeta = {}

     
    for (const [key, value] of Object.entries(meta)){
        if(value instanceof Error) {
            logMeta[key] = {
                name: value.name,
                message: value.message,
                trace: value.stack
            }
        } else {
            logMeta[key] = value
        }
    }

    const logData = {
        level: level.toUpperCase(),
        message,
        timestamp,
        meta: logMeta
    }

    return JSON.stringify(logData, null, 4)
})

const FileTransport = () => {
    return [
        new transports.File({
            filename: path.resolve(__dirname, '../../logs', `${envKeys.ENV}.log`),
            level: 'info',
            format: format.combine(format.timestamp(), fileLogFormat)
        })
    ]
}


export default createLogger({
    defaultMeta: {
        meta: {}
    },
    transports: [
        ...consoleTransport(),
        ...FileTransport()
    ]
})