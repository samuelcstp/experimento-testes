// 1. Mocka o repositório ANTES de importar o service
jest.mock("../../repositories/taskRepository", () => ({
  save: jest.fn(),
  findAll: jest.fn(),
  findById: jest.fn(),
  delete: jest.fn(),
}));

// 2. Importa o service e o mock do repositório
const taskService = require("../../services/taskService");
const repositoryMock = require("../../repositories/taskRepository");

describe('TaskService - Testes Unitários', () => {
  
  // Limpa o histórico de chamadas dos mocks antes de cada teste
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Requisito 1 & 10: Retorno válido e ID Único
  test('Deve retornar um objeto com id e title, e os IDs devem ser únicos', () => {
    const task1 = taskService.addTask('Estudar');
    const task2 = taskService.addTask('Estudar mais');

    expect(task1).toHaveProperty('id');
    expect(task1).toHaveProperty('title', 'Estudar');
    expect(task1.id).not.toBe(task2.id); // Garante que IDs consecutivos são únicos
  });

  // Requisito 2: Erro com string vazia
  test('Deve lançar erro "Titulo obrigatorio" quando chamada com string vazia ""', () => {
    expect(() => taskService.addTask("")).toThrow("Titulo obrigatorio");
  });

  // Requisito 3: Erro com número
  test('Deve lançar erro quando title é um número', () => {
    expect(() => taskService.addTask(42)).toThrow();
  });

  // Requisito 4: Chamada ao repository.save
  test('Deve chamar repository.save exatamente uma vez ao criar uma tarefa válida', () => {
    taskService.addTask('Estudar');
    expect(repositoryMock.save).toHaveBeenCalledTimes(1);
  });

  // Requisito 5: getTasks retornando valor do findAll via mockReturnValue
  test('Deve retornar o valor que repository.findAll retorna', () => {
    const listaMockada = [{ id: '1', title: 'Tarefa mockada' }];
    repositoryMock.findAll.mockReturnValue(listaMockada);

    const resultado = taskService.getTasks();
    expect(resultado).toEqual(listaMockada);
    expect(repositoryMock.findAll).toHaveBeenCalledTimes(1);
  });

  // Requisito 6: TDD Menos de 3 caracteres
  test('Deve lançar erro "Titulo muito curto" para títulos menores que 3 caracteres', () => {
    expect(() => taskService.addTask('Oi')).toThrow("Titulo muito curto");
  });

  // Requisito 7: Mais de 100 caracteres
  test('Deve lançar erro "Titulo muito longo" para títulos maiores que 100 caracteres', () => {
    const longo = 'a'.repeat(101);
    expect(() => taskService.addTask(longo)).toThrow("Titulo muito longo");
  });

  // Requisito 8: Implementação e testes do deleteTask(id)
  describe('deleteTask', () => {
    test('Deve chamar repository.delete com o id correto', () => {
      // Simula que a tarefa existe no banco
      repositoryMock.findById.mockReturnValue({ id: 'abc-123', title: 'Testar app' });

      taskService.deleteTask('abc-123');
      expect(repositoryMock.delete).toHaveBeenCalledWith('abc-123');
    });

    test('Deve lançar erro quando o id não existe', () => {
      // Simula que a tarefa NÃO existe
      repositoryMock.findById.mockReturnValue(null);

      expect(() => taskService.deleteTask('id-invalido')).toThrow("Tarefa não encontrada");
    });
  });

  // Requisito 9: test.each para múltiplos valores inválidos
  test.each([
    [null],
    [undefined],
    [42],
    [['Array de tarefas']],
    [{ title: 'Objeto' }]
  ])('Deve lançar erro ao tentar adicionar tarefa com título inválido: %p', (valorInvalido) => {
    expect(() => taskService.addTask(valorInvalido)).toThrow();
  });
});