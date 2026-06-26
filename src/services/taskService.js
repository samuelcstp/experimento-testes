const repository = require("../repositories/taskRepository");

function addTask(title) {
    // 1. Validação de presença e tipo
    if (title === "") {
        throw new Error("Titulo obrigatorio"); 
    }
    if (!title || typeof title !== 'string') {
        throw new Error("Título deve ser uma string");
    }

    // 2. Validações de tamanho (Requisitos de TDD)
    if (title.length < 3) {
        throw new Error("Titulo muito curto");
    }
    if (title.length > 100) {
        throw new Error("Titulo muito longo");
    }

    const task = {
        // Date.now() pode colidir se gerado no exato mesmo milissegundo.
        // Número aleatório para garantir IDs únicos em chamadas consecutivas.
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        title
    };

    repository.save(task);
    return task;
}

function getTasks() {
    return repository.findAll();
}

function deleteTask(id) {
    // Verifica se a tarefa existe antes de deletar
    const task = repository.findById(id);
    if (!task) {
        throw new Error("Tarefa não encontrada");
    }
    
    repository.delete(id);
}

module.exports = {
    addTask,
    getTasks,
    deleteTask // exportar a nova função
};