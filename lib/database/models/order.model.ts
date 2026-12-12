import { Schema, model, models, Document } from 'mongoose'

export interface IOrder extends Document {
  createdAt: Date
  stripeId: string
  transactionNumber?: string
  paymentMethod: 'telebirr' | 'free' | 'legacy'
  status: 'pending' | 'confirmed' | 'rejected'
  totalAmount: string
  event: {
    _id: string
    title: string
  }
  buyer: {
    _id: string
    firstName: string
    lastName: string
  }
}

export type IOrderItem = {
  _id: string
  totalAmount: string
  createdAt: Date
  eventTitle: string
  eventId: string
  buyer: string
  transactionNumber?: string
  paymentMethod: 'telebirr' | 'free' | 'legacy'
  status: 'pending' | 'confirmed' | 'rejected'
}

const OrderSchema = new Schema({
  createdAt: {
    type: Date,
    default: Date.now,
  },
  stripeId: {
    type: String,
    required: true,
    unique: true,
  },
  transactionNumber: {
    type: String,
    trim: true,
  },
  paymentMethod: {
    type: String,
    enum: ['telebirr', 'free', 'legacy'],
    default: 'legacy',
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'rejected'],
    default: 'confirmed',
  },
  totalAmount: {
    type: String,
  },
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
  },
  buyer: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
})

const Order = models.Order || model('Order', OrderSchema)

export default Order
