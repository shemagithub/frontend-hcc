// User Service disabled - Backend removed
// This file is kept for potential future use but is currently disabled

import type { UserInfo, UserToken } from "#/entity";

export interface SignInReq {
	username: string;
	password: string;
}

export interface SignUpReq extends SignInReq {
	email: string;
}
export type SignInRes = UserToken & { user: UserInfo };

export enum UserApi {
	SignIn = "/auth/signin",
	SignUp = "/auth/signup",
	Logout = "/auth/logout",
	Refresh = "/auth/refresh",
	User = "/user",
}

// Mock service functions - Backend removed
const signin = (data: SignInReq) => {
	console.warn('User API disabled - Backend removed');
	return Promise.reject(new Error('User API disabled - Backend removed'));
};

const signup = (data: SignUpReq) => {
	console.warn('User API disabled - Backend removed');
	return Promise.reject(new Error('User API disabled - Backend removed'));
};

const logout = () => {
	console.warn('User API disabled - Backend removed');
	return Promise.reject(new Error('User API disabled - Backend removed'));
};

const findById = (id: string) => {
	console.warn('User API disabled - Backend removed');
	return Promise.reject(new Error('User API disabled - Backend removed'));
};

export default {
	signin,
	signup,
	findById,
	logout,
};