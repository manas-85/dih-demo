/**
 * Development Logging Demo API Route
 * 
 * This API route demonstrates how to use the development logging utilities
 * in Next.js API routes. It shows various logging scenarios and provides
 * endpoints for testing the logging system.
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

import { NextRequest, NextResponse } from 'next/server';
import { withDevErrorHandling } from '../../../../log/dev-nextjs-integration';

// Simulate some data processing
async function processData(data: any) {
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 500));
  
  // Simulate potential error
  if (Math.random() < 0.1) {
    throw new Error('Simulated processing error');
  }
  
  return {
    ...data,
    processed: true,
    timestamp: new Date().toISOString(),
    id: Math.random().toString(36).substr(2, 9)
  };
}

// GET endpoint - demonstrates basic logging
export const GET = withDevErrorHandling(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action') || 'default';
  
  // Log the request
  const devLogger = require('../../../../log/dev-logging-handler');
  devLogger.info('Dev Logging Demo API - GET Request', {
    action,
    url: request.url,
    userAgent: request.headers.get('user-agent'),
    timestamp: new Date().toISOString()
  });
  
  switch (action) {
    case 'info':
      devLogger.info('Demo info message', { action, timestamp: new Date().toISOString() });
      break;
      
    case 'warn':
      devLogger.warn('Demo warning message', { action, timestamp: new Date().toISOString() });
      break;
      
    case 'error':
      devLogger.error('Demo error message', { action, timestamp: new Date().toISOString() });
      break;
      
    case 'debug':
      devLogger.debug('Demo debug message', { action, timestamp: new Date().toISOString() });
      break;
      
    case 'success':
      devLogger.success('Demo success message', { action, timestamp: new Date().toISOString() });
      break;
      
    case 'performance':
      const startTime = Date.now();
      await new Promise(resolve => setTimeout(resolve, 1000));
      const duration = Date.now() - startTime;
      devLogger.performance('Demo Performance Test', duration, {
        action,
        memoryUsage: process.memoryUsage()
      });
      break;
      
    case 'table':
      const tableData = [
        { id: 1, name: 'John Doe', email: 'john@example.com' },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
        { id: 3, name: 'Bob Johnson', email: 'bob@example.com' }
      ];
      devLogger.table('Demo Table Data', tableData);
      break;
      
    case 'group':
      devLogger.group('Demo Log Group', () => {
        devLogger.info('Message 1 in group');
        devLogger.warn('Message 2 in group');
        devLogger.error('Message 3 in group');
      });
      break;
      
    default:
      devLogger.info('Default action executed', { action });
  }
  
  return NextResponse.json({
    success: true,
    action,
    message: `Demo action '${action}' completed successfully`,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// POST endpoint - demonstrates data processing with logging
export const POST = withDevErrorHandling(async (request: NextRequest) => {
  const devLogger = require('../../../../log/dev-logging-handler');
  
  try {
    const body = await request.json();
    
    devLogger.info('Dev Logging Demo API - POST Request', {
      body: body,
      url: request.url,
      timestamp: new Date().toISOString()
    });
    
    // Process the data
    const processedData = await processData(body);
    
    devLogger.success('Data processed successfully', {
      originalData: body,
      processedData: processedData
    });
    
    return NextResponse.json({
      success: true,
      message: 'Data processed successfully',
      data: processedData,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    devLogger.error('Data processing failed', {
      error: error instanceof Error ? error.message : String(error),
      url: request.url,
      timestamp: new Date().toISOString()
    }, error instanceof Error ? error : new Error(String(error)));
    
    return NextResponse.json({
      success: false,
      message: 'Data processing failed',
      error: error instanceof Error ? error.message : String(error),
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
});

// PUT endpoint - demonstrates error simulation
export const PUT = withDevErrorHandling(async (request: NextRequest) => {
  const devLogger = require('../../../../log/dev-logging-handler');
  
  const { searchParams } = new URL(request.url);
  const shouldError = searchParams.get('error') === 'true';
  
  devLogger.info('Dev Logging Demo API - PUT Request', {
    shouldError,
    url: request.url,
    timestamp: new Date().toISOString()
  });
  
  if (shouldError) {
    const error = new Error('Simulated error for testing');
    devLogger.error('Simulated error triggered', {
      shouldError,
      timestamp: new Date().toISOString()
    }, error);
    
    throw error;
  }
  
  return NextResponse.json({
    success: true,
    message: 'PUT request completed successfully',
    shouldError,
    timestamp: new Date().toISOString()
  });
});

// DELETE endpoint - demonstrates cleanup logging
export const DELETE = withDevErrorHandling(async (request: NextRequest) => {
  const devLogger = require('../../../../log/dev-logging-handler');
  
  devLogger.info('Dev Logging Demo API - DELETE Request', {
    url: request.url,
    timestamp: new Date().toISOString()
  });
  
  // Simulate cleanup
  await new Promise(resolve => setTimeout(resolve, 200));
  
  devLogger.success('Cleanup completed successfully', {
    timestamp: new Date().toISOString()
  });
  
  return NextResponse.json({
    success: true,
    message: 'Cleanup completed successfully',
    timestamp: new Date().toISOString()
  });
});
