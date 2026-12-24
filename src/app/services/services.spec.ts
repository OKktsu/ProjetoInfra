import { AuthService } from './auth.service';
import { EstoqueService, Item } from './estoque.service';

describe('serviços', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('cria conta, sai e só entra com a senha certa', async () => {
    const auth = new AuthService();
    expect(auth.logado).toBeFalse();
    expect(await auth.cadastrar('Ana', 'Ana', '123')).toContain('6 caracteres');
    expect(await auth.cadastrar('Ana', 'Ana', 'senha123')).toBeNull();
    expect(auth.logado).toBeTrue();
    expect(await auth.cadastrar('Outra', 'ana', 'senha123')).toContain('em uso');

    auth.sair();
    expect(auth.logado).toBeFalse();
    expect(await auth.entrar('ana', 'errada')).toContain('incorretos');
    expect(await auth.entrar('ana', 'senha123')).toBeNull();
    expect(auth.logado).toBeTrue();
  });

  it('entra como visitante sem mexer nas outras contas', async () => {
    const auth = new AuthService();
    await auth.cadastrar('Ana', 'ana', 'senha123');
    auth.sair();

    auth.entrarComoVisitante();
    expect(auth.logado).toBeTrue();
    auth.sair();
    auth.entrarComoVisitante();
    auth.sair();

    expect(await auth.entrar('visitante', 'qualquer')).toContain('incorretos');
    expect(await auth.entrar('ana', 'senha123')).toBeNull();
  });

  it('cria, edita e exclui itens, e guarda tudo no navegador', () => {
    const estoque = new EstoqueService();
    const item: Item = { id: 'x1', nome: 'Cadeira', estoque: 2, tipo: 'Acessório', status: 'active', setor: 'rh', observacoes: '' };
    expect(estoque.salvarItem({ ...item, estoque: -1 }, null)).toContain('quantidade');
    expect(estoque.salvarItem(item, null)).toBeNull();
    expect(estoque.salvarItem(item, null)).toContain('Já existe');

    expect(estoque.salvarItem({ ...item, id: '#X2', estoque: 5 }, '#X1')).toBeNull();
    expect(new EstoqueService().buscar('cadeira').map((i) => [i.id, i.estoque])).toEqual([['#X2', 5]]);

    estoque.excluirItem('#X2');
    expect(new EstoqueService().buscar('cadeira')).toEqual([]);
  });
});
