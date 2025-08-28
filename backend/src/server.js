//Importar modulos necesarios
import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors';
import { registrarEmpleado } from './controllers/empleado_controller.js'
import routerEmpleado from './routers/empleado_routes.js'
import routerDocente from "./routers/docente_routes.js"
import routerCliente from "./routers/cliente_routes.js"
import routerTutorias from './routers/tutorias_routes.js';
import cloudinary from 'cloudinary'
import fileUpload from "express-fileupload"

//Inicializaciones
const app = express()
dotenv.config()

// Configuraciones 
app.set('port',process.env.port || 3000)
app.use(cors())

app.use(fileUpload({
    useTempFiles : true,
    tempFileDir : './uploads'
}))

// Middlewares 
app.use(express.json())

// Rutas 
app.get('/',(req,res)=>{
    res.send("Server on")
})

// Rutas especificas
app.use('/api/', routerEmpleado)

//Llamar a la funcion de registro del Empleado
registrarEmpleado()

// Rutas para docentes
app.use('/api',routerDocente)

// Rutas para Clientes
app.use('/api',routerCliente)

//Rutas para tutorias
app.use('/api',routerTutorias)

// Manejo de una ruta que no sea encontrada
app.use((req,res)=>res.status(404).send("Endpoint no encontrado - 404"))

// Inicializaciones
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

// Exportar la instancia 
export default app
