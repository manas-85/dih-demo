/**
 * Augment AI API Service
 * Handles session management and authentication for Augment AI platform
 */

interface SessionDataResponse {
  authenticated: boolean;
  [key: string]: any;
}

interface AuthTokenLoginRequest {
  token: string;
}

interface AuthTokenLoginResponse {
  [key: string]: any;
}

interface ChatHistoryRequest {
  model: string;
  limit?: number;
  summary?: boolean;
}

interface ChatItem {
  chat_id: string;
  title: string;
  timestamp: string;
  pinned: string | null;
}

interface ChatHistoryResponse {
  chats: ChatItem[];
}

interface DashboardItem {
  dashboard_id: string;
  dashboard_name: string;
  original_question: string;
  created_at: string;
  category?: string | null;
}

interface ListDashboardsResponse extends Array<DashboardItem> {}

interface DashboardStateResponse {
  dashboard: {
    dashboard_id: string;
    dashboard_name: string;
    email: string;
    client_database: string;
    original_question: string;
    chat_id: string;
    created_at: string;
    queries: string[];
    structure: {
      kpis: any[];
      charts: any[];
    };
    model: string;
  };
  state: {
    dashboard_id: string;
    email: string;
    client_database: string;
    updated_at: string;
    visuals_json: {
      kpis: any[];
      charts: any[];
    };
    filter_definitions?: Array<{ filter_id: string; label: string; column?: string; type?: string; options?: string[] }>;
    filter_state?: Record<string, string[]>;
  };
}

class AugmentAiApi {
  getBaseUrl(): string {
    const baseUrl = process.env.NEXT_PUBLIC_AUGMENT_CHATBOT_URL;
    if (!baseUrl) {
      throw new Error('NEXT_PUBLIC_AUGMENT_CHATBOT_URL is not configured');
    }
    return baseUrl;
  }

  /**
   * Check if session exists and is authenticated
   * GET /session-data
   * @returns {Promise<SessionDataResponse>}
   */
  async checkSession(): Promise<SessionDataResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        const baseUrl = this.getBaseUrl();
        const sessionResponse = await fetch(`${baseUrl}/session-data`, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (sessionResponse.ok) {
          const sessionData = await sessionResponse.json();
          resolve(sessionData);
        } else {
          // If session check fails, return unauthenticated
          resolve({ authenticated: false });
        }
      } catch (error) {
        console.error('Error checking session:', error);
        // On error, assume no session exists
        resolve({ authenticated: false });
      }
    });
  }

  /**
   * Authenticate with token login
   * POST /auth-token-login
   * @param {AuthTokenLoginRequest} request - The request payload containing JWT token
   * @returns {Promise<AuthTokenLoginResponse>}
   */
  async authTokenLogin(request: AuthTokenLoginRequest): Promise<AuthTokenLoginResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!request.token) {
          reject(new Error('Token is required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        const oauthResponse = await fetch(`${baseUrl}/auth-token-login`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token: request.token }),
        });

        if (!oauthResponse.ok) {
          let errorData;
          try {
            errorData = await oauthResponse.json();
          } catch (e) {
            errorData = { detail: await oauthResponse.text() };
          }

          reject(new Error(errorData.detail || `Failed to establish session (${oauthResponse.status})`));
          return;
        }

        const oauthData = await oauthResponse.json();
        resolve(oauthData);
      } catch (error) {
        console.error('Error authenticating with token:', error);
        reject(error instanceof Error ? error : new Error('Authentication failed'));
      }
    });
  }

  /**
   * Logout and clear session
   * POST /logout
   * @returns {Promise<void>}
   */
  async logout(): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        const baseUrl = this.getBaseUrl();
        const logoutResponse = await fetch(`${baseUrl}/logout`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!logoutResponse.ok) {
          let errorData;
          try {
            errorData = await logoutResponse.json();
          } catch (e) {
            errorData = { detail: await logoutResponse.text() };
          }

          
        }

        resolve();
      } catch (error) {
       
        console.warn('Error calling logout API:', error);
        resolve();
      }
    });
  }

  /**
   * Get chat history
   * POST /chat-history
   * @param {ChatHistoryRequest} request - The request payload containing model, limit, and summary
   * @returns {Promise<ChatHistoryResponse>}
   */
  async getChatHistory(request: ChatHistoryRequest): Promise<ChatHistoryResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!request.model) {
          reject(new Error('Model is required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for chat history...');
              await this.authTokenLogin({ token: jwtToken });
              // Re-check session after authentication
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }
        
        const response = await fetch(`${baseUrl}/chat-history`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: request.model,
            limit: request.limit || 20,
            summary: request.summary !== undefined ? request.summary : true,
          }),
        });

        // If we get a 401, try to re-authenticate once and retry
        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401 for chat history, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/chat-history`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  model: request.model,
                  limit: request.limit || 20,
                  summary: request.summary !== undefined ? request.summary : true,
                }),
              });
              
              if (!retryResponse.ok) {
                let errorData;
                try {
                  errorData = await retryResponse.json();
                } catch (e) {
                  errorData = { detail: await retryResponse.text() };
                }
                reject(new Error(errorData.detail || `Failed to fetch chat history (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              resolve(retryData);
              return;
            } else {
              let errorData;
              try {
                errorData = await response.json();
              } catch (e) {
                errorData = { detail: await response.text() };
              }
              reject(new Error(errorData.detail || 'Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            let errorData;
            try {
              errorData = await response.json();
            } catch (e) {
              errorData = { detail: await response.text() };
            }
            reject(new Error(errorData.detail || (authError instanceof Error ? authError.message : 'Authentication failed')));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || `Failed to fetch chat history (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error fetching chat history:', error);
        reject(error instanceof Error ? error : new Error('Failed to fetch chat history'));
      }
    });
  }

  /**
   * Generic ask function for Hub and Agents - Stream response
   * @param {string} endpoint - The API endpoint path (e.g., '/m1/ask', '/m1_ag/ask')
   * @param {Object} request - The request payload
   * @returns {Promise<Response>}
   */
  private async askAgent(endpoint: string, request: {
    question: string;
    chat_id?: string;
    history_context?: any;
    is_follow_up?: boolean;
    is_regeneration?: boolean;
    isCallfromAugmentAI?: boolean;
  }, signal?: AbortSignal): Promise<Response> {
    const baseUrl = this.getBaseUrl();
    
    // First, ensure we have a valid session
    let sessionData = await this.checkSession();
    
    // If not authenticated, try to re-authenticate
    if (!sessionData.authenticated) {
      try {
        const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
        const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
        
        if (jwtToken) {
          console.log('🔄 Session expired, re-authenticating...');
          await this.authTokenLogin({ token: jwtToken });
          sessionData = await this.checkSession();
        } else {
          throw new Error('No authentication token available');
        }
      } catch (authError) {
        console.error('❌ Failed to re-authenticate:', authError);
        throw new Error('Authentication failed. Please log in again.');
      }
    }
    
    const response = await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal: signal, // Pass abort signal to cancel the request
    });

    // If we get a 401, try to re-authenticate once and retry
    if (response.status === 401) {
      try {
        const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
        const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
        
        if (jwtToken) {
          console.log('🔄 Got 401, re-authenticating and retrying...');
          await this.authTokenLogin({ token: jwtToken });
          
          const retryResponse = await fetch(`${baseUrl}${endpoint}`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
            signal: signal, // Pass abort signal to retry request as well
          });
          
          if (!retryResponse.ok) {
            const errorData = await retryResponse.json().catch(() => ({ detail: 'Authentication failed' }));
            throw new Error(errorData.detail || `API error: ${retryResponse.status}`);
          }
          
          return retryResponse;
        } else {
          const errorData = await response.json().catch(() => ({ detail: 'Could not validate credentials' }));
          throw new Error(errorData.detail || 'Authentication failed. Please log in again.');
        }
      } catch (authError) {
        const errorData = await response.json().catch(() => ({ detail: 'Could not validate credentials' }));
        throw new Error(errorData.detail || (authError instanceof Error ? authError.message : 'Authentication failed'));
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: `API error: ${response.status}` }));
      throw new Error(errorData.detail || `API error: ${response.status}`);
    }

    return response;
  }

  /**
   * Ask Hub (M1) - Stream response
   * POST /m1/ask
   */
  async askHub(request: {
    question: string;
    chat_id?: string;
    history_context?: any;
    is_follow_up?: boolean;
    is_regeneration?: boolean;
  }, signal?: AbortSignal): Promise<Response> {
    return this.askAgent('/m1/ask', request, signal);
  }

  /**
   * Ask Portfolio Compass (M1_AG) - Stream response
   * POST /m1_ag/ask
   */
  async askPortfolioCompass(request: {
    question: string;
    chat_id?: string;
    history_context?: any;
    is_follow_up?: boolean;
    isCallfromAugmentAI?: boolean;
    is_regeneration?: boolean;
  }, signal?: AbortSignal): Promise<Response> {
    return this.askAgent('/m1_ag/ask', request, signal);
  }

  /**
   * Ask Resource Intelligence (M1_INA) - Stream response
   * POST /m1_ina/ask
   */
  async askResourceIntelligence(request: {
    question: string;
    chat_id?: string;
    history_context?: any;
    is_follow_up?: boolean;
    is_regeneration?: boolean;
    isCallfromAugmentAI?: boolean;
  }, signal?: AbortSignal): Promise<Response> {
    return this.askAgent('/m1_ina/ask', request, signal);
  }

  /**
   * Ask Market Pulse (M1_PG) - Stream response
   * POST /m1_pg/ask
   */
  async askMarketPulse(request: {
    question: string;
    chat_id?: string;
    history_context?: any;
    is_follow_up?: boolean;
    is_regeneration?: boolean;
    isCallfromAugmentAI?: boolean;
  }, signal?: AbortSignal): Promise<Response> {
    return this.askAgent('/m1_pg/ask', request, signal);
  }

  /**
   * Ask Mesec - CDD (M1_VP) - Stream response
   * POST /m1_vp/ask
   */
  async askMesecCDD(request: {
    question: string;
    chat_id?: string;
    history_context?: any;
    is_follow_up?: boolean;
    is_regeneration?: boolean;
    isCallfromAugmentAI?: boolean;
  }, signal?: AbortSignal): Promise<Response> {
    return this.askAgent('/m1_vp/ask', request, signal);
  }

  /**
   * Ask Performance Inbox (M9) - Stream response
   * POST /m9/ask
   */
  async askPerformanceInbox(request: {
    question: string;
    chat_id?: string;
    history_context?: any;
    is_follow_up?: boolean;
    is_regeneration?: boolean;
  }, signal?: AbortSignal): Promise<Response> {
    return this.askAgent('/m9/ask', request, signal);
  }

  /**
   * Query Insight (M2) - Stream response with visualizations
   * POST /m2/query
   * @param {Object} request - The request payload
   * @returns {Promise<Response>}
   */
  async queryInsight(request: {
    message: string;
    chat_id?: string;
    history_context?: any;
    is_follow_up?: boolean;
    is_regeneration?: boolean;
    chart_follow_up?: boolean;
    timestamp?: string;
    description_enabled?: boolean;
  }, signal?: AbortSignal): Promise<Response> {
    const baseUrl = this.getBaseUrl();
    
    // First, ensure we have a valid session
    let sessionData = await this.checkSession();
    
    // If not authenticated, try to re-authenticate
    if (!sessionData.authenticated) {
      try {
        const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
        const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
        
        if (jwtToken) {
          console.log('🔄 Session expired, re-authenticating...');
          await this.authTokenLogin({ token: jwtToken });
          // Re-check session after authentication
          sessionData = await this.checkSession();
        } else {
          throw new Error('No authentication token available');
        }
      } catch (authError) {
        console.error('❌ Failed to re-authenticate:', authError);
        throw new Error('Authentication failed. Please log in again.');
      }
    }
    
    const response = await fetch(`${baseUrl}/m2/query`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal: signal, // Pass abort signal to cancel the request
    });

    // If we get a 401, try to re-authenticate once and retry
    if (response.status === 401) {
      try {
        const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
        const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
        
        if (jwtToken) {
          console.log('🔄 Got 401, re-authenticating and retrying...');
          await this.authTokenLogin({ token: jwtToken });
          
          // Retry the request
          const retryResponse = await fetch(`${baseUrl}/m2/query`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
            signal: signal, // Pass abort signal to retry as well
          });
          
          if (!retryResponse.ok) {
            const errorData = await retryResponse.json().catch(() => ({ detail: 'Authentication failed' }));
            throw new Error(errorData.detail || `Insight API error: ${retryResponse.status}`);
          }
          
          return retryResponse;
        } else {
          const errorData = await response.json().catch(() => ({ detail: 'Could not validate credentials' }));
          throw new Error(errorData.detail || 'Authentication failed. Please log in again.');
        }
      } catch (authError) {
        const errorData = await response.json().catch(() => ({ detail: 'Could not validate credentials' }));
        throw new Error(errorData.detail || (authError instanceof Error ? authError.message : 'Authentication failed'));
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: `Insight API error: ${response.status}` }));
      throw new Error(errorData.detail || `Insight API error: ${response.status}`);
    }

    return response;
  }

  /**
   * Get chat details
   * GET /chat-details
   * @param {Object} request - The request parameters containing chat_id and model
   * @returns {Promise<any>}
   */
  async getChatDetails(request: {
    chat_id: string;
    model: string;
  }): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!request.chat_id || !request.model) {
          reject(new Error('chat_id and model are required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        const response = await fetch(
          `${baseUrl}/chat-details?chat_id=${encodeURIComponent(request.chat_id)}&model=${encodeURIComponent(request.model)}`,
          {
            method: 'GET',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          // Check if chat not found - preserve the structure
          if (errorData.status === 404 || errorData.message === 'Chat not found') {
            reject({ message: 'Chat not found', status: 404 });
            return;
          }

          reject(new Error(errorData.detail || errorData.message || `Failed to fetch chat details (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error fetching chat details:', error);
        reject(error instanceof Error ? error : new Error('Failed to fetch chat details'));
      }
    });
  }

  /**
   * Update chat comment (like/dislike)
   * POST /update-chat-comment
   * @param {Object} request - The request payload containing chat_id, comment, isPositiveResponse, model, and platform
   * @returns {Promise<any>}
   */
  async updateChatComment(request: {
    chat_id: string;
    comment?: string;
    isPositiveResponse: boolean;
    model: string;
    platform?: number;
  }): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!request.chat_id || !request.model) {
          reject(new Error('chat_id and model are required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        const response = await fetch(`${baseUrl}/update-chat-comment`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chat_id: request.chat_id,
            comment: request.comment || '',
            isPositiveResponse: request.isPositiveResponse,
            model: request.model,
            platform: request.platform || 1,
          }),
        });

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || `Failed to update chat comment (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error updating chat comment:', error);
        reject(error instanceof Error ? error : new Error('Failed to update chat comment'));
      }
    });
  }

  /**
   * Pin/Unpin chat
   * POST /pin-chat
   * @param {Object} request - The request payload containing chat_id, pinned, and model
   * @returns {Promise<any>}
   */
  async pinChat(request: {
    chat_id: string;
    pinned: boolean;
    model: string;
  }): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!request.chat_id || !request.model) {
          reject(new Error('chat_id and model are required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        const response = await fetch(`${baseUrl}/pin-chat`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chat_id: request.chat_id,
            pinned: request.pinned,
            model: request.model,
          }),
        });

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || `Failed to pin chat (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error pinning chat:', error);
        reject(error instanceof Error ? error : new Error('Failed to pin chat'));
      }
    });
  }

  /**
   * Delete chat
   * DELETE /delete-chat
   * @param {Object} request - The request payload containing chat_id and model
   * @returns {Promise<any>}
   */
  async deleteChat(request: {
    chat_id: string;
    model: string;
  }): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!request.chat_id || !request.model) {
          reject(new Error('chat_id and model are required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        const response = await fetch(`${baseUrl}/delete-chat`, {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chat_id: request.chat_id,
            model: request.model,
          }),
        });

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || `Failed to delete chat (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error deleting chat:', error);
        reject(error instanceof Error ? error : new Error('Failed to delete chat'));
      }
    });
  }

  /**
   * Upload safety detection image
   * POST /upload-safety
   * @param {File} file - The image file to upload
   * @returns {Promise<{ results: Array<{ filename: string; report: any }> }>}
   */
  async uploadSafety(file: File): Promise<{ results: Array<{ filename: string; report: any }> }> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!file) {
          reject(new Error('File is required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for safety upload...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }

        const formData = new FormData();
        formData.append('files', file);
        formData.append('mode', 'detection');

        console.log('📤 Uploading safety image to:', `${baseUrl}/upload-safety`);
        console.log('📤 File:', file.name, file.type);

        const response = await fetch(`${baseUrl}/upload-safety`, {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });

        console.log('📥 Response status:', response.status, response.statusText);

        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/upload-safety`, {
                method: 'POST',
                credentials: 'include',
                body: formData,
              });
              
              if (!retryResponse.ok) {
                const errorData = await retryResponse.json().catch(() => ({ error: 'Upload failed' }));
                reject(new Error(errorData.error || `Failed to upload safety image (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              console.log('📥 Retry response:', retryData);
              resolve(retryData);
              return;
            } else {
              reject(new Error('Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { error: await response.text() };
          }

          reject(new Error(errorData.error || `Failed to upload safety image (${response.status})`));
          return;
        }

        const data = await response.json();
        console.log('📥 Safety upload response:', data);
        resolve(data);
      } catch (error) {
        console.error('Error uploading safety image:', error);
        reject(error instanceof Error ? error : new Error('Failed to upload safety image'));
      }
    });
  }

  /**
   * List dashboards
   * GET /m2/list-dashboards
   * @returns {Promise<ListDashboardsResponse>}
   */
  async listDashboards(): Promise<ListDashboardsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for dashboard list...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }
        
        const response = await fetch(`${baseUrl}/m2/list-dashboards`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        // If we get a 401, try to re-authenticate once and retry
        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401 for dashboard list, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/m2/list-dashboards`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                  'Content-Type': 'application/json',
                },
              });
              
              if (!retryResponse.ok) {
                let errorData;
                try {
                  errorData = await retryResponse.json();
                } catch (e) {
                  errorData = { detail: await retryResponse.text() };
                }
                reject(new Error(errorData.detail || `Failed to fetch dashboards (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              resolve(retryData);
              return;
            } else {
              let errorData;
              try {
                errorData = await response.json();
              } catch (e) {
                errorData = { detail: await response.text() };
              }
              reject(new Error(errorData.detail || 'Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            let errorData;
            try {
              errorData = await response.json();
            } catch (e) {
              errorData = { detail: await response.text() };
            }
            reject(new Error(errorData.detail || (authError instanceof Error ? authError.message : 'Authentication failed')));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || `Failed to fetch dashboards (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error fetching dashboards:', error);
        reject(error instanceof Error ? error : new Error('Failed to fetch dashboards'));
      }
    });
  }

  /**
   * Get dashboard state
   * GET /m2/{dashboard_id}
   * @param {string} dashboard_id - The dashboard ID
   * @returns {Promise<DashboardStateResponse>}
   */
  async getDashboardState(dashboard_id: string): Promise<DashboardStateResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!dashboard_id) {
          reject(new Error('dashboard_id is required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for dashboard state...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }
        
        const response = await fetch(`${baseUrl}/m2/dashboard/${dashboard_id}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        // If we get a 401, try to re-authenticate once and retry
        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401 for dashboard state, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/m2/dashboard/${dashboard_id}`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                  'Content-Type': 'application/json',
                },
              });
              
              if (!retryResponse.ok) {
                let errorData;
                try {
                  errorData = await retryResponse.json();
                } catch (e) {
                  errorData = { detail: await retryResponse.text() };
                }
                reject(new Error(errorData.detail || `Failed to fetch dashboard state (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              resolve(retryData);
              return;
            } else {
              let errorData;
              try {
                errorData = await response.json();
              } catch (e) {
                errorData = { detail: await response.text() };
              }
              reject(new Error(errorData.detail || 'Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            let errorData;
            try {
              errorData = await response.json();
            } catch (e) {
              errorData = { detail: await response.text() };
            }
            reject(new Error(errorData.detail || (authError instanceof Error ? authError.message : 'Authentication failed')));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || `Failed to fetch dashboard state (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error fetching dashboard state:', error);
        reject(error instanceof Error ? error : new Error('Failed to fetch dashboard state'));
      }
    });
  }

  /**
   * Apply filters to a saved dashboard - returns updated visuals_json and updated_at.
   * POST /m2/apply-dashboard-filters
   * Session → auth if needed → then call; on 401 re-auth and retry once (same as getDashboardState).
   * @param dashboard_id - The dashboard ID
   * @param filter_state - { [filter_id]: [selected_value_ids] }
   * @returns {Promise<{ success: boolean; visuals_json?: any; updated_at?: string; error?: string }>}
   */
  async applyDashboardFilters(
    dashboard_id: string,
    filter_state: Record<string, string[]>
  ): Promise<{ success: boolean; visuals_json?: any; updated_at?: string; error?: string }> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!dashboard_id) {
          resolve({ success: false, error: 'dashboard_id is required' });
          return;
        }

        const baseUrl = this.getBaseUrl();

        // First, ensure we have a valid session
        let sessionData = await this.checkSession();

        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;

            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for apply-dashboard-filters...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            resolve({ success: false, error: 'Authentication failed. Please log in again.' });
            return;
          }
        }

        const response = await fetch(`${baseUrl}/m2/apply-dashboard-filters`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dashboard_id, filter_state }),
        });

        const data = await response.json().catch(() => ({}));

        // If we get a 401, try to re-authenticate once and retry
        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;

            if (jwtToken) {
              console.log('🔄 Got 401 for apply-dashboard-filters, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });

              const retryResponse = await fetch(`${baseUrl}/m2/apply-dashboard-filters`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ dashboard_id, filter_state }),
              });
              const retryData = await retryResponse.json().catch(() => ({}));
              if (!retryResponse.ok) {
                resolve({
                  success: false,
                  error: (retryData as any).error || (retryData as any).detail || `Failed (${retryResponse.status})`,
                });
                return;
              }
              resolve({
                success: true,
                visuals_json: (retryData as any).visuals_json,
                updated_at: (retryData as any).updated_at,
              });
              return;
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate on 401:', authError);
          }
          resolve({ success: false, error: 'Authentication failed. Please log in again.' });
          return;
        }

        if (!response.ok) {
          resolve({
            success: false,
            error: (data as any).error || (data as any).detail || `Failed (${response.status})`,
          });
          return;
        }

        resolve({
          success: true,
          visuals_json: (data as any).visuals_json,
          updated_at: (data as any).updated_at,
        });
      } catch (error) {
        console.error('Error applying dashboard filters:', error);
        resolve({ success: false, error: error instanceof Error ? error.message : 'Request failed' });
      }
    });
  }

  /**
   * Get dashboard details
   * GET /m2/get-dashboard/{dashboard_id}
   * @param {string} dashboard_id - The dashboard ID
   * @returns {Promise<any>}
   */
  async getDashboard(dashboard_id: string): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!dashboard_id) {
          reject(new Error('dashboard_id is required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for get dashboard...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }
        
        const response = await fetch(`${baseUrl}/m2/get-dashboard/${encodeURIComponent(dashboard_id)}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        // If we get a 401, try to re-authenticate once and retry
        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401 for get dashboard, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/m2/get-dashboard/${encodeURIComponent(dashboard_id)}`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                  'Content-Type': 'application/json',
                },
              });
              
              if (!retryResponse.ok) {
                let errorData;
                try {
                  errorData = await retryResponse.json();
                } catch (e) {
                  errorData = { detail: await retryResponse.text() };
                }
                reject(new Error(errorData.detail || `Failed to fetch dashboard (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              resolve(retryData);
              return;
            } else {
              let errorData;
              try {
                errorData = await response.json();
              } catch (e) {
                errorData = { detail: await response.text() };
              }
              reject(new Error(errorData.detail || 'Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            let errorData;
            try {
              errorData = await response.json();
            } catch (e) {
              errorData = { detail: await response.text() };
            }
            reject(new Error(errorData.detail || (authError instanceof Error ? authError.message : 'Authentication failed')));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || `Failed to fetch dashboard (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error fetching dashboard:', error);
        reject(error instanceof Error ? error : new Error('Failed to fetch dashboard'));
      }
    });
  }

  /**
   * Update dashboard queries
   * POST /m2/update-dashboard-queries
   * @param {Object} request - The request payload containing dashboard_id and queries array
   * @returns {Promise<any>}
   */
  async updateDashboardQueries(request: {
    dashboard_id: string;
    queries: string[];
  }): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!request.dashboard_id || !request.queries) {
          reject(new Error('dashboard_id and queries are required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for update dashboard queries...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }
        
        const response = await fetch(`${baseUrl}/m2/update-dashboard-queries`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dashboard_id: request.dashboard_id,
            queries: request.queries,
          }),
        });

        // If we get a 401, try to re-authenticate once and retry
        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401 for update dashboard queries, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/m2/update-dashboard-queries`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  dashboard_id: request.dashboard_id,
                  queries: request.queries,
                }),
              });
              
              if (!retryResponse.ok) {
                let errorData;
                try {
                  errorData = await retryResponse.json();
                } catch (e) {
                  errorData = { detail: await retryResponse.text() };
                }
                reject(new Error(errorData.detail || errorData.error || `Failed to update dashboard queries (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              resolve(retryData);
              return;
            } else {
              let errorData;
              try {
                errorData = await response.json();
              } catch (e) {
                errorData = { detail: await response.text() };
              }
              reject(new Error(errorData.detail || errorData.error || 'Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            let errorData;
            try {
              errorData = await response.json();
            } catch (e) {
              errorData = { detail: await response.text() };
            }
            reject(new Error(errorData.detail || errorData.error || (authError instanceof Error ? authError.message : 'Authentication failed')));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || errorData.error || `Failed to update dashboard queries (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error updating dashboard queries:', error);
        reject(error instanceof Error ? error : new Error('Failed to update dashboard queries'));
      }
    });
  }

  /**
   * Update dashboard mappings (structure)
   * POST /m2/update-dashboard-mappings
   * @param {Object} request - The request payload containing dashboard_id and structure
   * @returns {Promise<any>}
   */
  async updateDashboardMappings(request: {
    dashboard_id: string;
    structure: {
      kpis: any[];
      charts: any[];
    };
  }): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!request.dashboard_id || !request.structure) {
          reject(new Error('dashboard_id and structure are required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for update dashboard mappings...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }
        
        const response = await fetch(`${baseUrl}/m2/update-dashboard-mappings`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dashboard_id: request.dashboard_id,
            structure: request.structure,
          }),
        });

        // If we get a 401, try to re-authenticate once and retry
        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401 for update dashboard mappings, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/m2/update-dashboard-mappings`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  dashboard_id: request.dashboard_id,
                  structure: request.structure,
                }),
              });
              
              if (!retryResponse.ok) {
                let errorData;
                try {
                  errorData = await retryResponse.json();
                } catch (e) {
                  errorData = { detail: await retryResponse.text() };
                }
                reject(new Error(errorData.detail || errorData.error || `Failed to update dashboard mappings (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              resolve(retryData);
              return;
            } else {
              let errorData;
              try {
                errorData = await response.json();
              } catch (e) {
                errorData = { detail: await response.text() };
              }
              reject(new Error(errorData.detail || errorData.error || 'Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            let errorData;
            try {
              errorData = await response.json();
            } catch (e) {
              errorData = { detail: await response.text() };
            }
            reject(new Error(errorData.detail || errorData.error || (authError instanceof Error ? authError.message : 'Authentication failed')));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || errorData.error || `Failed to update dashboard mappings (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error updating dashboard mappings:', error);
        reject(error instanceof Error ? error : new Error('Failed to update dashboard mappings'));
      }
    });
  }

  /**
   * Execute dashboard (refresh/run queries)
   * POST /m2/execute-dashboard
   * @param {string} dashboard_id - The dashboard ID to execute
   * @returns {Promise<any>}
   */
  async executeDashboard(dashboard_id: string): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!dashboard_id) {
          reject(new Error('dashboard_id is required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for execute dashboard...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }
        
        const response = await fetch(`${baseUrl}/m2/execute-dashboard`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dashboard_id: dashboard_id,
          }),
        });

        // If we get a 401, try to re-authenticate once and retry
        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401 for execute dashboard, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/m2/execute-dashboard`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  dashboard_id: dashboard_id,
                }),
              });
              
              if (!retryResponse.ok) {
                let errorData;
                try {
                  errorData = await retryResponse.json();
                } catch (e) {
                  errorData = { detail: await retryResponse.text() };
                }
                reject(new Error(errorData.detail || errorData.error || `Failed to execute dashboard (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              resolve(retryData);
              return;
            } else {
              let errorData;
              try {
                errorData = await response.json();
              } catch (e) {
                errorData = { detail: await response.text() };
              }
              reject(new Error(errorData.detail || errorData.error || 'Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            let errorData;
            try {
              errorData = await response.json();
            } catch (e) {
              errorData = { detail: await response.text() };
            }
            reject(new Error(errorData.detail || errorData.error || (authError instanceof Error ? authError.message : 'Authentication failed')));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || errorData.error || `Failed to execute dashboard (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error executing dashboard:', error);
        reject(error instanceof Error ? error : new Error('Failed to execute dashboard'));
      }
    });
  }

  /**
   * Get drilldown data for dashboard elements
   * POST /m2/dashboard-drilldown
   * @param {object} request - The drilldown request
   * @returns {Promise<{ success: boolean; dataframes: any[] }>}
   */
  async dashboardDrilldown(request: {
    dashboard_id: string;
    element_type: string;
    element_index: number;
    clicked_value?: any;
    clicked_data?: any;
    query_index?: number | null;
    page?: number;
    page_size?: number;
  }): Promise<{ success: boolean; dataframes: any[]; error?: string }> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!request.dashboard_id || request.element_type === undefined || request.element_index === undefined) {
          reject(new Error('dashboard_id, element_type, and element_index are required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for dashboard drilldown...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }

        const response = await fetch(`${baseUrl}/m2/dashboard-drilldown`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dashboard_id: request.dashboard_id,
            element_type: request.element_type,
            element_index: request.element_index,
            clicked_value: request.clicked_value,
            clicked_data: request.clicked_data,
            query_index: request.query_index,
            page: request.page || 1,
            page_size: request.page_size || 50,
          }),
        });

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || errorData.error || `Failed to load drilldown data (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error loading drilldown data:', error);
        reject(error instanceof Error ? error : new Error('Failed to load drilldown data'));
      }
    });
  }

  /**
   * Restore dashboard to ground truth state
   * POST /m2/restore-dashboard-state/{dashboard_id}
   * @param {string} dashboard_id - The dashboard ID to restore
   * @returns {Promise<{ success: boolean; message: string; dashboard_id: string; restored_at: string }>}
   */
  async restoreDashboardState(dashboard_id: string): Promise<{ success: boolean; message: string; dashboard_id: string; restored_at: string }> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!dashboard_id) {
          reject(new Error('dashboard_id is required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for restore dashboard...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }
        
        const response = await fetch(`${baseUrl}/m2/restore-dashboard-state/${dashboard_id}`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        // If we get a 401, try to re-authenticate once and retry
        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401 for restore dashboard, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/m2/restore-dashboard-state/${dashboard_id}`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                  'Content-Type': 'application/json',
                },
              });
              
              if (!retryResponse.ok) {
                let errorData;
                try {
                  errorData = await retryResponse.json();
                } catch (e) {
                  errorData = { detail: await retryResponse.text() };
                }
                reject(new Error(errorData.detail || errorData.error || `Failed to restore dashboard (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              resolve(retryData);
              return;
            } else {
              let errorData;
              try {
                errorData = await response.json();
              } catch (e) {
                errorData = { detail: await response.text() };
              }
              reject(new Error(errorData.detail || errorData.error || 'Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            let errorData;
            try {
              errorData = await response.json();
            } catch (e) {
              errorData = { detail: await response.text() };
            }
            reject(new Error(errorData.detail || errorData.error || (authError instanceof Error ? authError.message : 'Authentication failed')));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || errorData.error || `Failed to restore dashboard (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error restoring dashboard:', error);
        reject(error instanceof Error ? error : new Error('Failed to restore dashboard'));
      }
    });
  }

  /**
   * Delete dashboard
   * DELETE /m2/delete-dashboard/{dashboard_id}
   * @param {string} dashboard_id - The dashboard ID to delete
   * @returns {Promise<{ success: boolean; message: string }>}
   */
  async deleteDashboard(dashboard_id: string): Promise<{ success: boolean; message: string }> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!dashboard_id) {
          reject(new Error('dashboard_id is required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for delete dashboard...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }
        
        const response = await fetch(`${baseUrl}/m2/delete-dashboard/${encodeURIComponent(dashboard_id)}`, {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        // If we get a 401, try to re-authenticate once and retry
        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401 for delete dashboard, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/m2/delete-dashboard/${encodeURIComponent(dashboard_id)}`, {
                method: 'DELETE',
                credentials: 'include',
                headers: {
                  'Content-Type': 'application/json',
                },
              });
              
              if (!retryResponse.ok) {
                let errorData;
                try {
                  errorData = await retryResponse.json();
                } catch (e) {
                  errorData = { detail: await retryResponse.text() };
                }
                reject(new Error(errorData.detail || errorData.error || `Failed to delete dashboard (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              resolve(retryData);
              return;
            } else {
              let errorData;
              try {
                errorData = await response.json();
              } catch (e) {
                errorData = { detail: await response.text() };
              }
              reject(new Error(errorData.detail || errorData.error || 'Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            let errorData;
            try {
              errorData = await response.json();
            } catch (e) {
              errorData = { detail: await response.text() };
            }
            reject(new Error(errorData.detail || errorData.error || (authError instanceof Error ? authError.message : 'Authentication failed')));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || errorData.error || `Failed to delete dashboard (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error deleting dashboard:', error);
        reject(error instanceof Error ? error : new Error('Failed to delete dashboard'));
      }
    });
  }

  /**
   * Save dashboard
   * POST /m2/save-dashboard
   * @param {Object} request - The request payload containing dashboard_name, category, chat_id, original_question, structure, visuals_json, and queries
   * @returns {Promise<{ success: boolean; dashboard_id: string; message: string }>}
   */
  async saveDashboard(request: {
    dashboard_name: string;
    category?: string | null;
    category_description?: string | null;
    selected_icon?: string | null;
    chat_id: string;
    original_question: string;
    structure: {
      kpis: any[];
      charts: any[];
    };
    visuals_json: {
      kpis: any[];
      charts: any[];
    };
    queries: string[] | null;
  }): Promise<{ success: boolean; dashboard_id: string; message: string }> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!request.dashboard_name || !request.chat_id || !request.original_question) {
          reject(new Error('dashboard_name, chat_id, and original_question are required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for save dashboard...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }
        
        const response = await fetch(`${baseUrl}/m2/save-dashboard`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dashboard_name: request.dashboard_name,
            category: request.category || null,
            category_description: request.category_description || null,
            selected_icon: request.selected_icon || null,
            chat_id: request.chat_id,
            original_question: request.original_question,
            structure: request.structure,
            visuals_json: request.visuals_json,
            queries: request.queries,
          }),
        });

        // If we get a 401, try to re-authenticate once and retry
        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401 for save dashboard, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/m2/save-dashboard`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  dashboard_name: request.dashboard_name,
                  category: request.category || null,
                  category_description: request.category_description || null,
                  selected_icon: request.selected_icon || null,
                  chat_id: request.chat_id,
                  original_question: request.original_question,
                  structure: request.structure,
                  visuals_json: request.visuals_json,
                  queries: request.queries,
                }),
              });
              
              if (!retryResponse.ok) {
                let errorData;
                try {
                  errorData = await retryResponse.json();
                } catch (e) {
                  errorData = { detail: await retryResponse.text() };
                }
                reject(new Error(errorData.detail || errorData.error || `Failed to save dashboard (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              resolve(retryData);
              return;
            } else {
              let errorData;
              try {
                errorData = await response.json();
              } catch (e) {
                errorData = { detail: await response.text() };
              }
              reject(new Error(errorData.detail || errorData.error || 'Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            let errorData;
            try {
              errorData = await response.json();
            } catch (e) {
              errorData = { detail: await response.text() };
            }
            reject(new Error(errorData.detail || errorData.error || (authError instanceof Error ? authError.message : 'Authentication failed')));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { detail: await response.text() };
          }

          reject(new Error(errorData.detail || errorData.error || `Failed to save dashboard (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error saving dashboard:', error);
        reject(error instanceof Error ? error : new Error('Failed to save dashboard'));
      }
    });
  }

  /**
   * Upload lease analysis image
   * POST /upload-lease
   * @param {File} file - The image file to upload
   * @returns {Promise<{ results: Array<{ filename: string; extracted_data: any; result_image_path: string }> }>}
   */
  async uploadLease(file: File): Promise<{ results: Array<{ filename: string; extracted_data: any; result_image_path: string }> }> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!file) {
          reject(new Error('File is required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for lease upload...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }

        const formData = new FormData();
        formData.append('files', file);
        formData.append('mode', 'vision');

        console.log('📤 Uploading lease image to:', `${baseUrl}/upload-lease`);
        console.log('📤 File:', file.name, file.type);

        const response = await fetch(`${baseUrl}/upload-lease`, {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });

        console.log('📥 Response status:', response.status, response.statusText);

        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/upload-lease`, {
                method: 'POST',
                credentials: 'include',
                body: formData,
              });
              
              if (!retryResponse.ok) {
                const errorData = await retryResponse.json().catch(() => ({ error: 'Upload failed' }));
                reject(new Error(errorData.error || `Failed to upload lease image (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              console.log('📥 Retry response:', retryData);
              resolve(retryData);
              return;
            } else {
              reject(new Error('Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { error: await response.text() };
          }

          reject(new Error(errorData.error || `Failed to upload lease image (${response.status})`));
          return;
        }

        const data = await response.json();
        console.log('📥 Lease upload response:', data);
        resolve(data);
      } catch (error) {
        console.error('Error uploading lease image:', error);
        reject(error instanceof Error ? error : new Error('Failed to upload lease image'));
      }
    });
  }

  /**
   * Upload asset detection image
   * POST /upload-assets
   * @param {File} file - The image file to upload
   * @returns {Promise<{ results: Array<{ filename: string; extracted_data: any; result_image_path: string }> }>}
   */
  async uploadAssets(file: File): Promise<{ results: Array<{ filename: string; extracted_data: any; result_image_path: string }> }> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!file) {
          reject(new Error('File is required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        
        // First, ensure we have a valid session
        let sessionData = await this.checkSession();
        
        // If not authenticated, try to re-authenticate
        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Session expired, re-authenticating for asset upload...');
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            console.error('❌ Failed to re-authenticate:', authError);
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }

        const formData = new FormData();
        formData.append('files', file);
        formData.append('mode', 'vision');

        console.log('📤 Uploading asset image to:', `${baseUrl}/upload-assets`);
        console.log('📤 File:', file.name, file.type);

        const response = await fetch(`${baseUrl}/upload-assets`, {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });

        console.log('📥 Response status:', response.status, response.statusText);

        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            
            if (jwtToken) {
              console.log('🔄 Got 401, re-authenticating and retrying...');
              await this.authTokenLogin({ token: jwtToken });
              
              // Retry the request
              const retryResponse = await fetch(`${baseUrl}/upload-assets`, {
                method: 'POST',
                credentials: 'include',
                body: formData,
              });
              
              if (!retryResponse.ok) {
                const errorData = await retryResponse.json().catch(() => ({ error: 'Upload failed' }));
                reject(new Error(errorData.error || `Failed to upload asset image (${retryResponse.status})`));
                return;
              }
              
              const retryData = await retryResponse.json();
              console.log('📥 Retry response:', retryData);
              resolve(retryData);
              return;
            } else {
              reject(new Error('Authentication failed. Please log in again.'));
              return;
            }
          } catch (authError) {
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { error: await response.text() };
          }

          reject(new Error(errorData.error || `Failed to upload asset image (${response.status})`));
          return;
        }

        const data = await response.json();
        console.log('📥 Asset upload response:', data);
        resolve(data);
      } catch (error) {
        console.error('Error uploading asset image:', error);
        reject(error instanceof Error ? error : new Error('Failed to upload asset image'));
      }
    });
  }

  /**
   * Check if current session user is an analyzer user and has executive access (Performance Inbox).
   * GET /m2/GetAnalyzer
   * @returns {Promise<{ isAnalyzer: boolean; hasExecutiveAccess: boolean }>}
   */
  async getIsAnalyzer(): Promise<{ isAnalyzer: boolean; hasExecutiveAccess: boolean }> {
    try {
      const baseUrl = this.getBaseUrl();
      const response = await fetch(`${baseUrl}/m2/GetAnalyzer`, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        return { isAnalyzer: false, hasExecutiveAccess: false };
      }
      const data = await response.json();
      return {
        isAnalyzer: Boolean(data?.isAnalyzer),
        hasExecutiveAccess: Boolean(data?.hasExecutiveAccess),
      };
    } catch {
      return { isAnalyzer: false, hasExecutiveAccess: false };
    }
  }

  /**
   * Upload CSV file(s) for Insight analyzer - backend stores in session for subsequent queries
   * POST /m2/upload-csv-analyzer
   * @param {File[]} files - CSV files to upload
   * @returns {Promise<{ uploaded_files?: Array<{ filename: string }>; total_uploaded?: number; total_failed?: number }>}
   */
  async uploadCsvAnalyzer(files: File[]): Promise<{
    uploaded_files?: Array<{ filename: string }>;
    total_uploaded?: number;
    total_failed?: number;
  }> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!files || files.length === 0) {
          reject(new Error('At least one file is required'));
          return;
        }

        const baseUrl = this.getBaseUrl();
        let sessionData = await this.checkSession();

        if (!sessionData.authenticated) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            if (jwtToken) {
              await this.authTokenLogin({ token: jwtToken });
              sessionData = await this.checkSession();
            } else {
              throw new Error('No authentication token available');
            }
          } catch (authError) {
            reject(new Error('Authentication failed. Please log in again.'));
            return;
          }
        }

        const formData = new FormData();
        files.forEach((file) => formData.append('files', file));

        const response = await fetch(`${baseUrl}/m2/upload-csv-analyzer`, {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });

        if (response.status === 401) {
          try {
            const authStore = typeof window !== 'undefined' ? localStorage.getItem('auth-store') : null;
            const jwtToken = authStore ? JSON.parse(authStore || '{}').state?.token : null;
            if (jwtToken) {
              await this.authTokenLogin({ token: jwtToken });
              const retryResponse = await fetch(`${baseUrl}/m2/upload-csv-analyzer`, {
                method: 'POST',
                credentials: 'include',
                body: formData,
              });
              if (!retryResponse.ok) {
                const errorData = await retryResponse.json().catch(() => ({ detail: 'Upload failed' }));
                reject(new Error(errorData.detail || errorData.error || `Upload failed (${retryResponse.status})`));
                return;
              }
              const retryData = await retryResponse.json();
              resolve(retryData);
              return;
            }
          } catch (_) {}
          reject(new Error('Authentication failed. Please log in again.'));
          return;
        }

        if (!response.ok) {
          let errorData: any;
          try {
            errorData = await response.json();
          } catch {
            errorData = { detail: await response.text() };
          }
          reject(new Error(errorData.detail || errorData.error || `Upload failed (${response.status})`));
          return;
        }

        const data = await response.json();
        resolve(data);
      } catch (error) {
        console.error('Error uploading CSV:', error);
        reject(error instanceof Error ? error : new Error('Failed to upload CSV files'));
      }
    });
  }

  /**
   * Clear uploaded CSV data from session (e.g. on refresh or when switching context)
   * POST /m2/clear-csv-analyzer
   * @returns {Promise<void>}
   */
  async clearCsvAnalyzer(): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        const baseUrl = this.getBaseUrl();
        const response = await fetch(`${baseUrl}/m2/clear-csv-analyzer`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok && response.status !== 403 && response.status !== 401) {
          try {
            const errorData = await response.json();
            reject(new Error(errorData.detail || errorData.error || 'Failed to clear CSV'));
            return;
          } catch {
            reject(new Error(`Clear CSV failed (${response.status})`));
            return;
          }
        }
        resolve();
      } catch (error) {
        console.warn('Clear CSV (non-blocking):', error);
        resolve();
      }
    });
  }
}

export const augmentAiApi = new AugmentAiApi();
