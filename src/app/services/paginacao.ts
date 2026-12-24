export class Paginacao {
  pagina = 1;

  constructor(private porPagina: number) {}

  total(lista: unknown[]): number {
    return Math.max(1, Math.ceil(lista.length / this.porPagina));
  }

  /** Página em exibição: nunca passa da última, mesmo quando a lista encolhe. */
  atual(lista: unknown[]): number {
    return Math.min(this.pagina, this.total(lista));
  }

  itens<T>(lista: T[]): T[] {
    const inicio = (this.atual(lista) - 1) * this.porPagina;
    return lista.slice(inicio, inicio + this.porPagina);
  }
}
