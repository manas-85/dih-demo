'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api/client';
import { createRateLimiter } from '@/lib/utils/rateLimiter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface RateLimiterStatus {
  queueLength: number;
  tokensAvailable: number;
  maxTokens: number;
  isProcessing: boolean;
}

export const RateLimitingDemo: React.FC = () => {
  const [status, setStatus] = useState<RateLimiterStatus>({
    queueLength: 0,
    tokensAvailable: 100,
    maxTokens: 100,
    isProcessing: false,
  });
  const [logs, setLogs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [customLimiter, setCustomLimiter] = useState(
    createRateLimiter({
      maxRequests: 3,
      windowMs: 5000,
      queueMaxSize: 10,
    })
  );

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev.slice(0, 9)]);
  };

  const updateStatus = () => {
    const limiterStatus = customLimiter.getQueueStatus();
    setStatus(limiterStatus);
  };

  useEffect(() => {
    const interval = setInterval(updateStatus, 1000);
    return () => clearInterval(interval);
  }, [customLimiter]);

  const testDefaultRateLimit = async () => {
    setIsLoading(true);
    addLog('Testing default rate limiting...');

    try {
      const result = await api.get('/api/test/default');
      addLog(
        `✅ Default rate limit request successful: ${JSON.stringify(result)}`
      );
    } catch (error) {
      addLog(
        `❌ Default rate limit request failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const testBypassRateLimit = async () => {
    setIsLoading(true);
    addLog('Testing bypassed rate limiting...');

    try {
      const result = await api.get('/api/test/bypass', undefined, {
        rateLimit: false,
      });
      addLog(
        `✅ Bypassed rate limit request successful: ${JSON.stringify(result)}`
      );
    } catch (error) {
      addLog(
        `❌ Bypassed rate limit request failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const testCustomRateLimit = async () => {
    setIsLoading(true);
    addLog('Testing custom rate limiting (3 req/5s)...');

    try {
      const result = await api.get('/api/test/custom', undefined, {
        rateLimiter: customLimiter,
      });
      addLog(
        `✅ Custom rate limit request successful: ${JSON.stringify(result)}`
      );
    } catch (error) {
      addLog(
        `❌ Custom rate limit request failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const testRapidRequests = async () => {
    setIsLoading(true);
    addLog('Testing rapid requests (should queue some)...');

    const requests = Array(8)
      .fill(null)
      .map((_, i) =>
        api
          .get(`/api/test/rapid-${i}`, undefined, {
            rateLimiter: customLimiter,
          })
          .then(result => {
            addLog(`✅ Rapid request ${i} completed`);
            return result;
          })
          .catch(error => {
            addLog(
              `❌ Rapid request ${i} failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            );
            throw error;
          })
      );

    try {
      await Promise.allSettled(requests);
      addLog('All rapid requests completed');
    } catch (error) {
      addLog(
        `Some rapid requests failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const clearLogs = () => {
    setLogs([]);
  };

  const clearQueue = () => {
    customLimiter.clearQueue();
    addLog('Queue cleared');
    updateStatus();
  };

  const updateCustomLimiter = (maxRequests: number, windowMs: number) => {
    const newLimiter = createRateLimiter({
      maxRequests,
      windowMs,
      queueMaxSize: 10,
    });
    setCustomLimiter(newLimiter);
    addLog(`Custom limiter updated: ${maxRequests} req/${windowMs}ms`);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4">Rate Limiting Demo</h2>

        {/* Status Display */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold mb-2">Rate Limiter Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {status.tokensAvailable}
              </div>
              <div className="text-sm text-gray-600">Tokens Available</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {status.queueLength}
              </div>
              <div className="text-sm text-gray-600">Queue Length</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {status.maxTokens}
              </div>
              <div className="text-sm text-gray-600">Max Tokens</div>
            </div>
            <div className="text-center">
              <div
                className={`text-2xl font-bold ${status.isProcessing ? 'text-red-600' : 'text-gray-600'}`}
              >
                {status.isProcessing ? 'Yes' : 'No'}
              </div>
              <div className="text-sm text-gray-600">Processing</div>
            </div>
          </div>
        </div>

        {/* Test Buttons */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Test Rate Limiting</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              onClick={testDefaultRateLimit}
              disabled={isLoading}
              className="w-full"
            >
              Test Default Rate Limit
            </Button>

            <Button
              onClick={testBypassRateLimit}
              disabled={isLoading}
              variant="outline"
              className="w-full"
            >
              Test Bypass Rate Limit
            </Button>

            <Button
              onClick={testCustomRateLimit}
              disabled={isLoading}
              variant="secondary"
              className="w-full"
            >
              Test Custom Rate Limit
            </Button>

            <Button
              onClick={testRapidRequests}
              disabled={isLoading}
              variant="destructive"
              className="w-full"
            >
              Test Rapid Requests (8x)
            </Button>
          </div>
        </div>

        {/* Custom Limiter Configuration */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">
            Custom Limiter Configuration
          </h3>
          <div className="flex gap-4 items-end">
            <div>
              <label className="block text-sm font-medium mb-1">
                Max Requests
              </label>
              <Input
                type="number"
                defaultValue={3}
                min={1}
                max={20}
                onChange={e => {
                  const maxRequests = parseInt(e.target.value) || 3;
                  const windowMs = 5000; // Keep window fixed for demo
                  updateCustomLimiter(maxRequests, windowMs);
                }}
                className="w-20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Window (ms)
              </label>
              <Input
                type="number"
                defaultValue={5000}
                min={1000}
                max={30000}
                step={1000}
                onChange={e => {
                  const windowMs = parseInt(e.target.value) || 5000;
                  const maxRequests = 3; // Keep max requests fixed for demo
                  updateCustomLimiter(maxRequests, windowMs);
                }}
                className="w-24"
              />
            </div>
            <Button onClick={clearQueue} variant="outline" size="sm">
              Clear Queue
            </Button>
          </div>
        </div>

        {/* Logs */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold">Activity Logs</h3>
            <Button onClick={clearLogs} variant="outline" size="sm">
              Clear Logs
            </Button>
          </div>

          <div className="bg-gray-900 text-green-400 rounded-lg p-4 h-64 overflow-y-auto font-mono text-sm">
            {logs.length === 0 ? (
              <div className="text-gray-500">
                No activity yet. Click a test button to start.
              </div>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="mb-1">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Usage Instructions */}
        <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Usage Instructions</h3>
          <ul className="text-sm space-y-1 text-gray-700">
            <li>
              • <strong>Default Rate Limit:</strong> Uses 100 requests per 60
              seconds
            </li>
            <li>
              • <strong>Bypass Rate Limit:</strong> Skips rate limiting entirely
            </li>
            <li>
              • <strong>Custom Rate Limit:</strong> Uses the configured limiter
              (3 req/5s by default)
            </li>
            <li>
              • <strong>Rapid Requests:</strong> Sends 8 requests quickly to
              test queuing
            </li>
            <li>
              • Watch the status display to see tokens and queue in real-time
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
