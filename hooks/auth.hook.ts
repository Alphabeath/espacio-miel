import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService, type LoginData, type RegisterData } from '@/services/auth';

export const AUTH_KEYS = {
  user: ['auth', 'user'] as const,
  sessions: ['auth', 'sessions'] as const,
};

/**
 * Hook para obtener el usuario actual
 */
export function useCurrentUser() {
  return useQuery({
    queryKey: AUTH_KEYS.user,
    queryFn: () => authService.getCurrentUser(),
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: false,
  });
}

/**
 * Hook para verificar autenticación
 */
export function useIsAuthenticated() {
  const { data: user, isLoading } = useCurrentUser();
  
  return {
    isAuthenticated: !!user,
    isLoading,
    user,
  };
}

/**
 * Hook para registro de usuarios
 */
export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RegisterData) => authService.register(data),
    onSuccess: (user) => {
      // Actualizar el cache con el nuevo usuario
      queryClient.setQueryData(AUTH_KEYS.user, user);
    },
  });
}

/**
 * Hook para login
 */
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginData) => authService.login(data),
    onSuccess: async () => {
      // Invalidar y refetch del usuario actual
      await queryClient.invalidateQueries({ queryKey: AUTH_KEYS.user });
      queryClient.refetchQueries({ queryKey: AUTH_KEYS.user });
    },
  });
}

/**
 * Hook para logout
 */
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      // Limpiar todos los datos de autenticación
      queryClient.setQueryData(AUTH_KEYS.user, null);
      queryClient.clear(); // Limpiar todo el cache
    },
  });
}

/**
 * Hook para obtener todas las sesiones
 */
export function useSessions() {
  return useQuery({
    queryKey: AUTH_KEYS.sessions,
    queryFn: () => authService.getSessions(),
    staleTime: 1000 * 60 * 2, // 2 minutos
  });
}

/**
 * Hook para cerrar otras sesiones
 */
export function useLogoutOtherSessions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logoutOtherSessions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AUTH_KEYS.sessions });
    },
  });
}

/**
 * Hook para cerrar todas las sesiones
 */
export function useLogoutAllSessions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logoutAllSessions(),
    onSuccess: () => {
      queryClient.setQueryData(AUTH_KEYS.user, null);
      queryClient.clear();
    },
  });
}

/**
 * Hook para recuperación de contraseña
 */
export function usePasswordRecovery() {
  return useMutation({
    mutationFn: (email: string) => authService.sendPasswordRecovery(email),
  });
}

/**
 * Hook para completar recuperación de contraseña
 */
export function useCompletePasswordRecovery() {
  return useMutation({
    mutationFn: ({
      userId,
      secret,
      password,
    }: {
      userId: string;
      secret: string;
      password: string;
    }) => authService.completePasswordRecovery(userId, secret, password),
  });
}

/**
 * Hook para actualizar contraseña
 */
export function useUpdatePassword() {
  return useMutation({
    mutationFn: ({
      oldPassword,
      newPassword,
    }: {
      oldPassword: string;
      newPassword: string;
    }) => authService.updatePassword(oldPassword, newPassword),
  });
}

/**
 * Hook para actualizar nombre
 */
export function useUpdateName() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => authService.updateName(name),
    onSuccess: (user) => {
      queryClient.setQueryData(AUTH_KEYS.user, user);
    },
  });
}

/**
 * Hook para actualizar email
 */
export function useUpdateEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authService.updateEmail(email, password),
    onSuccess: (user) => {
      queryClient.setQueryData(AUTH_KEYS.user, user);
    },
  });
}

/**
 * Hook principal que agrupa toda la funcionalidad de autenticación
 */
export function useAuth() {
  const { data: user, isLoading } = useCurrentUser();
  const loginMutation = useLogin();
  const logoutMutation = useLogout();
  const registerMutation = useRegister();

  return {
    // Estado
    user,
    isLoading,
    isAuthenticated: !!user,

    // Métodos de autenticación
    login: loginMutation.mutate,
    logout: logoutMutation.mutate,
    register: registerMutation.mutate,

    // Estados de las mutaciones
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    isRegistering: registerMutation.isPending,

    // Errores
    loginError: loginMutation.error,
    logoutError: logoutMutation.error,
    registerError: registerMutation.error,
  };
}
