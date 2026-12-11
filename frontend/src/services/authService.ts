import api from './api';

// Types
export interface RegisterData {
  emailOtpChallenge?: string;
  emailOtpCode?: string;
  phone?: string;
  registrationStep?: 2;
  currentState?: string;
  currentCity?: string;
  dateOfBirth?: string;
  isFresherCA?: boolean | string;
  resumeUrl?: string;
  linkedinUrl?: string;
  caFinal?: {
    bothGroups1stAttempt?: boolean;
    group1Attempts?: string;
    group1Month?: string;
    group1Year?: string;
    group2Attempts?: string;
    group2Month?: string;
    group2Year?: string;
    ranker?: string;
    completionSessionMonth?: string;
    completionSessionYear?: string;
    percentage?: string;
  };
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  role: 'candidate' | 'employer';
}

export interface MobileOtpChallenge {
  otpRequired: true;
  challenge: string;
  phoneLastFour: string;
}

export interface LoginData {
  email: string;
  password?: string;
  otpChallenge?: string;
  otpCode?: string;
}

export interface UserResponse {
  _id: string;
  id?: string;
  firstName: string;
  lastName: string;
  name?: string;
  email: string;
  role: 'candidate' | 'employer' | 'admin' | 'employee';
  token: string;
  phone?: string;
  city?: string;
  resumeUrl?: string;
  profileCompleted?: boolean;
  isReturningCandidate?: boolean;
  personalDetails?: any;
  caPortfolio?: any;
  caFinalInfo?: any;
  caInterInfo?: any;
  articleshipInfo?: any;
  qualifications?: any;
  experienceInfo?: any;
  isFresherCA?: boolean | string;
  companyName?: string;
  [key: string]: any;
}

export interface PasswordResetTokenResponse {
  resetToken: string;
}

export interface MessageResponse {
  message: string;
}

const storeSession = (session: UserResponse): UserResponse => {
  if (!session) return session;

  const accountId = session.id || session._id;
  if (session.role === 'candidate' && session.token && accountId) {
    const loginKey = `fast-careers:candidate-signed-in:${accountId}`;
    session.isReturningCandidate = localStorage.getItem(loginKey) === '1';
    // Keep this browser preference across logout, independent of the active session.
    localStorage.setItem(loginKey, '1');
  }

  localStorage.setItem('user', JSON.stringify(session));
  if (session.token) localStorage.setItem('token', session.token);
  return session;
};

const register = async (userData: RegisterData): Promise<UserResponse> => {
  const { data } = await api.post<UserResponse>('/users', userData);
  return storeSession(data);
};

const updateProfile = async (profile: Pick<UserResponse, 'caPortfolio' | 'experienceInfo' | 'qualifications' | 'resumeUrl' | 'profileCompleted' | 'personalDetails'> & { expectedRegistrationStep?: number; otpChallenge?: string; otpCode?: string }): Promise<UserResponse> => {
  const { data } = await api.put<UserResponse>('/users/profile', profile);
  return storeSession(data);
};

const requestRegistrationOtp = async () => {
  const { data } = await api.post<MobileOtpChallenge | { otpRequired: false }>('/users/registration-otp');
  return data;
};

const login = async (userData: LoginData): Promise<UserResponse | MobileOtpChallenge> => {
  const { data } = await api.post<UserResponse | MobileOtpChallenge>('/users/login', userData);
  if (data.otpRequired === true) return data as MobileOtpChallenge;
  return storeSession(data as UserResponse);
};

const requestPasswordResetOtp = async (email: string): Promise<MessageResponse> => {
  const response = await api.post('/users/forgot-password', { email });
  return response.data;
};

const verifyPasswordResetOtp = async (email: string, otp: string): Promise<PasswordResetTokenResponse> => {
  const response = await api.post('/users/verify-password-reset-otp', { email, otp });
  return response.data;
};

const resetPassword = async (email: string, resetToken: string, password: string): Promise<MessageResponse> => {
  const response = await api.post('/users/reset-password', { email, resetToken, password });
  return response.data;
};

const checkPhone = async (phone: string): Promise<{ exists: boolean }> => {
  const response = await api.get(`/users/check-phone?phone=${encodeURIComponent(phone)}`);
  return response.data;
};

// Logout user
const logout = () => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
};

const requestRegistrationEmailOtp = async (email: string) => {
  const { data } = await api.post<{ challenge: string }>('/users/registration-email-otp', { email });
  return data;
};

const authService = {
  register,
  requestRegistrationEmailOtp,
  updateProfile,
  requestRegistrationOtp,
  login,
  requestPasswordResetOtp,
  verifyPasswordResetOtp,
  resetPassword,
  checkPhone,
  logout,
};

export default authService;
