"use server"

import { revalidatePath } from 'next/cache'

import { CheckoutOrderParams, GetOrdersByEventParams, GetOrdersByUserParams } from '@/types'
import { connectToDatabase } from '../database'
import { ensureCurrentUser } from '../database/ensure-current-user'
import Event from '../database/models/event.model'
import Order from '../database/models/order.model'
import User from '../database/models/user.model'

export const checkoutOrder = async ({ eventId, transactionNumber }: CheckoutOrderParams) => {
  try {
    const user = await ensureCurrentUser()
    await connectToDatabase()

    const event = await Event.findById(eventId)
    if (!event) throw new Error('This event could not be found.')
    if (new Date(event.endDateTime) < new Date()) throw new Error('Tickets are no longer available for this event.')

    const existingOrder = await Order.findOne({
      event: event._id,
      buyer: user._id,
      $or: [
        { status: { $in: ['pending', 'confirmed'] } },
        { status: { $exists: false } },
      ],
    })

    if (existingOrder) {
      return existingOrder.status === 'pending'
        ? { pending: true as const, alreadySubmitted: true as const }
        : { alreadyPurchased: true as const }
    }

    const price = event.isFree ? 0 : Number(event.price)
    if (!Number.isFinite(price) || price < 0 || (!event.isFree && price === 0)) {
      throw new Error('This event has an invalid ticket price.')
    }

    if (event.isFree) {
      await Order.create({
        stripeId: `free:${event._id}:${user._id}`,
        paymentMethod: 'free',
        status: 'confirmed',
        event: event._id,
        buyer: user._id,
        totalAmount: '0',
      })
      revalidatePath('/profile')
      return { free: true as const }
    }

    const submittedNumber = typeof transactionNumber === 'string' ? transactionNumber.trim().toUpperCase() : ''
    if (!submittedNumber) throw new Error('Enter the Telebirr transaction number after making your payment.')
    if (!/^[A-Z0-9-]{6,64}$/.test(submittedNumber)) {
      throw new Error('Enter a valid Telebirr transaction number (6–64 letters or numbers).')
    }

    const reference = `telebirr:${submittedNumber}`
    const duplicatePayment = await Order.findOne({ stripeId: reference })
    if (duplicatePayment) throw new Error('That Telebirr transaction number has already been submitted.')

    await Order.create({
      stripeId: reference,
      transactionNumber: submittedNumber,
      paymentMethod: 'telebirr',
      status: 'pending',
      event: event._id,
      buyer: user._id,
      totalAmount: price.toFixed(2),
    })

    revalidatePath('/profile')
    revalidatePath('/orders')
    return { pending: true as const, alreadySubmitted: false as const }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not submit your payment. Please try again.'
    console.error('Ticket payment submission failed:', error)
    return { error: message }
  }
}

export async function getOrdersByEvent({ searchString, eventId }: GetOrdersByEventParams) {
  try {
    const currentUser = await ensureCurrentUser()
    await connectToDatabase()

    if (!eventId) throw new Error('Event ID is required.')
    const event = await Event.findById(eventId)
    if (!event) throw new Error('Event not found.')
    if (event.organizer.toString() !== currentUser._id.toString()) {
      throw new Error('Only the event organizer can review payment submissions.')
    }

    const orders = await Order.find({ event: event._id })
      .sort({ createdAt: 'desc' })
      .populate({ path: 'buyer', model: User, select: 'firstName lastName email' })
      .populate({ path: 'event', model: Event, select: 'title' })

    const query = searchString.trim().toLocaleLowerCase()
    const rows = orders.map((order: any) => {
      const buyerName = [order.buyer?.firstName, order.buyer?.lastName].filter(Boolean).join(' ')
      return {
        _id: order._id.toString(),
        totalAmount: order.totalAmount || '0',
        createdAt: order.createdAt,
        eventTitle: order.event?.title || event.title,
        eventId: event._id.toString(),
        buyer: buyerName || order.buyer?.email || 'Unknown buyer',
        transactionNumber: order.transactionNumber,
        paymentMethod: order.paymentMethod || 'legacy',
        status: order.status || (order.paymentMethod === 'telebirr' ? 'pending' : 'confirmed'),
      }
    }).filter((row: { buyer: string }) => !query || row.buyer.toLocaleLowerCase().includes(query))

    return JSON.parse(JSON.stringify(rows))
  } catch (error) {
    console.error('Could not load event orders:', error)
    throw error
  }
}

export async function updateTelebirrOrderStatus(orderId: string, status: 'confirmed' | 'rejected') {
  try {
    if (status !== 'confirmed' && status !== 'rejected') throw new Error('Invalid payment status.')

    const currentUser = await ensureCurrentUser()
    await connectToDatabase()

    const order = await Order.findById(orderId)
    if (!order) throw new Error('Payment submission not found.')
    if (order.paymentMethod !== 'telebirr' || order.status !== 'pending') {
      throw new Error('This payment is no longer awaiting review.')
    }

    const event = await Event.findById(order.event)
    if (!event || event.organizer.toString() !== currentUser._id.toString()) {
      throw new Error('Only the event organizer can review this payment.')
    }

    order.status = status
    await order.save()
    revalidatePath('/profile')
    revalidatePath('/orders')
    return { success: true as const }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not update the payment status.'
    console.error('Could not update Telebirr payment status:', error)
    return { error: message }
  }
}

export async function getPendingTelebirrOrders() {
  const currentUser = await ensureCurrentUser()
  await connectToDatabase()

  const orders = await Order.find({ buyer: currentUser._id, paymentMethod: 'telebirr', status: 'pending' })
    .sort({ createdAt: 'desc' })
    .populate({ path: 'event', model: Event, select: 'title' })

  return JSON.parse(JSON.stringify(orders.map((order: any) => ({
    _id: order._id.toString(),
    transactionNumber: order.transactionNumber,
    totalAmount: order.totalAmount,
    createdAt: order.createdAt,
    eventTitle: order.event?.title || 'Event',
  }))))
}

export async function getOrdersByUser({ limit = 3, page }: GetOrdersByUserParams) {
  try {
    const currentUser = await ensureCurrentUser()
    await connectToDatabase()

    const skipAmount = (Number(page) - 1) * limit
    const conditions = {
      buyer: currentUser._id,
      $or: [{ status: 'confirmed' }, { status: { $exists: false } }],
    }

    const orders = await Order.find(conditions)
      .sort({ createdAt: 'desc' })
      .skip(skipAmount)
      .limit(limit)
      .populate({
        path: 'event',
        model: Event,
        populate: { path: 'organizer', model: User, select: '_id firstName lastName' },
      })

    const ordersCount = await Order.countDocuments(conditions)

    return { data: JSON.parse(JSON.stringify(orders)), totalPages: Math.ceil(ordersCount / limit) }
  } catch (error) {
    console.error('Could not load confirmed tickets:', error)
    throw error
  }
}
