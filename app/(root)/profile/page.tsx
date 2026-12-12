import Collection from '@/components/shared/Collection'
import { Button } from '@/components/ui/button'
import { getEventsByUser } from '@/lib/actions/event.actions'
import { getOrdersByUser, getPendingTelebirrOrders } from '@/lib/actions/order.actions'
import { IOrder } from '@/lib/database/models/order.model'
import { SearchParamProps } from '@/types'
import { ensureCurrentUser } from '@/lib/database/ensure-current-user'
import Link from 'next/link'
import React from 'react'
import { formatDateTime, formatPrice } from '@/lib/utils'

const ProfilePage = async ({ searchParams }: SearchParamProps) => {
  const user = await ensureCurrentUser()
  const userId = user._id.toString()

  const ordersPage = Number(searchParams?.ordersPage) || 1;
  const eventsPage = Number(searchParams?.eventsPage) || 1;

  const orders = await getOrdersByUser({ page: ordersPage})
  const pendingPayments = await getPendingTelebirrOrders()

  const orderedEvents = orders?.data.map((order: IOrder) => order.event) || [];
  const organizedEvents = await getEventsByUser({ userId, page: eventsPage })

  return (
    <>
      {pendingPayments.length > 0 && (
        <section className="wrapper my-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 md:p-7">
          <h2 className="h4-bold mb-4">Telebirr payments awaiting verification</h2>
          <div className="space-y-3">
            {pendingPayments.map((payment: { _id: string; eventTitle: string; transactionNumber: string; totalAmount: string; createdAt: Date }) => (
              <div key={payment._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4">
                <div>
                  <p className="font-semibold">{payment.eventTitle}</p>
                  <p className="text-sm text-gray-600">Transaction: <span className="font-mono">{payment.transactionNumber}</span></p>
                  <p className="text-sm text-gray-500">Submitted {formatDateTime(payment.createdAt).dateTime}</p>
                </div>
                <p className="font-semibold">{formatPrice(payment.totalAmount)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* My Tickets */}
      <section className="bg-primary-50 bg-dotted-pattern bg-cover bg-center py-5 md:py-10">
        <div className="wrapper flex items-center justify-center sm:justify-between">
          <h3 className='h3-bold text-center sm:text-left'>My Tickets</h3>
          <Button asChild size="lg" className="button hidden sm:flex">
            <Link href="/#events">
              Explore More Events
            </Link>
          </Button>
        </div>
      </section>

      <section className="wrapper my-8">
        <Collection 
          data={orderedEvents}
          emptyTitle="No event tickets purchased yet"
          emptyStateSubtext="No worries - plenty of exciting events to explore!"
          collectionType="My_Tickets"
          limit={3}
          page={ordersPage}
          urlParamName="ordersPage"
          totalPages={orders?.totalPages}
        />
      </section>

      {/* Events Organized */}
      <section className="bg-primary-50 bg-dotted-pattern bg-cover bg-center py-5 md:py-10">
        <div className="wrapper flex items-center justify-center sm:justify-between">
          <h3 className='h3-bold text-center sm:text-left'>Events Organized</h3>
          <Button asChild size="lg" className="button hidden sm:flex">
            <Link href="/events/create">
              Create New Event
            </Link>
          </Button>
        </div>
      </section>

      <section className="wrapper my-8">
        <Collection 
          data={organizedEvents?.data}
          emptyTitle="No events have been created yet"
          emptyStateSubtext="Go create some now"
          collectionType="Events_Organized"
          limit={3}
          page={eventsPage}
          urlParamName="eventsPage"
          totalPages={organizedEvents?.totalPages}
        />
      </section>
    </>
  )
}

export default ProfilePage
