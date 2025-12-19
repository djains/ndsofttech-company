/**
 * Enhanced logging utility for debugging
 * Ensures all logs are visible and formatted consistently
 */

export class Logger {
  /**
   * Regular log message
   */
  static log(component: string, message: string, ...args: any[]) {
    console.log(`📝 [${component}] ${message}`, ...args);
  }

  /**
   * Success message
   */
  static success(component: string, message: string, ...args: any[]) {
    console.log(`✅ [${component}] ${message}`, ...args);
  }

  /**
   * Info message
   */
  static info(component: string, message: string, ...args: any[]) {
    console.info(`ℹ️ [${component}] ${message}`, ...args);
  }

  /**
   * Warning message - ALWAYS VISIBLE
   */
  static warn(component: string, message: string, ...args: any[]) {
    console.warn(`⚠️ [${component}] ${message}`, ...args);
  }

  /**
   * Error message - ALWAYS VISIBLE
   */
  static error(component: string, message: string, ...args: any[]) {
    console.error(`❌ [${component}] ${message}`, ...args);
  }

  /**
   * Debug message with detailed data
   */
  static debug(component: string, message: string, data?: any) {
    console.log(`🔍 [${component}] ${message}`);
    if (data !== undefined) {
      console.log(`🔍 [${component}] Data:`, JSON.stringify(data, null, 2));
    }
  }

  /**
   * Section header for major operations
   */
  static section(component: string, title: string) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🎯 [${component}] ${title}`);
    console.log(`${'='.repeat(60)}\n`);
  }

  /**
   * Step in a process
   */
  static step(component: string, stepNumber: number, message: string) {
    console.log(`📍 [${component}] Step ${stepNumber}: ${message}`);
  }
}

// Export convenience methods
export const log = Logger.log;
export const success = Logger.success;
export const info = Logger.info;
export const warn = Logger.warn;
export const error = Logger.error;
export const debug = Logger.debug;
export const section = Logger.section;
export const step = Logger.step;
