import Cliente from "../models/Cliente.js"
import {sendMailToRegister, sendMailToRecoveryPassword} from "../config/nodemailer.js"
import { crearTokenJWT } from "../middlewares/JWT.js"
import mongoose from "mongoose" 

const registroCliente = async (req,res)=>{
    const {emailCliente,password} = req.body
    if (Object.values(req.body).includes("")) return res.status(400).json({msg:"Todos los campos son obligatorios."})
    const verificarEmailBDD = await Cliente.findOne({emailCliente})
    if(verificarEmailBDD) return res.status(400).json({msg:"Lo sentimos, el email ya se encuentra registrado"})
    const nuevoCliente = new Cliente(req.body)
    nuevoCliente.password = await nuevoCliente.encrypPassword(password)
    const token = nuevoCliente.crearToken()
    await sendMailToRegister(emailCliente,token)
    await nuevoCliente.save()
    res.status(200).json({msg:"Revisa tu correo electrónico para confirmar tu cuenta"})
}

const confirmarMailCliente = async (req,res)=>{
    if(!(req.params.token)) return res.status(400).json({msg:"Lo sentimos, no se puede validar la cuenta"})
    const ClienteBDD = await Cliente.findOne({token:req.params.token})
    if(!ClienteBDD?.token) return res.status(404).json({msg:"La cuenta ya ha sido confirmada"})
    ClienteBDD.token = null
    ClienteBDD.confirmEmail=true
    await ClienteBDD.save()
    res.status(200).json({msg:"Token confirmado, ya puedes iniciar sesión"}) 
}

//Etapa 1
const recuperarPasswordCliente = async(req, res) => {
    //Primera validacion: Obtener el email 
    const {email} = req.body
    //2: Verificar que el correo electronico no este en blanco
    if (Object.values(req.body).includes("")) return res.status(404).json({msg: "Todos los campos deben ser llenados obligatoriamente."})

    //Verificar que exista el correo electronico en la base de datos
    const ClienteBDD = await Cliente.findOne({email})

    if (!ClienteBDD) return res.status(404).json({msg: "Lo sentimos, el usuario no existe"})
    //3
    const token = ClienteBDD.crearToken()
    ClienteBDD.token = token

    //Enviar email
    await sendMailToRecoveryPassword(email,token)
    await ClienteBDD.save()
    //4
    res.status(200).json({msg: "Revisa tu correo electrónico para restablecer tu contraseña."})
}

//Etapa 2
const comprobarTokenPasswordCliente = async (req, res) => {
    //1
    const {token} = req.params
    //2
    const ClienteBDD = await Cliente. findOne({token})
    if (ClienteBDD.token !== token) return res.status (404).json({msg:"Lo sentimos, no se puede validar la cuenta"})
    //3
    await ClienteBDD.save()
    //4
    res.status(200).json({msg:"Token confirmado ya puedes crear tu password"})
}

//Etapa 3
const crearNuevoPasswordCliente = async (req, res) => {
    //1
    const {password,confirmpassword} = req.body
    //2
    if (Object.values(req.body).includes("")) return res.status(404).json({msg: "Lo sentimos debes llenar todos los campos"})
    
    if (password!== confirmpassword) return res.status(404).json({msg: "Lo sentimos, los passwords no coinciden"})
    
    const ClienteBDD = await Cliente.findOne({token:req.params.token})

    console.log(ClienteBDD);

    if (ClienteBDD.token !== req.params.token) return res.status(404).json({msg: "Lo sentimos no se puede validar su cuenta"})

    //3
    ClienteBDD.token = null
    ClienteBDD.password = await ClienteBDD.encrypPassword(password)
    await ClienteBDD.save()

    //4
    res.status(200).json({msg:"Ya puede iniciar sesion con su nueva contraseña."})
}

const loginCliente = async (req, res) => {
  const { emailCliente, password } = req.body;

  if (Object.values(req.body).includes("")) {
    return res.status(400).json({ msg: "Todos los campos son obligatorios." });
  }

  const ClienteBDD = await Cliente.findOne({ emailCliente }).select("-status -__v -token -createdAt -updateAt");
  //console.log("Cliente encontrado:", ClienteBDD);

  // Validar que el email del Cliente exista en la base de datos
  if (!ClienteBDD) {
    return res.status(404).json({ msg: "Lo sentimos, el usuario no existe." });
  }

  // Validar que el usuario haya confirmado su correo
  if (ClienteBDD.confirmEmail === false) {
    return res.status(401).json({ msg: "Debe confirmar su cuenta antes de iniciar sesión." });
  }

  //Validar que la contraseña del usuario sea la misma de la BDD
  const verificarPassword = await ClienteBDD.matchPassword(password);
  if (!verificarPassword) {
    return res.status(401).json({ msg: "Lo sentimos, la contraseña es incorrecta." });
  }

  const { nombre, apellido, telefono, _id, rol } = ClienteBDD;
  const token = crearTokenJWT(_id, rol);

  res.status(200).json({
    token,
    rol,
    nombre,
    apellido,
    telefono,
    _id,
    emailCliente
  });
};

const perfilCliente =(req,res)=>{
		const {token,confirmEmail,createdAt,updatedAt,__v,...datosPerfil} = req.ClienteBDD
    res.status(200).json(datosPerfil);
}

const actualizarPerfilCliente = async (req,res)=>{
    const {id} = req.params
    const {nombre,apellido,oficina,celular,email} = req.body
    if( !mongoose.Types.ObjectId.isValid(id) ) return res.status(404).json({msg:`Lo sentimos, debe ser un id válido`});
    if (Object.values(req.body).includes("")) return res.status(400).json({msg:"Lo sentimos, debes llenar todos los campos"});
    const ClienteBDD = await Cliente.findById(id)
    if(!ClienteBDD) return res.status(404).json({msg:`Lo sentimos, no existe el Cliente ${id}`})
    if (ClienteBDD.email != email)
    {
        const ClienteBDDMail = await Cliente.findOne({email})
        if (ClienteBDDMail)
        {
            return res.status(404).json({msg:`Lo sentimos, el email existe ya se encuentra registrado`})  
        }
    }
        ClienteBDD.nombre = nombre ?? ClienteBDD.nombre
        ClienteBDD.apellido = apellido ?? ClienteBDD.apellido
        ClienteBDD.celular = celular ?? ClienteBDD.celular
        ClienteBDD.email = email ?? ClienteBDD.email
        await ClienteBDD.save()
        console.log(ClienteBDD)
        res.status(200).json(ClienteBDD)
}

const actualizarPasswordCliente = async (req,res)=>{
    const ClienteBDD = await Cliente.findById(req.ClienteBDD._id)
    if(!ClienteBDD) return res.status(404).json({msg:`Lo sentimos, no existe el Cliente ${id}`})
    const verificarPassword = await ClienteBDD.matchPassword(req.body.passwordactual)
    if(!verificarPassword) return res.status(404).json({msg:"Lo sentimos, el password actual no es el correcto"})
    ClienteBDD.password = await ClienteBDD.encrypPassword(req.body.passwordnuevo)
    await ClienteBDD.save()
    res.status(200).json({msg:"Password actualizado correctamente"})
}

//Funcion para cargar imagenes generadas con inteligencia artificial 

/*if (req.body?.avatarDocenteIA) {
      const base64Data = req.body.avatarDocenteIA.replace(/^data:image\/\w+;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");
      const secure_url = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "Docentes", resource_type: "auto" },
          (error, response) => {
            if (error) reject(error);
            else resolve(response.secure_url);
          }
        );
        stream.end(buffer);
      });
      nuevoDocente.avatarDocenteIA = secure_url;
    }*/

export {
    registroCliente,
    confirmarMailCliente,
    recuperarPasswordCliente,
    comprobarTokenPasswordCliente,
    crearNuevoPasswordCliente,
    loginCliente,
    perfilCliente,
    actualizarPerfilCliente,
    actualizarPasswordCliente
}
