"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { updateTelebirrOrderStatus } from '@/lib/actions/order.actions'
import { Button } from '@/components/ui/button'

const VerifyTelebirrButton = ({ orderId }: { orderId: string }) => {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState('')

  const review = async (status: 'confirmed' | 'rejected') => {
    setIsPending(true)
    setError('')

    try {
      const result = await updateTelebirrOrderStatus(orderId, status)
      if (result.error) {
        setError(result.error)
        return
      }

      router.refresh()
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : 'Could not update this payment.')
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-2">
        <Button size="sm" onClick={() => void review('confirmed')} disabled={isPending}>
          {isPending ? 'Saving...' : 'Verify'}
        </Button>
        <Button size="sm" variant="destructive" onClick={() => void review('rejected')} disabled={isPending}>
          Reject
        </Button>
      </div>
      {error && <p role="alert" className="max-w-48 text-right text-xs text-red-600">{error}</p>}
    </div>
  )
}

export default VerifyTelebirrButton
