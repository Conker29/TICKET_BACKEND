/*import {Schema, model} from 'mongoose'
import bcrypt from 'bcryptjs'

const EmpleadoSchema = new Schema({
    nombreEmpleado: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true
    }, 
    password: {
        type: String,
        required: true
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
        default: true,
    },
    rol: {
        type: String,
        default: "Empleado"
    }
}, {
    timestamps: true,
})

//Metodo para cifrar el password
EmpleadoSchema.methods.encrypPassword = async function(password) {
    const salt = await bcrypt.genSalt(10)
    const passwordEncryp = await bcrypt.hash(password, salt)
    return passwordEncryp
}

//Metodo para verificar si el password ingresado es el mismo en la BDD
EmpleadoSchema.methods.matchPassword = async function(password) {
    const response = await bcrypt.compare(password, this.password)
    return response
}   

//Metodo para crear un token
EmpleadoSchema.methods.crearToken = function() {
    const tokenGenerado = this.token = Math.random().toString(32).slice(2)
    return tokenGenerado
}

export default model('Empleado', EmpleadoSchema)*/

//MODELO Empleado MODIFICADO PARA USAR AUTENTICACIÓN OAUTH

import { Schema, model } from 'mongoose'
import bcrypt from 'bcryptjs'

const EmpleadoSchema = new Schema({
  nombreEmpleado: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  password: {
    type: String,
    required: function () {
      return !this.isOAuth; // solo requerido si no es OAuth
    }
  },
  status: {
    type: Boolean,
    default: true
  },
  token: {
    type: String,
    default: null
  },
  confirmEmail: {
    type: Boolean,
    default: true
  },
  rol: {
    type: String,
    default: "Empleado"
  },

}, {
  timestamps: true
})

// Metodo para cifrar el password si no es OAuth
EmpleadoSchema.methods.encrypPassword = async function(password) {
  const salt = await bcrypt.genSalt(10)
  const passwordEncryp = await bcrypt.hash(password, salt)
  return passwordEncryp
}

// Metodo para comparar contraseñas si no es OAuth
EmpleadoSchema.methods.matchPassword = async function(password) {
  const response = await bcrypt.compare(password, this.password)
  return response
}

// Metodo para crear un token único 
EmpleadoSchema.methods.crearToken = function() {
  const tokenGenerado = this.token = Math.random().toString(32).slice(2)
  return tokenGenerado
}

export default model('Empleado', EmpleadoSchema)
