import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstoqueService, Item, STATUS, StatusItem, TIPOS } from '../../services/estoque.service';
import { Paginacao } from '../../services/paginacao';

@Component({
  selector: 'app-itens',
  imports: [CommonModule, FormsModule],
  templateUrl: './itens.component.html',
  styleUrl: './itens.component.css'
})
export class ItensComponent {
  readonly tipos = TIPOS;
  readonly opcoesStatus = STATUS;
  readonly sectors = [
    { id: 'geral', name: 'Geral', color: '#6c757d' },
    { id: 'ti', name: 'TI', color: '#007bff' },
    { id: 'vendas', name: 'Vendas', color: '#28a745' },
    { id: 'rh', name: 'RH', color: '#6f42c1' },
    { id: 'financeiro', name: 'Financeiro', color: '#fd7e14' },
  ];

  currentSector = 'geral';
  busca = '';
  filtroStatus: StatusItem | '' = '';
  paginacao = new Paginacao(13);

  openMenuId: string | null = null;
  modal: 'detalhes' | 'formulario' | 'excluir' | null = null;
  selecionado: Item | null = null;
  formulario: Item = this.itemVazio();
  erro: string | null = null;

  constructor(public estoque: EstoqueService) {}

  get filtrados(): Item[] {
    return this.estoque
      .buscar(this.busca)
      .filter((item) => item.setor === this.currentSector && (!this.filtroStatus || item.status === this.filtroStatus));
  }

  switchSector(sectorId: string): void {
    this.currentSector = sectorId;
    this.paginacao.pagina = 1;
  }

  openAcoes(id: string): void {
    this.openMenuId = this.openMenuId === id ? null : id;
  }

  verDetalhes(item: Item): void {
    this.abrir('detalhes', item);
  }

  adicionar(): void {
    this.formulario = this.itemVazio();
    this.abrir('formulario', null);
  }

  editar(item: Item): void {
    this.formulario = { ...item };
    this.abrir('formulario', item);
  }

  confirmarExclusao(item: Item): void {
    this.abrir('excluir', item);
  }

  salvar(): void {
    this.erro = this.estoque.salvarItem(this.formulario, this.selecionado?.id ?? null);
    if (!this.erro) {
      this.currentSector = this.formulario.setor;
      this.fechar();
    }
  }

  excluir(): void {
    if (this.selecionado) this.estoque.excluirItem(this.selecionado.id);
    this.fechar();
  }

  fechar(): void {
    this.modal = null;
    this.selecionado = null;
    this.erro = null;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!(event.target as HTMLElement).closest('.action-btn-container')) {
      this.openMenuId = null;
    }
  }

  private abrir(modal: 'detalhes' | 'formulario' | 'excluir', item: Item | null): void {
    this.modal = modal;
    this.selecionado = item;
    this.openMenuId = null;
    this.erro = null;
  }

  private itemVazio(): Item {
    return { id: '', nome: '', estoque: 1, tipo: 'Periférico', status: 'active', setor: this.currentSector, observacoes: '' };
  }
}
