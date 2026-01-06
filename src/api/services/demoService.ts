// Demo Service disabled - Backend removed
// This file is kept for potential future use but is currently disabled

export enum DemoApi {
	TOKEN_EXPIRED = "/user/tokenExpired",
}

// Mock service functions - Backend removed
const mockTokenExpired = () => {
	console.warn('Demo API disabled - Backend removed');
	return Promise.reject(new Error('Demo API disabled - Backend removed'));
};

export default {
	mockTokenExpired,
};