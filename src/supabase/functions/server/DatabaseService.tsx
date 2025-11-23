/**
 * DatabaseService - SYNTHX Digital Game Store
 * 
 * Camada de abstração sobre o KV Store que replica a interface
 * do DatabaseService original (SQLite).
 * 
 * IMPORTANTE: Este service NÃO modifica o kv_store.tsx protegido.
 * Ele apenas fornece uma interface familiar para operações de dados.
 */

import * as kv from "./kv_store.tsx";

/**
 * Resultado de operações de escrita (INSERT, UPDATE, DELETE)
 */
export interface RunResult {
  lastID?: string;
  changes: number;
  success: boolean;
}

/**
 * DatabaseService - Abstração do KV Store com interface similar ao SQLite
 * 
 * Principais diferenças do original:
 * - Não usa SQL, mas operações diretas no KV
 * - lastID retorna string (não number) pois IDs são "prefix-timestamp-random"
 * - changes sempre retorna 0 ou 1 (KV não rastreia múltiplas mudanças)
 */
class DatabaseService {
  /**
   * Executa uma operação de escrita (CREATE, UPDATE, DELETE)
   * 
   * @param operation Tipo de operação: 'create', 'update', 'delete'
   * @param key Chave no KV store
   * @param data Dados a serem salvos (para create/update)
   * @returns Promise com resultado da operação
   * 
   * @example
   * // Criar novo registro
   * await dbService.run('create', 'games:game-123', { name: 'The Witcher 3', ... });
   * 
   * // Atualizar registro
   * await dbService.run('update', 'games:game-123', { price: 49.99 });
   * 
   * // Deletar registro
   * await dbService.run('delete', 'games:game-123');
   */
  async run(
    operation: "create" | "update" | "delete",
    key: string,
    data?: any,
  ): Promise<RunResult> {
    try {
      switch (operation) {
        case "create": {
          if (!data) {
            throw new Error("Data is required for create operation");
          }
          
          // Garantir que o ID está no data
          const id = key.split(":")[1] || `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
          const fullData = { ...data, id };
          
          await kv.set(key, fullData);
          
          return {
            lastID: id,
            changes: 1,
            success: true,
          };
        }

        case "update": {
          if (!data) {
            throw new Error("Data is required for update operation");
          }
          
          // Buscar dados existentes
          const existing = await kv.get(key);
          if (!existing) {
            return {
              changes: 0,
              success: false,
            };
          }
          
          // Mesclar dados
          const updated = {
            ...(existing as any),
            ...data,
            updatedAt: new Date().toISOString(),
          };
          
          await kv.set(key, updated);
          
          return {
            changes: 1,
            success: true,
          };
        }

        case "delete": {
          const existing = await kv.get(key);
          if (!existing) {
            return {
              changes: 0,
              success: false,
            };
          }
          
          await kv.del(key);
          
          return {
            changes: 1,
            success: true,
          };
        }

        default:
          throw new Error(`Unknown operation: ${operation}`);
      }
    } catch (error) {
      console.error(
        `DatabaseService.run error - Operation: ${operation}, Key: ${key}`,
        error,
      );
      throw error;
    }
  }

  /**
   * Busca um único registro pela chave
   * 
   * @param key Chave completa no KV store (ex: 'games:game-123')
   * @returns Promise com o registro encontrado ou null
   * 
   * @example
   * const game = await dbService.get('games:game-123');
   * if (game) {
   *   console.log(game.name);
   * }
   */
  async get<T = any>(key: string): Promise<T | null> {
    try {
      const result = await kv.get(key);
      return result as T | null;
    } catch (error) {
      console.error(`DatabaseService.get error - Key: ${key}`, error);
      throw error;
    }
  }

  /**
   * Busca todos os registros com um prefixo
   * 
   * @param prefix Prefixo da chave (ex: 'games:')
   * @returns Promise com array de registros
   * 
   * @example
   * const allGames = await dbService.all('games:');
   * console.log(`Total de jogos: ${allGames.length}`);
   */
  async all<T = any>(prefix: string): Promise<T[]> {
    try {
      const results = await kv.getByPrefix(prefix);
      return results as T[];
    } catch (error) {
      console.error(`DatabaseService.all error - Prefix: ${prefix}`, error);
      throw error;
    }
  }

  /**
   * Busca múltiplas chaves de uma vez
   * 
   * @param keys Array de chaves completas
   * @returns Promise com array de registros (null para chaves não encontradas)
   * 
   * @example
   * const games = await dbService.mget(['games:game-1', 'games:game-2']);
   */
  async mget<T = any>(keys: string[]): Promise<(T | null)[]> {
    try {
      const results = await kv.mget(keys);
      return results as (T | null)[];
    } catch (error) {
      console.error(`DatabaseService.mget error - Keys: ${keys.join(", ")}`, error);
      throw error;
    }
  }

  /**
   * Salva múltiplos registros de uma vez
   * 
   * @param entries Array de [chave, valor]
   * @returns Promise<void>
   * 
   * @example
   * await dbService.mset([
   *   ['games:game-1', { name: 'Game 1' }],
   *   ['games:game-2', { name: 'Game 2' }]
   * ]);
   */
  async mset(entries: [string, any][]): Promise<void> {
    try {
      await kv.mset(entries);
    } catch (error) {
      console.error(`DatabaseService.mset error`, error);
      throw error;
    }
  }

  /**
   * Deleta múltiplas chaves de uma vez
   * 
   * @param keys Array de chaves a deletar
   * @returns Promise<void>
   * 
   * @example
   * await dbService.mdel(['games:game-1', 'games:game-2']);
   */
  async mdel(keys: string[]): Promise<void> {
    try {
      await kv.mdel(keys);
    } catch (error) {
      console.error(`DatabaseService.mdel error - Keys: ${keys.join(", ")}`, error);
      throw error;
    }
  }

  // ===== MÉTODOS DE CONVENIÊNCIA =====

  /**
   * Cria um novo registro com ID gerado automaticamente
   * 
   * @param prefix Prefixo (ex: 'games')
   * @param data Dados do registro
   * @returns Promise com o ID gerado
   */
  async create(prefix: string, data: any): Promise<string> {
    const id = `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const key = `${prefix}:${id}`;
    
    const fullData = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
    };
    
    await kv.set(key, fullData);
    return id;
  }

  /**
   * Atualiza um registro existente
   * 
   * @param prefix Prefixo (ex: 'games')
   * @param id ID do registro
   * @param updates Dados a atualizar
   * @returns Promise<boolean> - true se atualizado, false se não encontrado
   */
  async update(prefix: string, id: string, updates: any): Promise<boolean> {
    const key = `${prefix}:${id}`;
    const existing = await kv.get(key);
    
    if (!existing) {
      return false;
    }
    
    const updated = {
      ...(existing as any),
      ...updates,
      id, // Preservar ID
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(key, updated);
    return true;
  }

  /**
   * Deleta um registro
   * 
   * @param prefix Prefixo (ex: 'games')
   * @param id ID do registro
   * @returns Promise<boolean> - true se deletado, false se não encontrado
   */
  async delete(prefix: string, id: string): Promise<boolean> {
    const key = `${prefix}:${id}`;
    const existing = await kv.get(key);
    
    if (!existing) {
      return false;
    }
    
    await kv.del(key);
    return true;
  }

  /**
   * Verifica se um registro existe
   * 
   * @param prefix Prefixo (ex: 'games')
   * @param id ID do registro
   * @returns Promise<boolean>
   */
  async exists(prefix: string, id: string): Promise<boolean> {
    const key = `${prefix}:${id}`;
    const result = await kv.get(key);
    return result !== null;
  }

  /**
   * Conta quantos registros existem com um prefixo
   * 
   * @param prefix Prefixo (ex: 'games:')
   * @returns Promise<number>
   */
  async count(prefix: string): Promise<number> {
    const results = await kv.getByPrefix(prefix);
    return results.length;
  }

  /**
   * Busca registros que correspondem a um filtro
   * 
   * @param prefix Prefixo (ex: 'games:')
   * @param filter Função de filtro
   * @returns Promise com array de registros filtrados
   * 
   * @example
   * const rpgGames = await dbService.find('games:', (game) => game.category === 'RPG');
   */
  async find<T = any>(
    prefix: string,
    filter: (item: T) => boolean,
  ): Promise<T[]> {
    const all = await this.all<T>(prefix);
    return all.filter(filter);
  }

  /**
   * Busca um único registro que corresponde a um filtro
   * 
   * @param prefix Prefixo (ex: 'games:')
   * @param filter Função de filtro
   * @returns Promise com o primeiro registro encontrado ou null
   * 
   * @example
   * const witcher = await dbService.findOne('games:', (game) => game.name === 'The Witcher 3');
   */
  async findOne<T = any>(
    prefix: string,
    filter: (item: T) => boolean,
  ): Promise<T | null> {
    const all = await this.all<T>(prefix);
    return all.find(filter) || null;
  }

  // ===== MÉTODOS DE TRANSAÇÃO SIMULADA =====

  /**
   * Executa múltiplas operações em "transação"
   * Nota: KV Store não suporta transações ACID verdadeiras,
   * mas este método tenta reverter mudanças em caso de erro
   * 
   * @param operations Array de operações a executar
   * @returns Promise<void>
   * 
   * @example
   * await dbService.transaction([
   *   { type: 'create', key: 'games:game-1', data: {...} },
   *   { type: 'update', key: 'users:user-1', data: {...} }
   * ]);
   */
  async transaction(
    operations: Array<{
      type: "create" | "update" | "delete";
      key: string;
      data?: any;
    }>,
  ): Promise<void> {
    const rollbackData: Array<{ key: string; data: any }> = [];

    try {
      // Salvar estados anteriores para possível rollback
      for (const op of operations) {
        if (op.type === "update" || op.type === "delete") {
          const existing = await kv.get(op.key);
          if (existing) {
            rollbackData.push({ key: op.key, data: existing });
          }
        }
      }

      // Executar operações
      for (const op of operations) {
        await this.run(op.type, op.key, op.data);
      }
    } catch (error) {
      // Tentar reverter mudanças
      console.error("Transaction failed, attempting rollback:", error);
      
      for (const { key, data } of rollbackData) {
        try {
          await kv.set(key, data);
        } catch (rollbackError) {
          console.error(`Failed to rollback ${key}:`, rollbackError);
        }
      }
      
      throw error;
    }
  }
}

// Exportar instância singleton
export const dbService = new DatabaseService();

// Exportar classe para casos onde múltiplas instâncias são necessárias
export default DatabaseService;
