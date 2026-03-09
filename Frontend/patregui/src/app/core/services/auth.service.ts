import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, LoginRequest, LoginResponse, DecodedToken } from '../models/auth.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'ikc_auth_token';
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;

  currentUser = signal<User | null>(null);
  isAuthenticated = computed(() => this.currentUser() !== null);

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    const token = this.getToken();
    if (token) {
      const decoded = this.decodeToken(token);
      if (decoded && !this.isTokenExpired(decoded)) {
        this.currentUser.set(this.extractUser(decoded));
      } else {
        this.clearAuth();
      }
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, credentials)
      .pipe(
        tap(response => {
          this.setToken(response.token);
          const decoded = this.decodeToken(response.token);
          if (decoded) {
            this.currentUser.set(this.extractUser(decoded));
          }
        })
      );
  }

  forgotPassword(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/forgot-password`, { email });
  }

  resetPassword(dto: { email: string; token: string; newPassword: string; confirmPassword: string }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/reset-password`, dto);
  }

  logout(): void {
    this.clearAuth();
    this.router.navigate(['/']);
  }

  hasRole(role: string): boolean {
    const user = this.currentUser();
    return user ? user.roles.includes(role) : false;
  }

  hasAnyRole(roles: string[]): boolean {
    const user = this.currentUser();
    return user ? roles.some(role => user.roles.includes(role)) : false;
  }

  getUsername(): string {
    const user = this.currentUser();
    return user?.email || '';
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  private clearAuth(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.currentUser.set(null);
  }

  private decodeToken(token: string): DecodedToken | null {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return decoded;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  private extractUser(decoded: DecodedToken): User {
    // Handle both 'role' and full ClaimTypes.Role URI
    const roleClaimKey = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';
    const roleClaim = decoded[roleClaimKey] || decoded.role || [];
    const roles = Array.isArray(roleClaim) ? roleClaim : [roleClaim];
    
    return {
      userId: decoded.nameidentifier || decoded.sub,
      email: decoded.email,
      roles: roles.filter((role): role is string => role !== undefined)
    };
  }

  private isTokenExpired(decoded: DecodedToken): boolean {
    if (!decoded.exp) return true;
    const expirationDate = new Date(decoded.exp * 1000);
    return expirationDate < new Date();
  }
}
