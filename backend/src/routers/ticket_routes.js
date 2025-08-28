import { Router } from "express";
import {
  registrarTicket,
  actualizarTicket,
  cancelarTicket
/*  listarTickets,
  registrarAsistencia,
  registrarDisponibilidadDocente,
  verDisponibilidadDocente*/
} from "../controllers/ticket_controller.js";

import { verificarTokenJWT } from "../middlewares/JWT.js";
import verificarRol from "../middlewares/rol.js";

const routerTickets = Router();

//Ruta para que el Cliente agende, actualice o cancele su Ticket 
routerTickets.post("/ticket/registro", verificarTokenJWT, verificarRol(["Cliente"]),registrarTicket);

routerTickets.put("/ticket/actualizar/:id",verificarTokenJWT,verificarRol(["Cliente"]),actualizarTicket);

routerTickets.delete("/ticket/cancelar/:id", verificarTokenJWT,verificarRol(["Cliente"]), cancelarTicket);
/*
//Ruta para que el docente registre la asistencia del Cliente
routerTickets.put("/Ticket/registrar-asistencia/:id_Ticket",verificarTokenJWT,verificarRol(["Docente"]),registrarAsistencia);

//Ruta para que el docente registre o actualice su disponibilidad semanal
routerTickets.post("/Tickets/registrar-disponibilidad",verificarTokenJWT,verificarRol(["Docente"]),registrarDisponibilidadDocente);

//Ruta para que el docente y Cliente vean la disponibilidad del docente para agendar Ticket
routerTickets.get("/ver-disponibilidad-docente/:docenteId", verificarTokenJWT, verificarRol(["Cliente", "Docente"]), verDisponibilidadDocente);

//Listar todas las Tickets (quizás admin y docente?)
routerTickets.get("/Tickets",verificarTokenJWT,verificarRol(["Docente", "Cliente"]),listarTickets);
*/
export default routerTickets;
