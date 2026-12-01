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
            expect(response.status).toBe(200)
            //console.log(response.status)
            })
        test('Criar usuário Ok!!', async()=>{
            const userTest = {name: "abc",email: "ttt@ig.com",password: "123456"}
            const response = await request(app)
            .post('/cadastro')
            .send(userTest)
            expect(response.statusCode).toBe(200)
            expect(response.body).toStrictEqual({ "email": "ttt@ig.com", "id": expect.any(Number), "name": "abc", "password": "123456" })
        })
        test('Criar usuário com dados vazios', async()=>{
            const response = await request(app)
            .post('/cadastro')
            .send({
                name: "",
                email: "",
                password: ""})
            expect(response.statusCode).toBe(400)
            expect(response.body).toBe("Incompleto ou Vazio!!") //console.log(response.body)
            })
        test('Tentar criar usuário, com objeto vazio', async()=>{
            const response = await request(app)
            .post('/cadastro')
            .send({})
            expect(response.status).toBe(400)
            expect(response.body).toBe('Incompleto ou Vazio!!')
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
                "name": "abc",
                "password": "123456" })
                //console.log(response.body)
                const userAlterado = { name: "abc",email: "abc@ig.com",password: "123456"}
                const responseAlterado = await request(app)
                .put(`/user/${response.body.id}`)
                .send(userAlterado)
                expect(responseAlterado.body).toStrictEqual({
                    "email": "abc@ig.com",
                    "id": expect.any(Number),
                    "name": "abc",
                    "password": "123456" })
                    //console.log(responseAlterado.body)
                })
        test('Criar usuário e alterar o mesmo, porém com Id errado, espero msg de Falha!', async()=>{
            const userFake = {name: "abcdefg",email: "abc@ig.com",password: "123456"}
                const userAlterado = { name: "abcdefg",email: "abcdefg@ig.com",password: "123456"}
                const response = await request(app)
                .put('/user/300')
                .send(userAlterado)
                expect(response.body).toStrictEqual('Falhou!')
                    //console.log(response.body)
                })
            })
    describe('Set User e2e', async()=>{
        test('setUserId ', async()=>{
            const userCriado = {name: "abc",email: "abc@ig.com",password: "123456"}
            const responseUserCriado = await request(app)
            .post('/cadastro')
            .send(userCriado)
            expect(responseUserCriado.body).toStrictEqual({
                "email": "abc@ig.com",
                "id": expect.any(Number),
                "name": "abc",
                "password": "123456" })
                //console.log(responseUserCriado.body)
                const responseUserSelect = await request(app)
                .get(`/user/${responseUserCriado.body.id}`)
                expect(responseUserSelect.body).toStrictEqual({
                    "email": "abc@ig.com",
                    "id": expect.any(Number),
                    "name": "abc",
                    "password": "123456" })
                    //console.log(responseUserSelect.body)
        })
    })
    describe('Delete User e2e', async()=>{
        test('deleteUser ', async()=>{
            const userCriado = { name: "abc", email: "abc@ig.com", password: "123456" }
            
            const responseUserCriado = await request(app).post('/cadastro').send(userCriado)
            
            expect(responseUserCriado.body).toStrictEqual({ "email": "abc@ig.com", "id": expect.any(Number), "name": "abc", "password": "123456" }) //console.log(responseUserCriado.body)
            
            const responseUserDeletado = await request(app).delete(`/user/${responseUserCriado.body.id}`)
            
            expect(responseUserDeletado.body).toStrictEqual({ "userDelete": { "email": "abc@ig.com", "id": expect.any(Number), "name": "abc", "password": "123456" }     })
            
            const usersZerado = await request(app).get('/')
            
            expect(usersZerado.body).toStrictEqual([])
            })
        test('deleteUser errado! ', async()=>{
                const response = await request(app)
                .get('/user/5')
                expect(response.body).toStrictEqual( 'Não existe!!!' )
                //console.log(response.body)
        })
    })
})