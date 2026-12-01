import express, { type Request, type Response } from 'express'
import prisma from '../db/index.js'

const router = express.Router()

/**
 * Tipagem para os parâmetros de URL (ex: /users/:id).
 * No Express, parâmetros de rota sempre chegam inicialmente como string.
 */
interface UserParams {
  id: string
}

/**
 * Tipagem para o corpo (body) na criação de um usuário.
 * Todos os campos são obrigatórios.
 */
interface CreateUserBody {
  name: string
  email: string
  password: string
}

/**
 * Tipagem para o corpo (body) na atualização de um usuário.
 * Todos os campos são opcionais (?), permitindo atualizações parciais.
 */
interface UpdateUserBody {
  name?: string
  email?: string
  password?: string
}

/**
 * Valida e converte o parâmetro de ID de string para número inteiro positivo.
 * Retorna `null` caso o ID seja inválido (ex: "abc", "-5", "1.5").
 */
function parseId(idParam: string): number | null {
  const id = Number(idParam)
  return Number.isInteger(id) && id > 0 ? id : null
}

/**
 * GET /
 * Lista todos os usuários cadastrados em ordem decrescente de ID.
 * Nota: No Express 5, erros em funções async são encaminhados automaticamente
 * para o middleware global de erros, dispensando blocos try/catch repetitivos.
 */
router.get('/', async (_req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    omit: { password: true }, // Nunca expõe a senha na resposta da API
    orderBy: { id: 'desc' },
  })

  res.status(200).json(users)
})

/**
 * GET /:id
 * Busca um único usuário pelo seu ID numérico.
 */
router.get('/:id', async (req: Request<UserParams>, res: Response) => {
  // Valida o formato do ID antes de consultar o banco
  const id = parseId(req.params.id)
  if (!id) {
    res.status(400).json({ error: 'ID inválido.' })
    return
  }

  const user = await prisma.user.findUnique({
    where: { id },
    omit: { password: true },
  })

  // Retorna 404 (Not Found) se nenhum registro corresponder ao ID
  if (!user) {
    res.status(404).json({ error: 'Usuário não encontrado.' })
    return
  }

  res.status(200).json(user)
})

/**
 * POST /
 * Cria um novo usuário no banco de dados.
 */
router.post('/cadastro', async (req: Request<{}, {}, CreateUserBody>, res: Response) => {
  const { name, email, password } = req.body

  // Validação básica para impedir campos vazios ou apenas com espaços
  if (!name?.trim() || !email?.trim() || !password?.trim()) {
    res.status(400).json({ error: 'Nome, e-mail e senha são obrigatórios.' })
    return
  }

  // Se o e-mail já existir, o Prisma lançará o erro P2002 (capturado pelo errorHandler)
  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: email.trim().toLowerCase(), // Padroniza e-mails em letras minúsculas
      password, // Em produção, aplique hash (ex: bcrypt) antes de salvar
    },
    omit: { password: true },
  })

  // Status 201 (Created) indica que um novo recurso foi criado com sucesso
  res.status(201).json(user)
})

/**
 * PUT /:id
 * Atualiza os dados de um usuário existente.
 */
router.put('/:id', async (req: Request<UserParams, {}, UpdateUserBody>, res: Response) => {
  const id = parseId(req.params.id)
  if (!id) {
    res.status(400).json({ error: 'ID inválido.' })
    return
  }

  const { name, email, password } = req.body

  // Se o ID não existir, o Prisma lançará o erro P2025 (capturado pelo errorHandler)
  const updatedUser = await prisma.user.update({
    where: { id },
    data: {
      // Spread condicional: só envia o campo para o Prisma se ele foi fornecido no body
      ...(name && { name: name.trim() }),
      ...(email && { email: email.trim().toLowerCase() }),
      ...(password && { password }),
    },
    omit: { password: true },
  })

  res.status(200).json(updatedUser)
})

/**
 * DELETE /:id
 * Remove um usuário do banco de dados pelo ID.
 */
router.delete('/:id', async (req: Request<UserParams>, res: Response) => {
  const id = parseId(req.params.id)
  if (!id) {
    res.status(400).json({ error: 'ID inválido.' })
    return
  }

  // Se o ID não existir, o Prisma lançará o erro P2025 (capturado pelo errorHandler)
  await prisma.user.delete({ where: { id } })

  // Status 204 (No Content) é o padrão REST para exclusões bem-sucedidas sem corpo de resposta
  res.status(204).send()
})

export default router
