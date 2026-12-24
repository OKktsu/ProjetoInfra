import { Injectable } from '@angular/core';
import { ler, salvar } from './armazenamento';
import { ITENS_INICIAIS, MOVIMENTACOES_INICIAIS } from './itens-iniciais';

export type StatusItem = 'active' | 'pending' | 'inactive' | 'maintenance' | 'on-sale';

export interface Item {
  id: string;
  nome: string;
  estoque: number;
  tipo: string;
  status: StatusItem;
  setor: string;
  observacoes: string;
}

export interface Movimentacao {
  id: number;
  itemId: string;
  data: string;
  pessoa: string;
  estado: string;
  motivo: string;
  observacoes: string;
}

export const STATUS: { valor: StatusItem; texto: string }[] = [
  { valor: 'active', texto: 'Ativo' },
  { valor: 'pending', texto: 'Pendente' },
  { valor: 'inactive', texto: 'Inativo' },
  { valor: 'maintenance', texto: 'Manutenção' },
  { valor: 'on-sale', texto: 'Em Oferta' },
];

export const TIPOS = [
  'Periférico', 'Monitor', 'Computador', 'Audio', 'Armazenamento', 'Componente', 'Rede', 'Impressora',
  'Gabinete', 'Refrigeração', 'Tablet', 'Smartphone', 'Acessório', 'Cabo', 'Energia', 'Apresentação',
  'Scanner', 'Telefonia', 'Calculadora',
];

const ITENS = 'infra:itens';
const MOVIMENTACOES = 'infra:movimentacoes';

@Injectable({ providedIn: 'root' })
export class EstoqueService {
  itens: Item[] = ler(ITENS, ITENS_INICIAIS);
  movimentacoes: Movimentacao[] = ler(MOVIMENTACOES, MOVIMENTACOES_INICIAIS);

  textoStatus(status: StatusItem): string {
    return STATUS.find((s) => s.valor === status)?.texto ?? status;
  }

  buscar(texto: string, itens = this.itens): Item[] {
    const termo = texto.trim().toLowerCase();
    if (!termo) return itens;
    return itens.filter((item) => [item.nome, item.id, item.tipo].some((v) => v.toLowerCase().includes(termo)));
  }

  /** Cria ou, quando recebe o ID original, edita. Devolve a mensagem de erro, ou null se salvou. */
  salvarItem(item: Item, idOriginal: string | null): string | null {
    const numero = item.id.trim().replace(/^#/, '').toUpperCase();
    const novo: Item = { ...item, id: `#${numero}`, nome: item.nome.trim(), estoque: Number(item.estoque) };
    if (!novo.nome || !numero) return 'Preencha o nome e o ID.';
    if (item.estoque === null || !Number.isInteger(novo.estoque) || novo.estoque < 0) {
      return 'A quantidade precisa ser um número inteiro a partir de 0.';
    }
    if (novo.id !== idOriginal && this.itens.some((i) => i.id === novo.id)) return 'Já existe um item com esse ID.';

    if (idOriginal) {
      this.itens = this.itens.map((i) => (i.id === idOriginal ? novo : i));
      this.gravarMovimentacoes(this.movimentacoes.map((m) => (m.itemId === idOriginal ? { ...m, itemId: novo.id } : m)));
    } else {
      this.itens = [novo, ...this.itens];
    }
    salvar(ITENS, this.itens);
    return null;
  }

  excluirItem(id: string): void {
    this.itens = this.itens.filter((i) => i.id !== id);
    salvar(ITENS, this.itens);
    this.gravarMovimentacoes(this.movimentacoes.filter((m) => m.itemId !== id));
  }

  registrar(movimentacao: Omit<Movimentacao, 'id'>): string | null {
    if (!movimentacao.data || !movimentacao.pessoa.trim() || !movimentacao.motivo.trim()) {
      return 'Preencha a data, a pessoa e o motivo.';
    }
    const id = Math.max(0, ...this.movimentacoes.map((m) => m.id)) + 1;
    this.gravarMovimentacoes([{ ...movimentacao, id }, ...this.movimentacoes]);
    return null;
  }

  private gravarMovimentacoes(movimentacoes: Movimentacao[]): void {
    this.movimentacoes = movimentacoes;
    salvar(MOVIMENTACOES, movimentacoes);
  }
}
