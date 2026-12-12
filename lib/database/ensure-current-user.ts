import { auth, clerkClient, currentUser } from '@clerk/nextjs'

import { connectToDatabase } from '@/lib/database'
import User from '@/lib/database/models/user.model'

export async function ensureCurrentUser() {
  const { userId: clerkId, sessionClaims } = auth()
  if (!clerkId) throw new Error('Please sign in to continue.')

  await connectToDatabase()

  const clerkUser = await currentUser()
  if (!clerkUser) throw new Error('Could not load your account. Please sign in again.')

  const email = clerkUser.emailAddresses[0]?.emailAddress
  if (!email) throw new Error('Add an email address to your account before continuing.')

  const user = await User.findOneAndUpdate(
    { clerkId },
    {
      $set: {
        email,
        username: clerkUser.username || `vesper-${clerkId}`,
        firstName: clerkUser.firstName || 'Vesper',
        lastName: clerkUser.lastName || 'Member',
        photo: clerkUser.imageUrl || '/assets/images/placeholder.png',
      },
      $setOnInsert: { clerkId },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  )

  if (!user) throw new Error('Could not load your Vesper profile.')

  if (sessionClaims?.userId !== user._id.toString()) {
    try {
      await clerkClient.users.updateUserMetadata(clerkId, {
        publicMetadata: { userId: user._id.toString() },
      })
    } catch (error) {
      console.error('Could not sync the Vesper user ID to Clerk metadata:', error)
    }
  }

  return user
}
