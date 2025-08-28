import {Router} from 'express'
import {
        recuperarPasswordEmpleado, 
        comprobarTokenPasswordEmpleado, 
        crearNuevoPasswordEmpleado, 
        loginEmpleado, 
        perfilEmpleado, 
        actualizarPerfilEmpleado, 
        actualizarPasswordEmpleado} from '../controllers/empleado_controller.js'

import { verificarTokenJWT } from '../middlewares/JWT.js'

const routerEmpleado = Router()

//Rutas públicas

//routerEmpleado.get('/confirmar/:token', confirmarMailEmpleado)

routerEmpleado.post('/recuperarpassword', recuperarPasswordEmpleado)

routerEmpleado.get('/recuperarpassword/:token', comprobarTokenPasswordEmpleado)

routerEmpleado.post('/nuevopassword/:token',crearNuevoPasswordEmpleado)

routerEmpleado.post ('/login',loginEmpleado)


//Rutas privadas
routerEmpleado.get('/perfil',verificarTokenJWT,perfilEmpleado)

routerEmpleado.put('/empleado/:id',verificarTokenJWT,actualizarPerfilEmpleado)

routerEmpleado.put('/empleado/actualizarpassword/:id',verificarTokenJWT,actualizarPasswordEmpleado)

export default routerEmpleado
