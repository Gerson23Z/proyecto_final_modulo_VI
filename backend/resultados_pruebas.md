Resultados de Pruebas Unitarias - Controlador createCliente
   Fecha: 20 de julio de 2025, 12:26 PM CST   Tipo de prueba: Pruebas funcionales   Sección probada: Controlador createCliente (indexControllers.js)   Herramientas utilizadas: Jest, Supertest, MongoDB Memory Server, Visual Studio Code  
Proceso probado
   El controlador createCliente en indexControllers.js maneja la creación de nuevos clientes en la base de datos MongoDB. Este controlador:

Valida que el email no esté registrado previamente.
Hashea la contraseña usando bcryptjs antes de guardarla.
Guarda los datos del cliente (nombre, email, dirección, contraseña, tipo de cuenta) en la base de datos.
Maneja errores internos, como fallos en la base de datos.

Comportamientos esperados

Creación exitosa: Con datos válidos, el controlador debe devolver un estado HTTP 201 con el mensaje "Cliente creado con éxito" y los datos del cliente. La contraseña debe estar hasheada en la base de datos.
Email duplicado: Si se intenta crear un cliente con un email ya registrado, debe devolver un estado HTTP 400 con el mensaje "El cliente ya existe".
Error interno: Si ocurre un error en la base de datos (por ejemplo, fallo al guardar), debe devolver un estado HTTP 500 con el mensaje "Error al crear cliente".

Entorno de prueba

Simulación: Se usó mongodb-memory-server para crear una base de datos MongoDB en memoria, aislando las pruebas de una base de datos real.
Herramientas:
Jest: Framework para ejecutar las pruebas unitarias.
Supertest: Para simular solicitudes HTTP al endpoint /api/clientes.
MongoDB Memory Server: Para proporcionar una base de datos en memoria.
Visual Studio Code: Para editar y depurar el código de las pruebas.


Configuración: El archivo createCliente.test.js configura un servidor Express simulado y usa mongoose para interactuar con la base de datos en memoria.

Pruebas realizadas

Creación de cliente con datos válidos  

Entrada: { nombre: 'Juan Pérez', email: 'juan@example.com', direccion: 'Calle 123', password: 'password123', tipoCuenta: 'cliente' }  
Resultado esperado: Estado HTTP 201, mensaje "Cliente creado con éxito", cliente guardado en la base de datos con contraseña hasheada.  
Resultado obtenido: Éxito (✓)  
Detalles: La respuesta contiene los datos correctos (nombre, email, dirección, tipoCuenta), y la contraseña en la base de datos está hasheada, verificada con bcrypt.compare. Tiempo: 299 ms.


Intento de crear cliente con email duplicado  

Entrada: Misma entrada que la anterior, pero con un cliente ya existente en la base de datos.  
Resultado esperado: Estado HTTP 400, mensaje "El cliente ya existe".  
Resultado obtenido: Éxito (✓)  
Detalles: La validación de email único funciona correctamente, rechazando el intento de crear un cliente duplicado. Tiempo: 87 ms.


Manejo de error interno del servidor  

Entrada: Datos válidos, pero se simula un error en el método save de Mongoose.  
Resultado esperado: Estado HTTP 500, mensaje "Error al crear cliente".  
Resultado obtenido: Éxito (✓)  
Detalles: El controlador maneja correctamente los errores internos, devolviendo la respuesta esperada. El mensaje de error "Error al crear cliente: Error: Error simulado" en la consola es esperado, ya que la prueba simula un error. Tiempo: 104 ms.



Observaciones

Las advertencias previas sobre useNewUrlParser y useUnifiedTopology en la conexión a MongoDB en index.js y createCliente.test.js fueron eliminadas al remover las opciones obsoletas, ya que son innecesarias en el driver de MongoDB 4.0.0+.
El mensaje de error "Error al crear cliente: Error: Error simulado" en la consola es parte de la prueba de manejo de errores y no indica un problema real. Puede silenciarse usando jest.spyOn(console, 'error') si se desea una salida más limpia.
Las pruebas se ejecutaron en un entorno aislado usando mongodb-memory-server, garantizando que no se afecte una base de datos real.

Conclusión
   El controlador createCliente superó todas las pruebas unitarias funcionales. Se comporta como se espera en casos de éxito, error de duplicado y error interno. Las advertencias de MongoDB fueron resueltas, y el código está actualizado para el driver de MongoDB 4.0.0+. El tiempo total de ejecución de las pruebas fue de 2.193 segundos.
   Enlace al repositorio: [Enlace al repositorio GitHub, por ejemplo, https://github.com/equipo/tienda-tech]