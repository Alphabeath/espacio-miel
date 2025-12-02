// Ejemplo de uso del hook useAuth

'use client';

import { useAuth, useCurrentUser, useLogin, useRegister } from '@/hooks/auth.hook';
import { useState } from 'react';

// 1. Uso básico - Hook principal useAuth
export function AuthExample() {
  const { user, isLoading, isAuthenticated, login, logout, register } = useAuth();

  const handleLogin = () => {
    login(
      { email: 'user@example.com', password: 'password123' },
      {
        onSuccess: () => {
          console.log('Login exitoso');
        },
        onError: (error) => {
          console.error('Error en login:', error);
        },
      }
    );
  };

  if (isLoading) return <div>Cargando...</div>;

  return (
    <div>
      {isAuthenticated ? (
        <div>
          <p>Bienvenido, {user?.name}</p>
          <button onClick={() => logout()}>Cerrar sesión</button>
        </div>
      ) : (
        <button onClick={handleLogin}>Iniciar sesión</button>
      )}
    </div>
  );
}

// 2. Uso individual - Hook de login
export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate(
      { email, password },
      {
        onSuccess: () => {
          console.log('Login exitoso');
          // Redireccionar o mostrar mensaje
        },
        onError: (error) => {
          console.error('Error:', error);
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Contraseña"
      />
      <button type="submit" disabled={login.isPending}>
        {login.isPending ? 'Iniciando sesión...' : 'Iniciar sesión'}
      </button>
      {login.error && <p>Error: {login.error.message}</p>}
    </form>
  );
}

// 3. Uso de registro
export function RegisterForm() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
  });
  const register = useRegister();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register.mutate(formData, {
      onSuccess: (user) => {
        console.log('Usuario registrado:', user);
        // Redireccionar al dashboard
      },
      onError: (error) => {
        console.error('Error en registro:', error);
      },
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        placeholder="Nombre"
      />
      <input
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        placeholder="Email"
      />
      <input
        type="password"
        value={formData.password}
        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        placeholder="Contraseña"
      />
      <button type="submit" disabled={register.isPending}>
        {register.isPending ? 'Registrando...' : 'Registrarse'}
      </button>
      {register.error && <p>Error: {register.error.message}</p>}
    </form>
  );
}

// 4. Protección de rutas
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Verificando autenticación...</div>;
  }

  if (!isAuthenticated) {
    // Redireccionar al login
    return <div>No autorizado. Por favor inicia sesión.</div>;
  }

  return <>{children}</>;
}

// 5. Perfil de usuario
export function UserProfile() {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) return <div>Cargando perfil...</div>;
  if (!user) return <div>No autenticado</div>;

  return (
    <div>
      <h2>Perfil de Usuario</h2>
      <p>Nombre: {user.name}</p>
      <p>Email: {user.email}</p>
      <p>ID: {user.$id}</p>
    </div>
  );
}
