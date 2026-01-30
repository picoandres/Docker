const express = require('express')
const { MongoClient } = require('mongodb')
const path = require('path')

const app = express()
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use(express.static(path.join(__dirname, 'public')))

const url = process.env.MONGO_URL || 'mongodb://localhost:27017'
const client = new MongoClient(url)

let db
let usuariosCollection

async function iniciarServidor() {
  try {
    await client.connect()
    db = client.db('kangaroo')
    usuariosCollection = db.collection('usuarios')
    console.log('Conectado exitosamente a MongoDB')

    app.post('/registro', async (req, res) => {
      console.log('POST /registro', req.body)

      const { nombre, correo, password } = req.body

      if (!nombre || !correo || !password) {
        return res.status(400).send('Faltan datos')
      }

      const existe = await usuariosCollection.findOne({ correo })
      if (existe) {
        return res.status(409).send('El correo ya está registrado')
      }

      await usuariosCollection.insertOne({nombre, correo, password})
      res.send('Usuario registrado correctamente')
    })

    app.post('/login', async (req, res) => {
      console.log('POST /login', req.body)

      const { correo, password } = req.body

      const usuario = await usuariosCollection.findOne({correo, password})
      if (!usuario) {
        return res.status(401).send('Credenciales incorrectas')
      }

      res.json({
        nombre: usuario.nombre,
        correo: usuario.correo
      })
    })

    app.listen(3000, () => {
      console.log('Servidor escuchando en http://localhost:3000')
    })

  } catch (err) {
    console.error('Error al conectar MongoDB:', err)
  }
}

iniciarServidor()
