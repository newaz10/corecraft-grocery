export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
}

export interface DeliveryProfile {
  name: string;
  phone: string;
  address: string;
}

export interface LoginResult {
  user: AuthUser;
  accessToken: string;
  usedDemoAlias: boolean;
}
