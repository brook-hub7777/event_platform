"use client"

import React, { FormEvent, useState } from 'react'

import { TELEBIRR_ACCOUNT_NUMBER } from '@/constants'
import { IEvent } from '@/lib/database/models/event.model'
import { checkoutOrder } from '@/lib/actions/order.actions'
import { Button } from '../ui/button'
import { Input } from '../ui/input'

const Checkout = ({ event }: { event: IEvent }) => {
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [transactionNumber, setTransactionNumber] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [ticketStatus, setTicketStatus] = useState<'idle' | 'pending' | 'confirmed'>('idle')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState(false)

  const submitOrder = async (reference?: string) => {
    setError('')
    setMessage('')
    setIsPending(true)

    try {
      const result = await checkoutOrder({ eventId: event._id, transactionNumber: reference })
      if (result.error) {
        setError(result.error)
        return
      }

      if (result.alreadyPurchased) {
        setTicketStatus('confirmed')
        setMessage('You already have a confirmed ticket for this event.')
        setShowPaymentForm(false)
        return
      }

      if (result.pending) {
        setTicketStatus('pending')
        setMessage(result.alreadySubmitted
          ? 'Your payment is already waiting for organizer verification.'
          : 'Transaction submitted. Your ticket will be confirmed after the organizer checks the payment.')
        setShowPaymentForm(false)
        return
      }

      if (result.free) {
        setTicketStatus('confirmed')
        setMessage('Your free ticket is confirmed.')
      }
    } catch (checkoutError) {
      setError(checkoutError instanceof Error ? checkoutError.message : 'Could not submit your payment. Please try again.')
    } finally {
      setIsPending(false)
    }
  }

  const onGetTicket = () => {
    setError('')
    if (event.isFree) {
      void submitOrder()
      return
    }
    setShowPaymentForm(true)
  }

  const onSubmitTransaction = (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    void submitOrder(transactionNumber)
  }

  const copyTelebirrNumber = async () => {
    try {
      await navigator.clipboard.writeText(TELEBIRR_ACCOUNT_NUMBER)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Could not copy the number. Select it and copy it manually.')
    }
  }

  const buttonLabel = ticketStatus === 'confirmed'
    ? 'Ticket Confirmed'
    : ticketStatus === 'pending'
      ? 'Awaiting Verification'
      : isPending
        ? 'Submitting...'
        : event.isFree
          ? 'Get Ticket'
          : 'Pay with Telebirr'

  return (
    <div className="w-full max-w-xl space-y-3">
      <Button
        type="button"
        onClick={onGetTicket}
        disabled={isPending || ticketStatus !== 'idle'}
        size="lg"
        className="button sm:w-fit"
      >
        {buttonLabel}
      </Button>

      {showPaymentForm && (
        <div className="space-y-5 rounded-2xl border border-primary-100 bg-white p-5 shadow-sm">
          <div className="space-y-1">
            <h3 className="text-xl font-semibold">Pay with Telebirr</h3>
            <p className="text-sm text-gray-600">Send the exact amount, then submit the transaction number from your successful payment receipt.</p>
          </div>

          <div className="space-y-3 rounded-xl bg-gray-50 p-4">
            <p className="font-medium">Amount: ETB {Number(event.price).toLocaleString('en-ET')}</p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-gray-600">Telebirr number</p>
                <p className="text-lg font-semibold tracking-wide">{TELEBIRR_ACCOUNT_NUMBER}</p>
              </div>
              <Button type="button" variant="outline" onClick={copyTelebirrNumber}>
                {copied ? 'Copied' : 'Copy number'}
              </Button>
            </div>
          </div>

          <form onSubmit={onSubmitTransaction} className="space-y-3">
            <label htmlFor="telebirr-transaction-number" className="block text-sm font-medium">
              Telebirr transaction number
            </label>
            <Input
              id="telebirr-transaction-number"
              name="transactionNumber"
              value={transactionNumber}
              onChange={(event) => setTransactionNumber(event.target.value)}
              placeholder="e.g. DDR4A80WTW"
              autoComplete="off"
              required
              minLength={6}
              maxLength={64}
            />
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={isPending} className="button">
                {isPending ? 'Submitting...' : 'Submit for verification'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowPaymentForm(false)} disabled={isPending}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {message && <p role="status" className="text-sm font-medium text-green-700">{message}</p>}
    </div>
  )
}

export default Checkout
