// Auth service using localStorage for user management

export interface User {
  email: string;
  username: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: Omit<User, 'password'>;
}

const USERS_KEY = 'pokedex_users';
const CURRENT_USER_KEY = 'pokedex_current_user';

const getStoredUsers = (): User[] => {
  const stored = localStorage.getItem(USERS_KEY);
  return stored ? JSON.parse(stored) : [];
};

const saveUsers = (users: User[]): void => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const authService = {
  register(email: string, username: string, password: string): AuthResponse {
    const users = getStoredUsers();

    // Check if email already exists
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, message: 'Email already registered' };
    }

    // Check if username already exists
    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      return { success: false, message: 'Username already taken' };
    }

    // Add new user
    const newUser: User = { email, username, password };
    users.push(newUser);
    saveUsers(users);

    return {
      success: true,
      message: 'Registration successful',
      user: { email, username },
    };
  },

  login(email: string, password: string): AuthResponse {
    const users = getStoredUsers();

    const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
      return { success: false, message: 'Invalid email or password' };
    }

    // Store current user session
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ email: user.email, username: user.username }));

    return {
      success: true,
      message: 'Login successful',
      user: { email: user.email, username: user.username },
    };
  },

  logout(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser(): Omit<User, 'password'> | null {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    return stored ? JSON.parse(stored) : null;
  },
};
