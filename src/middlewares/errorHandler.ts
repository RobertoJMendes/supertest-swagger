import { type Request, type Response, type NextFunction } from 'express'
import { Prisma } from '@prisma/client'

/**
 * Middleware centralizado para tratamento de exceções no Express 5.
 * Deve ser registrado no app.ts/server.ts APÓS todas as rotas.
 * Obs: Os 4 parâmetros (err, req, res, next) são obrigatórios para o Express
 * reconhecer esta função como um middleware de erro.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  // Verifica se o erro foi gerado pelo Prisma Client (erros conhecidos de banco)
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // P2002: Violação de restrição única (ex: e-mail duplicado)
    if (err.code === 'P2002') {
      res.status(409).json({ error: 'Este e-mail já está em uso.' })
      return
    }

    // P2025: Operação falhou porque o registro alvo não foi encontrado (update/delete)
    if (err.code === 'P2025') {
      res.status(404).json({ error: 'Registro não encontrado.' })
      return
    }
  }

  // Loga erros inesperados no servidor para depuração e retorna status 500 genérico
  console.error('Erro não tratado:', err)
  res.status(500).json({ error: 'Erro interno do servidor.' })
}
