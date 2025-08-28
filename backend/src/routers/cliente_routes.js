import { Router } from 'express'
import { loginOAuthCliente } from "../controllers/sesion_google_correo_controller.js"; // Nueva importacion del controlador para OAuth
import {
  confirmarMailCliente,
  recuperarPasswordCliente,
  registroCliente,
  comprobarTokenPasswordCliente,
  crearNuevoPasswordCliente,
  loginCliente,
  perfilCliente,
  actualizarPerfilCliente,
  actualizarPasswordCliente,
} from '../controllers/cliente_controller.js'
import { verificarTokenJWT } from '../middlewares/JWT.js'

const routerCliente = Router()

// Rutas públicas
routerCliente.post('/Cliente/registro', registroCliente)

routerCliente.get('/confirmar/:token', confirmarMailCliente)

routerCliente.post('/recuperarpassword', recuperarPasswordCliente)

routerCliente.get('/recuperarpassword/:token', comprobarTokenPasswordCliente)

routerCliente.post('/nuevopassword/:token', crearNuevoPasswordCliente)

routerCliente.post('/cliente/login', loginCliente)

// Rutas privadas
routerCliente.get('/cliente/perfil', verificarTokenJWT, perfilCliente)

routerCliente.put('/cliente/:id', verificarTokenJWT, actualizarPerfilCliente)

routerCliente.put('/cliente/actualizarpassword/:id', verificarTokenJWT, actualizarPasswordCliente)

export default routerCliente
