import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, WritingStyle } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setRefreshToken: (refreshToken: string | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
  hasValidMembership: () => boolean;
  hasCredits: () => boolean;
  // 新增方法
  login: (code: string) => Promise<{ success: boolean; error?: string }>;
  refreshAuth: () => Promise<boolean>;
  checkAuth: () => Promise<void>;
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isLoading: true,

      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      setRefreshToken: (refreshToken) => set({ refreshToken }),
      setLoading: (isLoading) => set({ isLoading }),

      logout: async () => {
        // 调用登出 API
        try {
          await fetch(`${API_BASE}/api/auth/logout`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
          });
        } catch (error) {
          console.error('Logout error:', error);
        }
        set({ user: null, token: null, refreshToken: null });
      },

      isAuthenticated: () => !!get().token && !!get().user,

      hasValidMembership: () => {
        const user = get().user;
        if (!user?.memberExpiredAt) return false;
        return new Date(user.memberExpiredAt) > new Date();
      },

      hasCredits: () => {
        const user = get().user;
        if (!user) return false;
        return user.credits > 0;
      },

      // 微信登录
      login: async (code: string) => {
        set({ isLoading: true });
        try {
          const response = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ code }),
          });

          const data = await response.json();

          if (data.success && data.data) {
            set({
              user: data.data.user,
              token: data.data.token,
              refreshToken: data.data.refreshToken,
              isLoading: false,
            });
            return { success: true };
          }

          set({ isLoading: false });
          return { success: false, error: data.error || '登录失败' };
        } catch (error) {
          set({ isLoading: false });
          return { success: false, error: '网络错误，请稍后重试' };
        }
      },

      // 刷新认证状态
      refreshAuth: async () => {
        const { refreshToken } = get();
        if (!refreshToken) return false;

        try {
          const response = await fetch(`${API_BASE}/api/auth/refresh`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refreshToken }),
          });

          const data = await response.json();

          if (data.success && data.data) {
            set({
              token: data.data.token,
              refreshToken: data.data.refreshToken,
            });
            return true;
          }

          // 刷新失败，清除认证状态
          set({ user: null, token: null, refreshToken: null });
          return false;
        } catch (error) {
          console.error('Refresh auth error:', error);
          return false;
        }
      },

      // 检查认证状态（页面加载时调用）
      checkAuth: async () => {
        const { token, refreshToken, refreshAuth } = get();

        if (!token && !refreshToken) {
          set({ isLoading: false });
          return;
        }

        // 如果有 token，尝试验证
        if (token) {
          try {
            const response = await fetch(`${API_BASE}/api/auth/me`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            });

            const data = await response.json();

            if (data.success && data.data) {
              set({ user: data.data, isLoading: false });
              return;
            }
          } catch (error) {
            console.error('Check auth error:', error);
          }
        }

        // token 无效，尝试刷新
        if (refreshToken) {
          const refreshed = await refreshAuth();
          if (refreshed) {
            // 刷新成功，重新获取用户信息
            const newToken = get().token;
            try {
              const response = await fetch(`${API_BASE}/api/auth/me`, {
                headers: {
                  Authorization: `Bearer ${newToken}`,
                },
              });

              const data = await response.json();

              if (data.success && data.data) {
                set({ user: data.data, isLoading: false });
                return;
              }
            } catch (error) {
              console.error('Get user after refresh error:', error);
            }
          }
        }

        // 所有尝试都失败
        set({ user: null, token: null, refreshToken: null, isLoading: false });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
      }),
    }
  )
);

interface GeneratorState {
  productName: string;
  productFeatures: string;
  style: WritingStyle;
  isGenerating: boolean;
  result: {
    title: string;
    content: string;
    tags: string[];
  } | null;
  error: string | null;

  setProductName: (name: string) => void;
  setProductFeatures: (features: string) => void;
  setStyle: (style: WritingStyle) => void;
  setIsGenerating: (generating: boolean) => void;
  setResult: (result: GeneratorState['result']) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useGeneratorStore = create<GeneratorState>((set) => ({
  productName: '',
  productFeatures: '',
  style: 'zhongcao',
  isGenerating: false,
  result: null,
  error: null,

  setProductName: (productName) => set({ productName }),
  setProductFeatures: (productFeatures) => set({ productFeatures }),
  setStyle: (style) => set({ style }),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  setResult: (result) => set({ result, error: null }),
  setError: (error) => set({ error, result: null }),
  reset: () =>
    set({
      productName: '',
      productFeatures: '',
      style: 'zhongcao',
      result: null,
      error: null,
    }),
}));
