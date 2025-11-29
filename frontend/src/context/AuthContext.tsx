import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type User = {
	id: string;
	username: string;
	teamName?: string;
	isAdmin?: boolean;
	[key: string]: any;
};

type LoginPayload = {
	token: string;
	user?: User;
};

interface AuthContextValue {
	user: User | null;
	token: string | null;
	isAuthenticated: boolean;
	isAdmin: boolean;
	login: (payload: LoginPayload) => void;
	loginWithCredentials: (credentials: Record<string, any>) => Promise<void>;
	logout: () => void;
	register: (data: Record<string, any>) => Promise<any>;
	fetchCurrentUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = 'dls_token';
const USER_KEY = 'dls_user';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
	const [token, setToken] = useState<string | null>(() => {
		try {
			return localStorage.getItem(TOKEN_KEY);
		} catch {
			return null;
		}
	});

	const [user, setUser] = useState<User | null>(() => {
		try {
			const raw = localStorage.getItem(USER_KEY);
			return raw ? (JSON.parse(raw) as User) : null;
		} catch {
			return null;
		}
	});

	useEffect(() => {
		try {
			if (token) localStorage.setItem(TOKEN_KEY, token);
			else localStorage.removeItem(TOKEN_KEY);
		} catch {
			// ignore storage errors
		}
	}, [token]);

	useEffect(() => {
		try {
			if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
			else localStorage.removeItem(USER_KEY);
		} catch {
			// ignore storage errors
		}
	}, [user]);

	useEffect(() => {
		// If a token exists but no user object, attempt to fetch current user from backend.
		if (token && !user) {
			fetchCurrentUser().catch(() => setToken(null));
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const login = ({ token: newToken, user: newUser }: LoginPayload) => {
		setToken(newToken);
		if (newUser) setUser(newUser);
	};

	const loginWithCredentials = async (credentials: Record<string, any>) => {
		const res = await fetch('http://localhost:5000/api/players/login', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(credentials),
		});
		if (!res.ok) {
			const text = await res.text();
			throw new Error(text || 'Login failed');
		}
		const data = await res.json();
		// Backend may return { token, player } or { token, user }
		if (!data?.token) throw new Error('No token returned from login');
		const returnedUser = data.user || data.player || null;
		login({ token: data.token, user: returnedUser });
	};

	const logout = () => {
		setToken(null);
		setUser(null);
	};

	const fetchCurrentUser = async () => {
		if (!token) return;
		const res = await fetch('http://localhost:5000/api/players/profile', {
			headers: { Authorization: `Bearer ${token}` },
		});
		if (!res.ok) throw new Error('Failed to fetch current user');
		const data = await res.json();
		setUser(data);
	};

	const register = async (payload: Record<string, any>) => {
		const res = await fetch('http://localhost:5000/api/players/register', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload),
		});
		if (!res.ok) {
			const text = await res.text();
			throw new Error(text || 'Registration failed');
		}
		return res.json();
	};

	return (
		<AuthContext.Provider
			value={{
				user,
				token,
				isAuthenticated: !!token,
				isAdmin: !!user?.isAdmin,
				login,
				loginWithCredentials,
				logout,
				register,
				fetchCurrentUser,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
};

export const useAuth = () => {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error('useAuth must be used within `AuthProvider`');
	return ctx;
};

export type { User };