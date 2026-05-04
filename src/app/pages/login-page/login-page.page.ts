import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from '../../services/login-service';

@Component({
  selector: 'app-login-page',
  templateUrl: './login-page.page.html',
  styleUrls: ['./login-page.page.scss'],
  standalone: false
})
export class LoginPagePage implements OnInit {
  credentials = {
    email: 'x@x.com',
    password: 'ilusiaPassword'
  };

  constructor(private router: Router, private loginService: LoginService) { }

  ngOnInit() {
    this.loginService.hasValidToken() && this.router.navigateByUrl('/home-page');
  }

  get isFormValid(): boolean {
    return this.credentials.email.trim().length > 0 && this.credentials.password.trim().length > 0;
  }

  onSubmit() {
    console.log('Login', this.credentials);

    if (!this.loginService.validateCredentials(this.credentials.email, this.credentials.password)) {
      console.warn('Credenciales inválidas');
      this.router.navigateByUrl('');
    } else {
      this.loginService.generateJwt(this.credentials.email, this.credentials.password)
        .then(token => {
          if (token) {
            console.log('JWT generado:', token);
            localStorage.setItem('jwtToken', token);
            this.router.navigateByUrl('/home-page');
          } else {
            console.error('Error al generar JWT');
          }
        });
    }
  }

}
