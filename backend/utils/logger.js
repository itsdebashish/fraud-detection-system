/**
 * Logger Utility
 * Provides logging functionality across the application
 */

const fs = require('fs');
const path = require('path');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

class Logger {
    
    constructor() {
        this.level = process.env.LOG_LEVEL || 'info';
        this.levels = {
            debug: 0,
            info: 1,
            warn: 2,
            error: 3
        };
    }
    
    log(level, message, data = null) {
        if (this.levels[level] >= this.levels[this.level]) {
            const timestamp = new Date().toISOString();
            const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
            
            console.log(logMessage);
            
            if (data) {
                console.log(JSON.stringify(data, null, 2));
            }
            
            // Write to file
            this.writeToFile(logMessage, data);
        }
    }
    
    debug(message, data = null) {
        this.log('debug', message, data);
    }
    
    info(message, data = null) {
        this.log('info', message, data);
    }
    
    warn(message, data = null) {
        this.log('warn', message, data);
    }
    
    error(message, data = null) {
        this.log('error', message, data);
    }
    
    writeToFile(message, data = null) {
        try {
            const logFile = path.join(logsDir, 'app.log');
            let content = message + '\n';
            if (data) {
                content += JSON.stringify(data, null, 2) + '\n';
            }
            fs.appendFileSync(logFile, content);
        } catch (err) {
            console.error('Failed to write to log file:', err);
        }
    }
}

module.exports = new Logger();
