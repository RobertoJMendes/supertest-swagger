import express from 'express'
import cors from 'cors'
import swaggerUi from 'swagger-ui-express'

// Importa as rotas de usuários (ajuste o caminho se renomear o arquivo)
import userRouter from './controller/users.js'
// Importa o middleware global de tratamento de erros
import { errorHandler } from './middlewares/errorHandler.js'

// No Node.js moderno com ESM ("type": "module"), JSONs precisam de 'with { type: "json" }'
// Descomente a linha abaixo quando criar o arquivo swagger.json:
// import swaggerDocs from './swagger.json' with { type: 'json' }

const app = express()

// Habilita o parse de requisições com corpo em JSON
app.use(express.json())

// Habilita o parse de dados enviados via formulários (URL-encoded)
app.use(express.urlencoded({ extended: true }))

// Configura o CORS (substitui o middleware manual de Access-Control-Allow-*)
app.use(
  cors({
    origin: '*', // Em produção, substitua pelo domínio do seu front-end
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

// Configuração da documentação Swagger (montada diretamente no app)
// Descomente quando o swagger.json estiver pronto:
// app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs))

// Rota de Health Check (útil para testar rapidamente se a API está online)
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' })
})

// Registra as rotas de usuários sob o prefixo /users
// Ex: GET /users, GET /users/:id, POST /users, etc.
app.use('/users', userRouter)

// Middleware global de erros (DEVE ser o último app.use registrado)
app.use(errorHandler)

// Exporta o app configurado para ser usado no server.ts e nos testes (Supertest)
export default app
