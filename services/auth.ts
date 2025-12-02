import { account } from '@/lib/appwrite';
import { ID, Models } from 'appwrite';

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export class AuthService {
  /**
   * Registra un nuevo usuario
   */
  async register({ email, password, name }: RegisterData): Promise<Models.User<Models.Preferences>> {
    try {
      const user = await account.create(ID.unique(), email, password, name);
      
      // Crear sesión automáticamente después del registro
      await this.login({ email, password });
      
      return user;
    } catch (error) {
      console.error('Error en registro:', error);
      throw error;
    }
  }

  /**
   * Inicia sesión con email y contraseña
   */
  async login({ email, password }: LoginData): Promise<Models.Session> {
    try {
      const session = await account.createEmailPasswordSession(email, password);
      return session;
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    }
  }

  /**
   * Cierra la sesión actual
   */
  async logout(): Promise<void> {
    try {
      await account.deleteSession('current');
    } catch (error) {
      console.error('Error en logout:', error);
      throw error;
    }
  }

  /**
   * Obtiene el usuario actual
   */
  async getCurrentUser(): Promise<Models.User<Models.Preferences> | null> {
    try {
      const user = await account.get();
      return user;
    } catch (error) {
      return null;
    }
  }

  /**
   * Verifica si hay una sesión activa
   */
  async isAuthenticated(): Promise<boolean> {
    try {
      await account.get();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Envía email de recuperación de contraseña
   */
  async sendPasswordRecovery(email: string): Promise<void> {
    try {
      const redirectUrl = `${window.location.origin}/reset-password`;
      await account.createRecovery(email, redirectUrl);
    } catch (error) {
      console.error('Error al enviar recuperación:', error);
      throw error;
    }
  }

  /**
   * Completa la recuperación de contraseña
   */
  async completePasswordRecovery(
    userId: string,
    secret: string,
    password: string
  ): Promise<void> {
    try {
      await account.updateRecovery(userId, secret, password);
    } catch (error) {
      console.error('Error al recuperar contraseña:', error);
      throw error;
    }
  }

  /**
   * Actualiza la contraseña del usuario actual
   */
  async updatePassword(oldPassword: string, newPassword: string): Promise<void> {
    try {
      await account.updatePassword(newPassword, oldPassword);
    } catch (error) {
      console.error('Error al actualizar contraseña:', error);
      throw error;
    }
  }

  /**
   * Actualiza el nombre del usuario
   */
  async updateName(name: string): Promise<Models.User<Models.Preferences>> {
    try {
      const user = await account.updateName(name);
      return user;
    } catch (error) {
      console.error('Error al actualizar nombre:', error);
      throw error;
    }
  }

  /**
   * Actualiza el email del usuario
   */
  async updateEmail(email: string, password: string): Promise<Models.User<Models.Preferences>> {
    try {
      const user = await account.updateEmail(email, password);
      return user;
    } catch (error) {
      console.error('Error al actualizar email:', error);
      throw error;
    }
  }

  /**
   * Obtiene todas las sesiones activas
   */
  async getSessions(): Promise<Models.Session[]> {
    try {
      const sessions = await account.listSessions();
      return sessions.sessions;
    } catch (error) {
      console.error('Error al obtener sesiones:', error);
      throw error;
    }
  }

  /**
   * Cierra todas las sesiones excepto la actual
   */
  async logoutOtherSessions(): Promise<void> {
    try {
      const sessions = await this.getSessions();
      const currentSession = await account.getSession('current');
      
      const otherSessions = sessions.filter(s => s.$id !== currentSession.$id);
      
      await Promise.all(
        otherSessions.map(session => account.deleteSession(session.$id))
      );
    } catch (error) {
      console.error('Error al cerrar otras sesiones:', error);
      throw error;
    }
  }

  /**
   * Cierra todas las sesiones
   */
  async logoutAllSessions(): Promise<void> {
    try {
      await account.deleteSessions();
    } catch (error) {
      console.error('Error al cerrar todas las sesiones:', error);
      throw error;
    }
  }
}

// Exportar instancia única del servicio
export const authService = new AuthService();
