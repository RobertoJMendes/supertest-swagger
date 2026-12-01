import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Define o ambiente de execução para Node.js (ideal para backends, APIs e Prisma)
    environment: 'node',

    // Permite usar funções como describe, it, expect e beforeEach sem precisar importá-las em cada arquivo
    globals: true,

    // Executa os arquivos de teste em sequência (um por vez) em vez de em paralelo
    // Essencial para evitar conflitos e condições de corrida ao usar um banco de dados real nos testes
    fileParallelism: false,

    // Padrão de busca para encontrar os arquivos de teste dentro da pasta src
    include: ['src/**/*.{spec,test}.{ts,tsx}'],

    // Pastas ignoradas durante a busca por testes
    exclude: ['node_modules', 'dist', 'build'],

    // Tempo máximo (em ms) que um teste individual pode levar antes de falhar por timeout (10 segundos)
    testTimeout: 10000,

    // Tempo máximo (em ms) para execução de hooks como beforeAll e beforeEach (útil para conexões com banco)
    hookTimeout: 10000,

    // Limpa o histórico de chamadas de todos os mocks automaticamente antes de cada teste
    clearMocks: true,

    // Restaura a implementação original de funções espionadas (vi.spyOn) após cada teste
    restoreMocks: true,
  },
})
