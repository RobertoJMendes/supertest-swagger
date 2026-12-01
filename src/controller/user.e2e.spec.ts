import request from 'supertest'
import app from '../index.js'
import { beforeEach, describe, expect, test } from 'vitest'
import prisma from '../db/index.js'
describe('User e2e', async()=>{
beforeEach( async()=>{ await prisma.user.deleteMany()})
    describe('Post User e2e', async()=>{
        test('Criar usuário Ok! ', async()=>{
            const response = await request(app)
            .post('/cadastro')
            .send({
                name: "ttt",
                email: "ttt@ig.com",
                password: "123456"
            })
            .set('Accept','application/json')
            //console.log(response.body)
            expect(response.status).toBe(201)
            })
        test('Criar usuário Ok!!', async()=>{
            const userTest = {name: "abc",email: "ttt@ig.com",password: "123456"}
            const response = await request(app)
            .post('/cadastro')
            .send(userTest)
            //console.log(response.body)
            expect(response.statusCode).toBe(201)
            expect(response.body).toStrictEqual({ "email": "ttt@ig.com", "id": expect.any(Number), "name": "abc" })
        })
        test('Criar usuário com dados vazios', async()=>{
            const response = await request(app)
            .post('/cadastro')
            .send({
                name: "",
                email: "",
                password: ""})
            expect(response.statusCode).toBe(400)
            //console.log(response.body)
            expect(response.body).toStrictEqual({ error: 'Nome, e-mail e senha são obrigatórios.' }) //console.log(response.body)
            })
        test('Tentar criar usuário, com objeto vazio', async()=>{
            const response = await request(app)
            .post('/cadastro')
            .send({})
            expect(response.status).toBe(400)
            expect(response.body).toStrictEqual({ error: 'Nome, e-mail e senha são obrigatórios.' })
            //console.log(response.body)
            })
        })
    describe('Get Users e2e', async()=>{
        test('getAll ', async()=>{
            const response = await request(app)
            .get('/')
            expect(response.body).toStrictEqual([])
        })
    })
    describe('Update e2e', async()=>{
        test('Criar usuario e alterar o mesmo', async()=>{
            const userCriado = {name: "abc",email: "ttt@ig.com",password: "123456"}
            const response = await request(app)
            .post('/cadastro')
            .send(userCriado)
            expect(response.body).toStrictEqual({
                "email": "ttt@ig.com",
                "id": expect.any(Number),
                "name": "abc" })
                const userAlterado = { name: "abc",email: "abc@ig.com", password: "123456" }
                const responseAlterado = await request(app)
                .put(`/${response.body.id}`)
                .send(userAlterado)
                //console.log(response.body.id)
                //console.log(responseAlterado.body)
                expect(responseAlterado.body).toStrictEqual({
                    "email": "abc@ig.com",
                    "id": expect.any(Number),
                    "name": "abc" })
                })
        test('Criar usuário e alterar o mesmo, porém com Id errado, espero msg de Falha!', async()=>{
            const userFake = {name: "abcdefg",email: "abc@ig.com",password: "123456"}
                const userAlterado = { name: "abcdefg",email: "abcdefg@ig.com",password: "123456"}
                const response = await request(app)
                .put('/300')
                .send(userAlterado)
                expect(response.body).toStrictEqual({ "error": "Registro não encontrado." })
                //console.log(response.body)
                })
            })
    describe('Set User e2e', async()=>{
        test('setUserId ', async()=>{
            const userCriado = {name: "abc",email: "abc@ig.com",password: "123456"}
            const responseUserCriado = await request(app)
            .post('/cadastro')
            .send(userCriado)
            //console.log(responseUserCriado.body)
            expect(responseUserCriado.body).toStrictEqual({
                "email": "abc@ig.com",
                "id": expect.any(Number),
                "name": "abc" })
                const responseUserSelect = await request(app)
                .get(`/${responseUserCriado.body.id}`)
                //console.log(responseUserSelect.body) 
                expect(responseUserSelect.body).toStrictEqual({
                    "email": "abc@ig.com",
                    "id": expect.any(Number),
                    "name": "abc" })
        })
    })
    describe('Delete User e2e', async()=>{
        test('deleteUser ', async()=>{
            const userCriado = { name: "abc", email: "abc@ig.com", password: "123456" }
            
            const responseUserCriado = await request(app).post('/cadastro').send(userCriado)
            
            expect(responseUserCriado.body).toStrictEqual({ "email": "abc@ig.com", "id": expect.any(Number), "name": "abc" }) //console.log(responseUserCriado.body)
            
            const responseUserDeletado = await request(app).delete(`/${responseUserCriado.body.id}`)
            
            expect(responseUserDeletado.body).toStrictEqual({})
            
            const usersZerado = await request(app).get('/')
            
            expect(usersZerado.body).toStrictEqual([])
            })
        test('deleteUser errado! ', async()=>{
                const response = await request(app)
                .get('/5') 
                //console.log(response.body)
                expect(response.body).toStrictEqual( { error: 'Usuário não encontrado.' } )
        })
    })
})