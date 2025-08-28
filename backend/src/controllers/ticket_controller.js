import Ticket from '../models/ticket.js';
import { Stripe } from "stripe"
const stripe = new Stripe(`${process.env.STRIPE_PRIVATE_KEY}`)

// Crear una nueva Ticket
const registrarTicket = async (req, res) => {
  try {
    const { emailCliente, emailDocente, fecha, hora } = req.body;

    // Verificar si ya existe una Ticket para ese docente en la misma fecha y hora
    const existe = await Ticket.findOne({ docente: emailDocente, fecha, hora });

    if (existe) {
      return res.status(400).json({ msg: "Este horario se encuentra ocupado o no disponible" });
    }

    const nuevaTicket = new Ticket({ Cliente: emailCliente, docente: emailDocente, fecha, hora });
    await nuevaTicket.save();

    res.status(201).json(nuevaTicket);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear ticket.', error });
  }
};

// Obtener todas las Tickets
const listarTickets = async (req, res) => {
  try {
    const Tickets = await Ticket.find()
      .populate('Cliente', 'nombre')
      .populate('docente', 'nombre');

    res.json(Tickets);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al momento de listar las Tickets.', error });
  }
};

// Actualizar una Ticket
const actualizarTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const datosActualizados = req.body;

    const Ticket = await Ticket.findByIdAndUpdate(id, datosActualizados, { new: true });

    if (!Ticket) return res.status(404).json({ mensaje: 'Ticket no encontrada.' });

    res.json(Ticket);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar Ticket.', error });
  }
};

// Eliminar una Ticket
const eliminarTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const Ticket = await Ticket.findByIdAndDelete(id);

    if (!Ticket) return res.status(404).json({ mensaje: 'Ticket no encontrada.' });

    res.json({ mensaje: 'Ticket eliminada correctamente.' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar Ticket.', error });
  }
}

/*const pagarTicketPremium = async (req, res) => {

    const { paymentMethodId, TicketId, cantidad, motivo } = req.body


    try {

        const TicketP = await TicketP.findById(TicketId).populate('Cliente')
        if (!TicketP) return res.status(404).json({ message: "Ticket no registrada" })
        if (TicketP.estadoPago === "Pagado") return res.status(400).json({ message: "Tu Ticket premium ya fue cancelada" })
        if (!paymentMethodId) return res.status(400).json({ message: "paymentMethodId no proporcionado" })

        let [cliente] = (await stripe.customers.list({ email:TicketP.emailCliente, limit: 1 })).data || [];
        
        if (!cliente) {
            cliente = await stripe.customers.create({ name:TicketP.nombreCliente, email:TicketP.emailCliente });
        }
        

        const payment = await stripe.paymentIntents.create({
            amount:cantidad,
            currency: "USD",
            description: motivo,
            payment_method: paymentMethodId,
            confirm: true,
            customer: cliente.id,
            automatic_payment_methods: {
                enabled: true,
                allow_redirects: "never"
            }
        })

        if (payment.status === "succeeded") {
            await TicketP.findByIdAndUpdate(TicketId, { estadoPago: "Pagado" });
            return res.status(200).json({ msg: "El pago se realizó exitosamente" })
        }
    } catch (error) {
        res.status(500).json({ msg: "Error al intentar pagar la Ticket premium", error });
    }
}*/

const cancelarTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const Ticket = await Ticket.findById(id);
    if (!Ticket) {
      return res.status(404).json({ msg: "Ticket no encotrado" });
    }
    await Ticket.findByIdAndDelete(id);
    res.json({ msg: "Ticket cancelada correctamente" });
  } catch (error) {
    res.status(500).json({ msg: "Error al cancelar la Ticket", error });
  }
};

export{
  registrarTicket,
  listarTickets,
  actualizarTicket,
  eliminarTicket,
  cancelarTicket,
  // pagarTicketPremium
}
