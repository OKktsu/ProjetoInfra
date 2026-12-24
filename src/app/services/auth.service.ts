import { Injectable } from '@angular/core';
import { ler, salvar } from './armazenamento';

interface Conta {
  nome: string;
  login: string;
  senhaHash: string;
}

const CONTAS = 'infra:contas';
const SESSAO = 'infra:sessao';
const VISITANTE = 'visitante';

@Injectable({ providedIn: 'root' })
export class AuthService {
  get logado(): boolean {
    const login = ler<string | null>(SESSAO, null);
    return !!login && this.contas().some((conta) => conta.login === login);
  }

  /** Devolve a mensagem de erro, ou null quando a conta foi criada. */
  async cadastrar(nome: string, login: string, senha: string): Promise<string | null> {
    const loginLimpo = this.normalizar(login);
    if (!nome.trim() || !loginLimpo || !senha) return 'Preencha todos os campos.';
    if (senha.length < 6) return 'A senha precisa ter pelo menos 6 caracteres.';
    const contas = this.contas();
    if (contas.some((conta) => conta.login === loginLimpo)) return 'Esse login já está em uso.';

    salvar(CONTAS, [...contas, { nome: nome.trim(), login: loginLimpo, senhaHash: await this.hash(loginLimpo, senha) }]);
    salvar(SESSAO, loginLimpo);
    return null;
  }

  /** Devolve a mensagem de erro, ou null quando o login deu certo. */
  async entrar(login: string, senha: string): Promise<string | null> {
    const loginLimpo = this.normalizar(login);
    if (!loginLimpo || !senha) return 'Preencha o login e a senha.';
    const conta = this.contas().find((c) => c.login === loginLimpo);
    if (!conta || conta.senhaHash !== (await this.hash(loginLimpo, senha))) return 'Login ou senha incorretos.';

    salvar(SESSAO, loginLimpo);
    return null;
  }

  /** Abre a demonstração sem cadastro. A conta não tem senha, então só este botão entra nela. */
  entrarComoVisitante(): void {
    const contas = this.contas();
    if (!contas.some((conta) => conta.login === VISITANTE)) {
      salvar(CONTAS, [...contas, { nome: 'Visitante', login: VISITANTE, senhaHash: '' }]);
    }
    salvar(SESSAO, VISITANTE);
  }

  sair(): void {
    localStorage.removeItem(SESSAO);
  }

  private contas(): Conta[] {
    return ler<Conta[]>(CONTAS, []);
  }

  private normalizar(login: string): string {
    return login.trim().toLowerCase();
  }

  private async hash(login: string, senha: string): Promise<string> {
    const bytes = new TextEncoder().encode(`${login}:${senha}`);
    const resumo = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(resumo), (b) => b.toString(16).padStart(2, '0')).join('');
  }
}
