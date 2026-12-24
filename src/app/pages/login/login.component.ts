import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  criandoConta = false;
  senhaVisivel = false;
  nome = '';
  login = '';
  senha = '';
  erro: string | null = null;

  constructor(private auth: AuthService, private router: Router) {}

  trocarModo(): void {
    this.criandoConta = !this.criandoConta;
    this.erro = null;
  }

  async visitar(): Promise<void> {
    this.auth.entrarComoVisitante();
    await this.router.navigateByUrl('/');
  }

  async enviar(): Promise<void> {
    this.erro = this.criandoConta
      ? await this.auth.cadastrar(this.nome, this.login, this.senha)
      : await this.auth.entrar(this.login, this.senha);

    if (!this.erro) {
      await this.router.navigateByUrl('/');
    }
  }
}
