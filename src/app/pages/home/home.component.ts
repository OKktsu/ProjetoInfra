import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstoqueService, Item, StatusItem } from '../../services/estoque.service';
import { Paginacao } from '../../services/paginacao';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  busca = '';
  paginacao = new Paginacao(10);

  constructor(public estoque: EstoqueService) {}

  /** Itens que precisam de atenção: pendentes, inativos ou em manutenção. */
  get alertas(): Item[] {
    return this.estoque.buscar(this.busca).filter((item) => ['pending', 'inactive', 'maintenance'].includes(item.status));
  }

  contar(status: StatusItem): number {
    return this.estoque.itens.filter((item) => item.status === status).length;
  }
}
