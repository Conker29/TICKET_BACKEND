import Empleado from "../models/Empleado.js"
import {sendMailToRegister, sendMailToRecoveryPassword} from "../config/nodemailer.js"
import { crearTokenJWT } from "../middlewares/JWT.js"
import mongoose from "mongoose" 

/*const registroEmpleado = async (req,res)=>{
    const {email,password} = req.body
    if (Object.values(req.body).includes("")) return res.status(400).json({msg:"Todos los campos son obligatorios."})
    const verificarEmailBDD = await Empleado.findOne({email})
    if(verificarEmailBDD) return res.status(400).json({msg:"Lo sentimos, el email ya se encuentra registrado"})
    const nuevoEmpleado = new Empleado(req.body)
    nuevoEmpleado.password = await nuevoEmpleado.encrypPassword(password)
    const token = nuevoEmpleado.crearToken()
    await sendMailToRegister(email,token)
    await nuevoEmpleado.save()
    res.status(200).json({msg:"Revisa tu correo electrónico para confirmar tu cuenta"})
}

const confirmarMailEmpleado = async (req,res)=>{
    if(!(req.params.token)) return res.status(400).json({msg:"Lo sentimos, no se puede validar la cuenta"})
    const EmpleadoBDD = await Empleado.findOne({token:req.params.token})
    if(!EmpleadoBDD?.token) return res.status(404).json({msg:"La cuenta ya ha sido confirmada"})
    EmpleadoBDD.token = null
    EmpleadoBDD.confirmEmail=true
    await EmpleadoBDD.save()
    res.status(200).json({msg:"Token confirmado, ya puedes iniciar sesión"}) 
}
*/

//Etapa 1
const registrarEmpleado = async () => {
    const admin = await Empleado.findOne({ email: "danna.lopez@epn.edu.ec" });

    if (!admin) {
        const nuevoAdmin = new Empleado({
            nombreEmpleado: "Danna",
            email: "danna.lopez@epn.edu.ec",
            password: await new Empleado().encrypPassword("dannamishelle23"),
            confirmEmail: true,
        });
        await nuevoAdmin.save();
        console.log("Empleado registrado con éxito.");
    } else {
        console.log("El Empleado ya se encuentra registrado en la base de datos.");
    }
};

const recuperarPasswordEmpleado = async(req, res) => {
    //Primera validacion: Obtener el email 
    const {email} = req.body
    //2: Verificar que el correo electronico no este en blanco
    if (Object.values(req.body).includes("")) return res.status(404).json({msg: "Todos los campos deben ser llenados obligatoriamente."})

    //Verificar que exista el correo electronico en la base de datos
    const EmpleadoBDD = await Empleado.findOne({email})

    if (!EmpleadoBDD) return res.status(404).json({msg: "Lo sentimos, el usuario no existe"})
    //3
    const token = EmpleadoBDD.crearToken()
    EmpleadoBDD.token = token

    //Enviar email
    await sendMailToRecoveryPassword(email,token)
    await EmpleadoBDD.save()
    //4
    res.status(200).json({msg: "Revisa tu correo electrónico para restablecer tu contraseña."})
}

//Etapa 2
const comprobarTokenPasswordEmpleado = async (req, res) => {
    //1
    const {token} = req.params
    //2
    const EmpleadoBDD = await Empleado.findOne({token})
    if (EmpleadoBDD.token !== token) return res.status (404).json({msg:"Lo sentimos, no se puede validar la cuenta"})
    //3
    await EmpleadoBDD.save()
    //4
    res.status(200).json({msg:"Token confirmado ya puedes crear tu password"})
}

//Etapa 3
const crearNuevoPasswordEmpleado = async (req, res) => {
    //1
    const {password,confirmpassword} = req.body
    //2
    if (Object.values(req.body).includes("")) return res.status(404).json({msg: "Lo sentimos debes llenar todos los campos"})
    
    if (password!== confirmpassword) return res.status(404).json({msg: "Lo sentimos, los passwords no coinciden"})
    
    const EmpleadoBDD = await Empleado.findOne({token:req.params.token})

    console.log(EmpleadoBDD);
    

    if (EmpleadoBDD.token !== req.params.token) return res.status(404).json({msg: "Lo sentimos no se puede validar su cuenta"})

    //3
    EmpleadoBDD.token = null
    EmpleadoBDD.password = await EmpleadoBDD.encrypPassword(password)
    await EmpleadoBDD.save()

    //4
    res.status(200).json({msg:"Ya puede iniciar sesion con su nueva contraseña."})
}

const loginEmpleado = async (req, res) => {
    //1
    const {email, password} = req.body
    //2
    if(Object.values(req.body).includes("")) return res.status(400).json({msg: "Todos los campos son obligatorios."})
    
    const EmpleadoBDD = await Empleado.findOne({email}).select("-status -__v -token -createdAt -updateAt")   //Quitar de la base de datos los siguientes campos
    
    //Verificar que el email del usuario exista en la base de datos.
    if(!EmpleadoBDD) return res.status(404).json({msg: "Lo sentimos, el usuario no existe."})
    
    //Comparar que la contraseña proporcionada por el usuario sea la misma que está guardada en la BDD
    const verificarPassword = await EmpleadoBDD.matchPassword(password)

    if (!verificarPassword) return res.status(401).json({msg: "Lo sentimos, la contraseña es incorrecta."})
    //3
    const{nombreEmpleado, _id, rol} = EmpleadoBDD
    const token = crearTokenJWT(EmpleadoBDD._id,EmpleadoBDD.rol)

    //4: Enviar los siguientes campos al frontend
    res.status(200).json({
        token,
        rol,
        nombreEmpleado,
        _id,
        email: EmpleadoBDD.email
    })
}

const perfilEmpleado =(req,res)=>{
		const {token,confirmEmail,createdAt,updatedAt,__v,...datosPerfil} = req.EmpleadoBDD
    res.status(200).json(datosPerfil);
}

const actualizarPerfilEmpleado = async (req,res)=>{
    const {id} = req.params
    const {nombreEmpleado,email} = req.body
    if( !mongoose.Types.ObjectId.isValid(id) ) return res.status(404).json({msg:`Lo sentimos, debe ser un id válido`});
    if (Object.values(req.body).includes("")) return res.status(400).json({msg:"Lo sentimos, debes llenar todos los campos"});
    const EmpleadoBDD = await Empleado.findById(id)
    if(!EmpleadoBDD) return res.status(404).json({msg:`Lo sentimos, no existe el Empleado ${id}`})
    if (EmpleadoBDD.email != email)
    {
        const EmpleadoBDDMail = await Empleado.findOne({email})
        if (EmpleadoBDDMail)
        {
            return res.status(404).json({msg:`Lo sentimos, el email existe ya se encuentra registrado`})  
        }
    }
        EmpleadoBDD.nombreEmpleado = nombreEmpleado ?? EmpleadoBDD.nombreEmpleado
        EmpleadoBDD.email = email ?? EmpleadoBDD.email
        await EmpleadoBDD.save()
        console.log(EmpleadoBDD)
        res.status(200).json(EmpleadoBDD)
}

const actualizarPasswordEmpleado = async (req,res)=>{
    const EmpleadoBDD = await Empleado.findById(req.EmpleadoBDD._id)
    if(!EmpleadoBDD) return res.status(404).json({msg:`Lo sentimos, no existe el Empleado ${id}`})
    const verificarPassword = await EmpleadoBDD.matchPassword(req.body.passwordactual)
    if(!verificarPassword) return res.status(404).json({msg:"Lo sentimos, el password actual no es el correcto"})
    EmpleadoBDD.password = await EmpleadoBDD.encrypPassword(req.body.passwordnuevo)
    await EmpleadoBDD.save()
    res.status(200).json({msg:"Password actualizado correctamente"})
}

export {
    registrarEmpleado,
    recuperarPasswordEmpleado,
    comprobarTokenPasswordEmpleado,
    crearNuevoPasswordEmpleado,
    loginEmpleado,
    perfilEmpleado,
    actualizarPerfilEmpleado,
    actualizarPasswordEmpleado
}
