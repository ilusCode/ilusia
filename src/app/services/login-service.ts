import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  validateCredentials(email: string, password: string): boolean {
    return email === environment.loginEmail && password === environment.loginPassword;
  }

  hasValidToken(): boolean {
    const token = localStorage.getItem('jwtToken');
    if (!token) return false;

    const payload = this.getJwtPayload(token);
    if (!payload?.exp) return false;

    const now = Math.floor(Date.now() / 1000);
    if (payload.exp <= now) {
      localStorage.removeItem('jwtToken');
      return false;
    }
    return true;
  }

  async generateJwt(email: string, password: string): Promise<string | null> {
    if (!this.validateCredentials(email, password)) return null;

    const header = { alg: 'HS256', typ: 'JWT' };
    const now = Math.floor(Date.now() / 1000);
    const payload = { email, iat: now, exp: now + environment.jwtTtl };

    const encodedHeader = this.base64UrlEncode(JSON.stringify(header));
    const encodedPayload = this.base64UrlEncode(JSON.stringify(payload));
    const signature = await this.sign(`${encodedHeader}.${encodedPayload}`);

    return `${encodedHeader}.${encodedPayload}.${signature}`;
  }

  private base64UrlEncode(value: string | Uint8Array): string {
    const bytes = typeof value === 'string' ? new TextEncoder().encode(value) : value;
    const base64 = btoa(String.fromCharCode(...bytes));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  private base64UrlDecode(value: string): string {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    return atob(padded);
  }

  private getJwtPayload(token: string): any | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const payload = this.base64UrlDecode(parts[1]);
      return JSON.parse(payload);
    } catch {
      return null;
    }
  }

  private async sign(message: string): Promise<string> {
    const keyData = new TextEncoder().encode(environment.jwtSecret);
    const cryptoKey = await window.crypto.subtle.importKey(
      'raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const signature = await window.crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(message));
    return this.base64UrlEncode(new Uint8Array(signature));
  }
}

