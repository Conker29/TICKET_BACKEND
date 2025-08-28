

// MODELO MODIFICADO PARA INCLUIR AUTENTICACIÓN CON GOOGLE Y MICROSOFT

import {Schema, model} from 'mongoose'
import bcrypt from 'bcryptjs'

const ClientesSchema = new Schema({
    nombreCliente: {
        type: String,
        required: true,
    },
    telefono: {
        type: String,
        trim: true,
        default: null,
    }, 
    emailCliente: {
        type: String,
        required: true,
        trim: true,
        unique: true,
    }, 
    password: {
        type: String,
        required: function () {
          return !this.isOAuth;  // obligatorio solo si NO es OAuth
        },
    },
    status: {
        type: Boolean,
        default: true,
    },
    token: {
        type: String,
        default: null,
    },
    confirmEmail: {
        type: Boolean,
        default: false,
    },
    rol: {
        type: String,
        default: "Cliente"
    },
}, {
    timestamps: true,
})

//Método para cifrar password solo si no es OAuth
ClientesSchema.methods.encrypPassword = async function(password) {
    if (this.isOAuth) return null;
    const salt = await bcrypt.genSalt(10)
    return await bcrypt.hash(password, salt)
}

//Método para verificar password solo si no es OAuth
ClientesSchema.methods.matchPassword = async function(password) {
    if (this.isOAuth) return false;
    return await bcrypt.compare(password, this.password)
}

ClientesSchema.methods.crearToken = function() {
    const tokenGenerado = this.token = Math.random().toString(32).slice(2)
    return tokenGenerado
}

export default model('Cliente', ClientesSchema)
