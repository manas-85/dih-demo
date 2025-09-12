/**
 * Unit Tests for HTTP Client Utility
 */

import axios from 'axios';
import {
  httpClient,
  httpRequest,
  HttpTimeoutError,
  HttpNetworkError,
} from '../httpClient';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('HTTP Client Utility', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('httpClient.get', () => {
    it('should make GET request with default timeout', async () => {
      const mockResponse = { data: { id: 1, name: 'Test User' } };
      mockedAxios.request.mockResolvedValue(mockResponse);

      const result = await httpClient.get('/api/users');

      expect(mockedAxios.request).toHaveBeenCalledWith({
        method: 'GET',
        url: '/api/users',
        timeout: 30000,
        signal: expect.any(AbortSignal),
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('should make GET request with custom timeout', async () => {
      const mockResponse = { data: { id: 1, name: 'Test User' } };
      mockedAxios.request.mockResolvedValue(mockResponse);

      const result = await httpClient.get('/api/users', { timeout: 5000 });

      expect(mockedAxios.request).toHaveBeenCalledWith({
        method: 'GET',
        url: '/api/users',
        timeout: 5000,
        signal: expect.any(AbortSignal),
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('should throw HttpTimeoutError on timeout', async () => {
      const timeoutError = new Error('timeout');
      timeoutError.name = 'AbortError';
      mockedAxios.request.mockRejectedValue(timeoutError);

      await expect(
        httpClient.get('/api/users', { timeout: 1000 })
      ).rejects.toThrow(HttpTimeoutError);
    });

    it('should retry on timeout when retryOnTimeout is true', async () => {
      const timeoutError = new Error('timeout');
      timeoutError.name = 'AbortError';
      const successResponse = { data: { id: 1, name: 'Test User' } };

      mockedAxios.request
        .mockRejectedValueOnce(timeoutError)
        .mockResolvedValueOnce(successResponse);

      const result = await httpClient.get('/api/users', {
        timeout: 1000,
        retryOnTimeout: true,
        retryAttempts: 1,
        retryDelay: 100,
      });

      expect(mockedAxios.request).toHaveBeenCalledTimes(2);
      expect(result).toEqual(successResponse.data);
    });

    it('should throw HttpNetworkError on network errors', async () => {
      const networkError = new Error('Network Error');
      networkError.code = 'ENOTFOUND';
      mockedAxios.request.mockRejectedValue(networkError);

      await expect(httpClient.get('/api/users')).rejects.toThrow(
        HttpNetworkError
      );
    });
  });

  describe('httpClient.post', () => {
    it('should make POST request with data and timeout', async () => {
      const mockResponse = { data: { id: 1, name: 'New User' } };
      const requestData = { name: 'New User', email: 'test@example.com' };
      mockedAxios.request.mockResolvedValue(mockResponse);

      const result = await httpClient.post('/api/users', requestData, {
        timeout: 10000,
      });

      expect(mockedAxios.request).toHaveBeenCalledWith({
        method: 'POST',
        url: '/api/users',
        data: requestData,
        timeout: 10000,
        signal: expect.any(AbortSignal),
      });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('httpClient.put', () => {
    it('should make PUT request with data and timeout', async () => {
      const mockResponse = { data: { id: 1, name: 'Updated User' } };
      const requestData = { name: 'Updated User' };
      mockedAxios.request.mockResolvedValue(mockResponse);

      const result = await httpClient.put('/api/users/1', requestData, {
        timeout: 15000,
      });

      expect(mockedAxios.request).toHaveBeenCalledWith({
        method: 'PUT',
        url: '/api/users/1',
        data: requestData,
        timeout: 15000,
        signal: expect.any(AbortSignal),
      });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('httpClient.patch', () => {
    it('should make PATCH request with data and timeout', async () => {
      const mockResponse = { data: { id: 1, name: 'Patched User' } };
      const requestData = { name: 'Patched User' };
      mockedAxios.request.mockResolvedValue(mockResponse);

      const result = await httpClient.patch('/api/users/1', requestData, {
        timeout: 8000,
      });

      expect(mockedAxios.request).toHaveBeenCalledWith({
        method: 'PATCH',
        url: '/api/users/1',
        data: requestData,
        timeout: 8000,
        signal: expect.any(AbortSignal),
      });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('httpClient.delete', () => {
    it('should make DELETE request with timeout', async () => {
      const mockResponse = { data: null };
      mockedAxios.request.mockResolvedValue(mockResponse);

      const result = await httpClient.delete('/api/users/1', { timeout: 5000 });

      expect(mockedAxios.request).toHaveBeenCalledWith({
        method: 'DELETE',
        url: '/api/users/1',
        timeout: 5000,
        signal: expect.any(AbortSignal),
      });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('httpClient.request', () => {
    it('should make generic request with full response', async () => {
      const mockResponse = {
        data: { id: 1, name: 'Test User' },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {},
      };
      mockedAxios.request.mockResolvedValue(mockResponse);

      const result = await httpClient.request(
        {
          method: 'GET',
          url: '/api/users',
          headers: { 'Custom-Header': 'value' },
        },
        { timeout: 12000 }
      );

      expect(mockedAxios.request).toHaveBeenCalledWith({
        method: 'GET',
        url: '/api/users',
        headers: { 'Custom-Header': 'value' },
        timeout: 12000,
        signal: expect.any(AbortSignal),
      });
      expect(result).toEqual(mockResponse);
    });
  });

  describe('httpRequest', () => {
    it('should make request and return data only', async () => {
      const mockResponse = {
        data: { id: 1, name: 'Test User' },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {},
      };
      mockedAxios.request.mockResolvedValue(mockResponse);

      const result = await httpRequest(
        {
          method: 'GET',
          url: '/api/users',
        },
        { timeout: 6000 }
      );

      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('Error Handling', () => {
    it('should create HttpTimeoutError with correct properties', () => {
      const error = new HttpTimeoutError(5000, '/api/users', 'GET');

      expect(error.name).toBe('HttpTimeoutError');
      expect(error.timeout).toBe(5000);
      expect(error.url).toBe('/api/users');
      expect(error.method).toBe('GET');
      expect(error.message).toBe(
        'Request timeout: GET /api/users exceeded 5000ms'
      );
    });

    it('should create HttpNetworkError with correct properties', () => {
      const originalError = new Error('Network failure');
      const error = new HttpNetworkError('/api/users', 'POST', originalError);

      expect(error.name).toBe('HttpNetworkError');
      expect(error.url).toBe('/api/users');
      expect(error.method).toBe('POST');
      expect(error.originalError).toBe(originalError);
      expect(error.message).toBe(
        'Network error: POST /api/users - Network failure'
      );
    });

    it('should handle axios errors that are not timeout or network errors', async () => {
      const axiosError = {
        response: { status: 404, data: { message: 'Not found' } },
        message: 'Request failed with status code 404',
      };
      mockedAxios.request.mockRejectedValue(axiosError);

      await expect(httpClient.get('/api/nonexistent')).rejects.toEqual(
        axiosError
      );
    });
  });

  describe('Retry Logic', () => {
    it('should not retry when retryOnTimeout is false', async () => {
      const timeoutError = new Error('timeout');
      timeoutError.name = 'AbortError';
      mockedAxios.request.mockRejectedValue(timeoutError);

      await expect(
        httpClient.get('/api/users', {
          timeout: 1000,
          retryOnTimeout: false,
        })
      ).rejects.toThrow(HttpTimeoutError);

      expect(mockedAxios.request).toHaveBeenCalledTimes(1);
    });

    it('should respect retryAttempts limit', async () => {
      const timeoutError = new Error('timeout');
      timeoutError.name = 'AbortError';
      mockedAxios.request.mockRejectedValue(timeoutError);

      await expect(
        httpClient.get('/api/users', {
          timeout: 1000,
          retryOnTimeout: true,
          retryAttempts: 2,
          retryDelay: 100,
        })
      ).rejects.toThrow(HttpTimeoutError);

      expect(mockedAxios.request).toHaveBeenCalledTimes(3); // 1 initial + 2 retries
    });

    it('should use custom retry delay', async () => {
      const timeoutError = new Error('timeout');
      timeoutError.name = 'AbortError';
      const successResponse = { data: { id: 1 } };

      mockedAxios.request
        .mockRejectedValueOnce(timeoutError)
        .mockResolvedValueOnce(successResponse);

      const startTime = Date.now();

      const promise = httpClient.get('/api/users', {
        timeout: 1000,
        retryOnTimeout: true,
        retryAttempts: 1,
        retryDelay: 500,
      });

      // Fast-forward timers to simulate retry delay
      jest.advanceTimersByTime(500);

      const result = await promise;

      expect(result).toEqual(successResponse.data);
      expect(mockedAxios.request).toHaveBeenCalledTimes(2);
    });
  });

  describe('Timeout Controller', () => {
    it('should create AbortController with correct timeout', async () => {
      const mockResponse = { data: { id: 1 } };
      mockedAxios.request.mockResolvedValue(mockResponse);

      await httpClient.get('/api/users', { timeout: 2000 });

      const callArgs = mockedAxios.request.mock.calls[0][0];
      expect(callArgs.signal).toBeInstanceOf(AbortSignal);
      expect(callArgs.timeout).toBe(2000);
    });

    it('should abort request after timeout', async () => {
      const timeoutError = new Error('timeout');
      timeoutError.name = 'AbortError';
      mockedAxios.request.mockRejectedValue(timeoutError);

      const promise = httpClient.get('/api/users', { timeout: 1000 });

      // Fast-forward time to trigger timeout
      jest.advanceTimersByTime(1000);

      await expect(promise).rejects.toThrow(HttpTimeoutError);
    });
  });

  describe('Integration Tests', () => {
    it('should handle successful request with all options', async () => {
      const mockResponse = {
        data: { id: 1, name: 'Test User' },
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config: {},
      };
      mockedAxios.request.mockResolvedValue(mockResponse);

      const result = await httpClient.get('/api/users', {
        timeout: 15000,
        headers: { Authorization: 'Bearer token' },
        params: { page: 1, limit: 10 },
        retryOnTimeout: true,
        retryAttempts: 1,
        retryDelay: 1000,
      });

      expect(mockedAxios.request).toHaveBeenCalledWith({
        method: 'GET',
        url: '/api/users',
        timeout: 15000,
        headers: { Authorization: 'Bearer token' },
        params: { page: 1, limit: 10 },
        signal: expect.any(AbortSignal),
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('should handle complex error scenarios', async () => {
      const networkError = new Error('Network failure');
      networkError.code = 'ECONNREFUSED';
      mockedAxios.request.mockRejectedValue(networkError);

      await expect(
        httpClient.post(
          '/api/users',
          { name: 'Test' },
          {
            timeout: 5000,
            retryOnTimeout: true,
            retryAttempts: 1,
          }
        )
      ).rejects.toThrow(HttpNetworkError);
    });
  });
});
