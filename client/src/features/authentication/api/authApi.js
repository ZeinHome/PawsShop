import { api } from "@shared/api/api";

class AuthApi {
  async register(data) {
    const { data: response } = await api.post(
      "/auth/register",
      data,
    );

    return response;
  }

  async login(data) {
    const { data: response } = await api.post(
      "/auth/login",
      data,
    );

    return response;
  }

  async logout() {
    const { data: response } = await api.post(
      "/auth/logout",
    );

    return response;
  }

  async getMe() {
    const { data: response } =
      await api.get("/auth/me");

    return response;
  }

  async updateProfile(data) {
    const { data: response } = await api.put(
      "/auth/profile",
      data,
    );

    return response;
  }

  async refresh() {
    const { data: response } = await api.post(
      "/auth/refresh",
    );

    return response;
  }
}

export const authApi = new AuthApi();
