const mongoose = require('mongoose');
const request = require('supertest');
const express = require('express');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { createCliente } = require('../controllers/indexControllers');
const { Cliente } = require('../models/indexModels');
const bcrypt = require('bcryptjs');

let app, mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);

  app = express();
  app.use(express.json());
  app.post('/api/clientes', createCliente);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('createCliente Controller', () => {
  beforeEach(async () => {
    await Cliente.deleteMany({});
  });

  test('Debe crear un cliente con datos válidos', async () => {
    const clienteData = {
      nombre: 'Juan Pérez',
      email: 'juan@example.com',
      direccion: 'Calle 123',
      password: 'password123',
      tipoCuenta: 'cliente',
    };

    const response = await request(app)
      .post('/api/clientes')
      .send(clienteData)
      .expect(201);

    expect(response.body.mensaje).toBe('Cliente creado con éxito');
    expect(response.body.cliente).toHaveProperty('nombre', clienteData.nombre);
    expect(response.body.cliente).toHaveProperty('email', clienteData.email);
    expect(response.body.cliente).toHaveProperty('direccion', clienteData.direccion);
    expect(response.body.cliente).toHaveProperty('tipoCuenta', clienteData.tipoCuenta);

    const clienteDB = await Cliente.findOne({ email: clienteData.email });
    expect(clienteDB).toBeTruthy();
    expect(await bcrypt.compare(clienteData.password, clienteDB.password)).toBe(true);
  });

  test('Debe fallar si el email ya existe', async () => {
    const clienteData = {
      nombre: 'Juan Pérez',
      email: 'juan@example.com',
      direccion: 'Calle 123',
      password: 'password123',
      tipoCuenta: 'cliente',
    };

    await new Cliente({ ...clienteData, password: await bcrypt.hash(clienteData.password, 10) }).save();

    const response = await request(app)
      .post('/api/clientes')
      .send(clienteData)
      .expect(400);

    expect(response.body.mensaje).toBe('El cliente ya existe');
  });

  test('Debe manejar errores internos del servidor', async () => {
    jest.spyOn(Cliente.prototype, 'save').mockImplementationOnce(() => {
      throw new Error('Error simulado');
    });

    const response = await request(app)
      .post('/api/clientes')
      .send({
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        direccion: 'Calle 123',
        password: 'password123',
      })
      .expect(500);

    expect(response.body.mensaje).toBe('Error al crear cliente');
  });
});