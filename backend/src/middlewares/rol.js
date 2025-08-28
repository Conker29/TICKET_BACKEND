import jwt from "jsonwebtoken"
import Empleado from "../models/Empleado.js"
import docente from "../models/docente.js"
import Cliente from "../models/Cliente.js"

const verificarRol = (rolesPermitidos = []) => {
  return (req, res, next) => {
    //El token ya fue verificado y el rol está en req (verificarTokenJWT debe ir antes)
    const rolUsuario = req.EmpleadoBDD ? "Empleado"
                   : req.docenteBDD ? "Docente"
                   : req.ClienteBDD ? "Cliente"
                   : null;

    if (!rolUsuario) {
      return res.status(403).json({ msg: "Usuario no autorizado" });
    }

    if (!rolesPermitidos.includes(rolUsuario)) {
      return res.status(403).json({ msg: `Acceso denegado` });
    }
    next();
  };
};

export default verificarRol;
