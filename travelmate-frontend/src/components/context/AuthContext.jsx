import React, {
  createContext,
  useState,
  useContext,
  useEffect
} from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/auth`;
const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      validateTokenWithServer(storedToken)
        .then((isValid) => {
          if (isValid) {
            setToken(storedToken);
            getCurrentUser(storedToken).then(() => setIsAuthenticated(true));
          } else {
            clearAuthData();
          }
        })
        .catch(clearAuthData)
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const isOAuthRedirect = window.location.pathname.includes('/oauth2/redirect');
  
    if (isOAuthRedirect) {
      handleOAuthLoginCallback().finally(() => setIsLoading(false));
      return;
    }
  
    const storedToken = localStorage.getItem('token');
  
    if (storedToken) {
      validateTokenWithServer(storedToken)
        .then((isValid) => {
          if (isValid) {
            setToken(storedToken);
            getCurrentUser(storedToken).then(() => setIsAuthenticated(true));
          } else {
            clearAuthData();
          }
        })
        .catch(clearAuthData)
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);
  
  const loginWithOAuth2Token = async (oauthToken) => {
    try {
      // Store the token
      localStorage.setItem('token', oauthToken);
      setToken(oauthToken);

      // Fetch user data using the OAuth2 token
      const response = await fetch(`${API_BASE_URL}/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${oauthToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        setIsAuthenticated(true);
        return { success: true, user: userData };
      } else {
        // If fetching user data fails, clean up
        localStorage.removeItem('token');
        setToken(null);
        throw new Error('Failed to fetch user data');
      }
    } catch (error) {
      console.error('OAuth2 login failed:', error);
      localStorage.removeItem('token');
      setToken(null);
      return { success: false, message: 'OAuth2 authentication failed' };
    }
  };

  const clearAuthData = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const validateTokenWithServer = async (authToken) => {
    try {
      const res = await fetch(`${API_BASE_URL}/validate`, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  const getCurrentUser = async (authToken = token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/me`, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });

      if (!res.ok) throw new Error('Failed to fetch user');

      const data = await res.json();

      const filteredUser = {
        id: data.id,
        username: data.username,
        email: data.email
      };

      setUser(filteredUser);
      localStorage.setItem('user', JSON.stringify(filteredUser));
      return filteredUser;
    } catch (err) {
      console.error('Error fetching current user:', err);
      throw err;
    }
  };

  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');

      localStorage.setItem('token', data.token);
      setToken(data.token);

      await getCurrentUser(data.token);
      setIsAuthenticated(true);

      return {
        success: true,
        message: 'Login successful',
        token: data.token
      };
    } catch (err) {
      console.error('Login failed:', err);
      return {
        success: false,
        message: err.message || 'Login failed'
      };
    }
  };

  const register = async (username, email, password) => {
    try {
      const res = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });

      const data = await res.json();
      console.log('Registration response:', data);
      if (!res.ok) throw new Error(data.message || 'Registration failed');

      return {
        success: true,
        message: data.message,
        userId: data.id
      };
    } catch (err) {
      console.error('Registration error:', err);
      return { success: false, message: err.message };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await fetch(`${API_BASE_URL}/logout`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          credentials: 'include'
        });
      }
    } catch (err) {
      console.warn('Server logout failed:', err);
    } finally {
      clearAuthData();
    }
  };
  const handleOAuthLoginCallback = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/oauth/callback`, {
        method: 'GET',
        credentials: 'include' // Important if using HttpOnly cookies
      });
  
      if (!res.ok) throw new Error('OAuth callback failed');
  
      const data = await res.json();
  
      if (data.token) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
  
        await getCurrentUser(data.token);
        setIsAuthenticated(true);
      }
    } catch (err) {
      console.error('OAuth login failed:', err);
      clearAuthData();
    }
  };
  
  const refreshToken = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/refresh`, {
            method: 'POST',
            credentials: 'include'
        });
        if (res.ok) {
            const data = await res.json();
            localStorage.setItem('token', data.token); // Accessing `data.token`
            setToken(data.token);
            return true;
        } else {
            logout();
            return false;
        }
    } catch (err) {
        console.error('Token refresh failed:', err);
        logout();
        return false;
    }
};
  const handleTokenRefresh = async () => {
    const refreshed = await refreshToken();
    if (!refreshed) {
      await logout();
      throw new Error('Session expired. Please login again.');
    }
  };

  const authenticatedFetch = async (url, options = {}) => {
    try {
      let fullUrl;

      if (url.startsWith('http://') || url.startsWith('https://')) {
        fullUrl = url;
      } else if (url.startsWith('/api')) {
        fullUrl = `${BACKEND_BASE_URL}${url}`;
      } else {
        fullUrl = `${BACKEND_BASE_URL}/api/${url.startsWith('/') ? url.slice(1) : url}`;
      }

      const requestOptions = {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${token || getStoredToken()}`
        }
      };

      if (!(options.body instanceof FormData)) {
        requestOptions.headers['Content-Type'] = 'application/json';
      }

      let response = await fetch(fullUrl, requestOptions);

      if (response.status === 401) {
        console.log('Token expired, refreshing...');
        await handleTokenRefresh();

        const newToken = getStoredToken();
        const retryOptions = {
          ...requestOptions,
          headers: {
            ...requestOptions.headers,
            Authorization: `Bearer ${newToken}`
          }
        };

        response = await fetch(fullUrl, retryOptions);
      }

      return response;
    } catch (error) {
      console.error('authenticatedFetch error:', error);
      throw error;
    }
  };

  const getAuthHeaders = () => ({
    Authorization: token ? `Bearer ${token}` : undefined,
    'Content-Type': 'application/json'
  });

  const getStoredToken = () => localStorage.getItem('token');

  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem('user', JSON.stringify(newUser));
  };

  const hasRole = (role) => user?.roles?.includes(role) ?? false;

  const hasAnyRole = (roles) =>
    Array.isArray(roles) && roles.some((role) => user?.roles?.includes(role));

  const value = {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    logout,
    register,
    refreshToken,
    updateUser,
    getCurrentUser,
    getAuthHeaders,
    authenticatedFetch,
    validateTokenWithServer,
    verifyToken: validateTokenWithServer,
    hasRole,
    hasAnyRole,
    handleOAuthLoginCallback,
    loginWithOAuth2Token
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export { AuthProvider, AuthContext };
