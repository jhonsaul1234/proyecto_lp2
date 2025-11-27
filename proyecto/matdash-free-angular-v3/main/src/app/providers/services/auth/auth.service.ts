import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';


import {EntityDataService} from '../../utils/entity-data.service';
import {END_POINTS} from '../../utils/end-points';
import {AuthResponse} from "../../../models/auth.response.model";


@Injectable({providedIn: 'root'})
export class AuthService extends EntityDataService<AuthResponse> {
  private readonly ACCESS_TOKEN = 'access_token';
  private readonly USER_INFO = 'auth_user';

  constructor(protected override httpClient: HttpClient) {
    super(httpClient, END_POINTS.login);
  }

  public getAccessToken(): string | null {
    return localStorage.getItem(this.ACCESS_TOKEN);
  }

  public setAccessToken(accessToken: string | null): void {
    if (accessToken != null) {
      localStorage.setItem(this.ACCESS_TOKEN, accessToken);
    }
  }

  public setSession(authResponse: AuthResponse): void {
    if (authResponse?.token) {
      localStorage.setItem(this.ACCESS_TOKEN, authResponse.token);
    }
    localStorage.setItem(this.USER_INFO, JSON.stringify(authResponse));
  }

  public getCurrentUser(): AuthResponse | null {
    const storedUser = localStorage.getItem(this.USER_INFO);
    if (!storedUser) {
      return null;
    }
    try {
      return JSON.parse(storedUser);
    } catch {
      return null;
    }
  }

  public isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  public hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    if (!user?.roles) {
      return false;
    }
    return user.roles.includes(role);
  }

  public isAdmin(): boolean {
    return this.hasRole('ROLE_ADMIN');
  }

  public logout(): void {
    localStorage.removeItem(this.ACCESS_TOKEN);
    localStorage.removeItem(this.USER_INFO);
  }
}
