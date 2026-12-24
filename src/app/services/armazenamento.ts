// Projeto sem back-end: tudo fica salvo no navegador de quem usa.
export function ler<T>(chave: string, padrao: T): T {
  try {
    const salvo = localStorage.getItem(chave);
    return salvo ? (JSON.parse(salvo) as T) : padrao;
  } catch {
    return padrao;
  }
}

export function salvar(chave: string, valor: unknown): void {
  localStorage.setItem(chave, JSON.stringify(valor));
}
