/**
 * Development Logging Demo Component
 *
 * This component demonstrates how to use the development logging utilities
 * in React components. It shows various logging scenarios and provides
 * interactive examples for testing the logging system.
 *
 * @author Augment-UI Team
 * @version 1.0.0
 */

'use client';

import React, {useState, useEffect} from 'react';
import {
    DevLogger,
    useDevComponentLogging,
    useDevPerformance,
    useDevUserLogging,
    useDevStateLogging
} from '@/lib/utils/dev-logger';
import {Button} from '@/components/ui/button';

interface DevLoggingDemoProps {
    title?: string;
}

export function DevLoggingDemo({title = 'Development Logging Demo'}: DevLoggingDemoProps) {
    const [count, setCount] = useState(0);
    const [data, setData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // Use development logging hooks
    useDevComponentLogging('DevLoggingDemo', {title, count});
    const {measureAsync} = useDevPerformance('DevLoggingDemo');
    const {logClick, logInput, logNavigation} = useDevUserLogging('DevLoggingDemo');
    const {logStateChange} = useDevStateLogging('DevLoggingDemo');

    // Log component mount
    useEffect(() => {
        DevLogger.info('DevLoggingDemo component mounted', {
            title,
            timestamp: new Date().toISOString()
        });
    }, [title]);

    // Log state changes
    useEffect(() => {
        logStateChange('count-updated', {count}, {count: count - 1});
    }, [count, logStateChange]);

    // Simulate API call with logging
    const simulateApiCall = async () => {
        setIsLoading(true);
        logClick('simulate-api-button');

        try {
            const result = await measureAsync('simulate-api-call', async () => {
                // Simulate API delay
                await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

                // Simulate potential error
                if (Math.random() < 0.3) {
                    throw new Error('Simulated API error');
                }

                return {
                    id: Math.random().toString(36).substr(2, 9),
                    timestamp: new Date().toISOString(),
                    data: `API Response ${count}`
                };
            });

            setData(prev => [...prev, result]);
            DevLogger.success('API call completed successfully', {result});

        } catch (error) {
            DevLogger.error('API call failed', {
                error: error instanceof Error ? error.message : String(error),
                count
            }, error instanceof Error ? error : new Error(String(error)));
        } finally {
            setIsLoading(false);
        }
    };

    // Log different types of messages
    const logMessages = () => {
        DevLogger.group('Logging Examples', () => {
            DevLogger.info('This is an info message', {example: true});
            DevLogger.warn('This is a warning message', {example: true});
            DevLogger.error('This is an error message', {example: true});
            DevLogger.debug('This is a debug message', {example: true});
            DevLogger.success('This is a success message', {example: true});
        });

        logClick('log-messages-button');
    };

    // Log performance metrics
    const logPerformance = () => {
        const startTime = Date.now();

        // Simulate some work
        setTimeout(() => {
            const duration = Date.now() - startTime;
            DevLogger.performance('Simulated Work', duration, {
                memoryUsage: typeof process !== 'undefined' && process.memoryUsage ? process.memoryUsage() : undefined,
                renderCount: count
            });
        }, 500);

        logClick('log-performance-button');
    };

    // Log user interactions
    const handleInputChange = (value: string) => {
        logInput('demo-input', value);
    };

    // Log table data
    const logTableData = () => {
        const tableData = [
            {id: 1, name: 'John Doe', email: 'john@example.com'},
            {id: 2, name: 'Jane Smith', email: 'jane@example.com'},
            {id: 3, name: 'Bob Johnson', email: 'bob@example.com'}
        ];

        DevLogger.table('User Data', tableData);
        logClick('log-table-button');
    };

    // Log component lifecycle
    const logLifecycle = () => {
        DevLogger.component('DevLoggingDemo', 'mounted', {
            title,
            count,
            dataLength: data.length
        });
        logClick('log-lifecycle-button');
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">{title}</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Logging */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Basic Logging</h3>
                    <div className="space-y-2">
                        <Button
                            onClick={logMessages}
                            variant="outlined"
                            className="w-full"
                        >
                            Log Different Message Types
                        </Button>

                        <Button
                            onClick={logPerformance}
                            variant="outlined"
                            className="w-full"
                        >
                            Log Performance Metrics
                        </Button>

                        <Button
                            onClick={logTableData}
                            variant="outlined"
                            className="w-full"
                        >
                            Log Table Data
                        </Button>

                        <Button
                            onClick={logLifecycle}
                            variant="outlined"
                            className="w-full"
                        >
                            Log Component Lifecycle
                        </Button>
                    </div>
                </div>

                {/* Interactive Examples */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Interactive Examples</h3>
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <Button
                                onClick={() => {
                                    setCount(prev => prev + 1);
                                    logClick('increment-button');
                                }}
                                variant="outlined"
                                size={"small"}
                            >
                                Increment Count
                            </Button>
                            <span className="text-sm text-gray-600">Count: {count}</span>
                        </div>

                        <input
                            type="text"
                            placeholder="Type something to log input..."
                            className="w-full p-2 border rounded"
                            onChange={(e) => handleInputChange(e.target.value)}
                        />

                        <Button
                            onClick={simulateApiCall}
                            disabled={isLoading}
                            variant="outlined"
                            className="w-full"
                        >
                            {isLoading ? 'Loading...' : 'Simulate API Call'}
                        </Button>
                    </div>
                </div>
            </div>

            {/* API Results */}
            {data.length > 0 && (
                <div className="mt-6">
                    <h3 className="text-lg font-semibold mb-2">API Call Results</h3>
                    <div className="bg-gray-100 p-4 rounded">
            <pre className="text-sm overflow-auto">
              {JSON.stringify(data, null, 2)}
            </pre>
                    </div>
                </div>
            )}

            {/* Instructions */}
            <div className="mt-6 p-4 bg-blue-50 rounded">
                <h4 className="font-semibold text-blue-900 mb-2">Instructions:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Open your browser's developer console to see the logged messages</li>
                    <li>• In development mode, you'll see colored, formatted log messages</li>
                    <li>• In QA mode, logs will also be written to files in the log/ directory</li>
                    <li>• In production mode, all development logging is disabled</li>
                    <li>• Try different buttons to see various logging scenarios</li>
                </ul>
            </div>
        </div>
    );
}

export default DevLoggingDemo;
