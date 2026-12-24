import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstoqueService, Item, Movimentacao } from '../../services/estoque.service';
import { Paginacao } from '../../services/paginacao';

@Component({
  selector: 'app-historico',
  imports: [CommonModule, FormsModule],
  templateUrl: './historico.component.html',
  styleUrl: './historico.component.css'
})
export class HistoricoComponent {
  readonly estados = ['Em uso', 'Em manutenção', 'Disponível'];
  readonly sectors = [
    { id: 'historico', name: 'Histórico', color: '#6c757d' },
    { id: 'informacoes', name: 'Informações', color: '#007bff' },
  ];

  currentSector = 'historico';
  itemId: string;
  busca = '';
  filtroEstado = '';
  paginacao = new Paginacao(5);
  expandida: number | null = null;
  modalAdd = false;
  formulario = this.movimentacaoVazia();
  erro: string | null = null;

  constructor(public estoque: EstoqueService) {
    const comHistorico = estoque.itens.find((item) => estoque.movimentacoes.some((m) => m.itemId === item.id));
    this.itemId = (comHistorico ?? estoque.itens[0])?.id ?? '';
  }

  get item(): Item | undefined {
    return this.estoque.itens.find((item) => item.id === this.itemId);
  }

  get filtradas(): Movimentacao[] {
    const termo = this.busca.trim().toLowerCase();
    return this.estoque.movimentacoes.filter(
      (m) =>
        m.itemId === this.itemId &&
        (!this.filtroEstado || m.estado === this.filtroEstado) &&
        (!termo || [m.pessoa, m.motivo, m.observacoes].some((v) => v.toLowerCase().includes(termo))),
    );
  }

  abrirModal(): void {
    this.formulario = this.movimentacaoVazia();
    this.erro = null;
    this.modalAdd = true;
  }

  salvar(): void {
    this.erro = this.estoque.registrar({ ...this.formulario, itemId: this.itemId });
    if (!this.erro) {
      this.modalAdd = false;
      this.currentSector = 'historico';
      this.paginacao.pagina = 1;
    }
  }

  private movimentacaoVazia() {
    const hoje = new Date();
    const data = [hoje.getFullYear(), hoje.getMonth() + 1, hoje.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    return { data, pessoa: '', estado: 'Em uso', motivo: '', observacoes: '' };
  }
}
