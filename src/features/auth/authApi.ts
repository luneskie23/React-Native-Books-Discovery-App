import { requestJson } from '../../shared/api/httpClient';
import {
  AuthSession,
  AuthUser,
  DummyJsonLoginResponse,
  DummyJsonRegisterResponse,
  LoginRequest,
  RegisterRequest,
} from '../../shared/types/auth';

const DUMMYJSON_BASE_URL = 'https://dummyjson.com';

function mapUserDtoToDomain(dto: {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}): AuthUser {
  return {
    id: dto.id,
    username: dto.username,
    email: dto.email,
    firstName: dto.firstName,
    lastName: dto.lastName,
    image: dto.image,
  };
}

export async function loginWithDummyJson(
  payload: LoginRequest,
): Promise<AuthSession> {
  const dto = await requestJson<DummyJsonLoginResponse>(
    `${DUMMYJSON_BASE_URL}/auth/login`,
    {
      method: 'POST',
      body: {
        username: payload.username,
        password: payload.password,
        expiresInMins: 60,
      },
    },
  );

  return {
    accessToken: dto.accessToken,
    refreshToken: dto.refreshToken,
    user: mapUserDtoToDomain(dto),
  };
}

export async function fetchCurrentDummyJsonUser(
  accessToken: string,
): Promise<AuthUser> {
  const dto = await requestJson<DummyJsonLoginResponse>(
    `${DUMMYJSON_BASE_URL}/auth/me`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  return mapUserDtoToDomain(dto);
}

export async function registerWithDummyJson(
  payload: RegisterRequest,
): Promise<DummyJsonRegisterResponse> {
  return requestJson<DummyJsonRegisterResponse>(
    `${DUMMYJSON_BASE_URL}/users/add`,
    {
      method: 'POST',
      body: {
        firstName: payload.firstName,
        lastName: payload.lastName,
        username: payload.username,
        email: payload.email,
        password: payload.password,
      },
    },
  );
}
