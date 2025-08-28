import Cliente from "../models/Cliente.js";
import Docente from "../models/docente.js";
import Empleado from "../models/Empleado.js";
import { crearTokenJWT } from "../middlewares/JWT.js";


// Función para el inicio de sesión de un Cliente mediante OAuth
const loginOAuthCliente = async (req, res) => {
  const { email, nombre, provider } = req.body;
  try {
    // Validación para permitir solo cuentas institucionales de EPN
    if (provider === "microsoft" && !email.endsWith("@epn.edu.ec")) {
      return res.status(403).json({ msg: "Solo cuentas institucionales EPN" });
    }
    // Buscar Cliente por email
    let Cliente = await Cliente.findOne({ emailCliente: email });
    if (!Cliente) {
      // Registro automático de Cliente si no existe (sin contraseña porque es OAuth)
      Cliente = new Cliente({
        nombreCliente: nombre,
        emailCliente: email,
        password: "", // vacío porque es OAuth
        isOAuth: true,
        oauthProvider: provider,
        confirmEmail: true // Validación de que el correo es confiable
      });
      await Cliente.save();
    }
    // Creación de token con el middleware
    const token = crearTokenJWT(Cliente._id, Cliente.rol);
    res.json({ token, usuario: Cliente });
  } catch (error) {
    res.status(500).json({ msg: "Error en autenticación OAuth", error });
  }
};


// Función para el inicio de sesión de un docente mediante OAuth
const loginOAuthDocente = async (req, res) => {
  const { email, nombre, provider } = req.body;
  try {
    // Validación para permitir solo cuentas institucionales de EPN
    if (provider === 'microsoft' && !email.endsWith('@epn.edu.ec')) {
      return res.status(403).json({ msg: 'Solo se permiten cuentas institucionales EPN' });
    }
    // Buscar docente por email
    let docente = await Docente.findOne({ emailDocente: email });
    if (!docente) {
      // Registro automático de docente si no existe (solo con campos mínimos gracias a isOAuth)
      docente = new Docente({
        nombreDocente: nombre,
        emailDocente: email,
        emailAlternativoDocente: email, // Opcional: mismo email como alternativo
        isOAuth: true,
        oauthProvider: provider,
        confirmEmail: true // Validación de que el correo es confiable
      });
      await docente.save();
    }
    // Generar token JWT
    const token = crearTokenJWT(docente._id, docente.rol);
    return res.json({
      msg: 'Inicio de sesión exitoso',
      token,
      usuario: docente
    });
  } catch (error) {
    console.error('Error en login OAuth:', error);
    return res.status(500).json({
      msg: 'Error al iniciar sesión con OAuth',
      error: error.message
    });
  }
};


// Función para el inicio de sesión de un Empleado mediante OAuth
const loginOAuthEmpleado = async (req, res) => {
  const { email, nombre, provider } = req.body;
  try {
    // Validación para permitir solo cuentas institucionales de EPN
    if (provider === "microsoft" && !email.endsWith("@epn.edu.ec")) {
      return res.status(403).json({ msg: "Solo cuentas institucionales EPN permitidas" });
    }
    // Buscar Empleado por email
    let Empleado = await Empleado.findOne({ email });
    if (!Empleado) {
      // Registro automático de Empleado si no existe (sin contraseña porque es OAuth)
      Empleado = new Empleado({
        nombreEmpleado: nombre,
        email,
        password: "", // vacío por si es OAuth
        isOAuth: true,
        oauthProvider: provider,
        confirmEmail: true // Validación de que el correo es confiable
      });
      await Empleado.save();
    }
    // Generar token JWT
    const token = crearTokenJWT(Empleado._id, Empleado.rol);
    res.json({ token, usuario: Empleado });
  } catch (error) {
    console.error("Error en login OAuth Empleado:", error);
    res.status(500).json({ msg: "Error al iniciar sesión con OAuth", error: error.message });
  }
};


export { loginOAuthCliente, loginOAuthDocente, loginOAuthEmpleado };