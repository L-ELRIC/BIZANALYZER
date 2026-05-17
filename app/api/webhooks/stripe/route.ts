import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-04-10' as any })

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  // Handle subscription events
  switch (event.type) {
    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      const customerId = sub.customer as string
      const plan = sub.status === 'active' ? 'pro' : 'free'
      // Update user plan in Supabase
      // await adminClient.from('profiles').update({ plan }).eq('stripe_customer_id', customerId)
      console.log(`Subscription ${event.type} for customer ${customerId}, plan: ${plan}`)
      break
    }
    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription
      const customerId = sub.customer as string
      // await adminClient.from('profiles').update({ plan: 'free' }).eq('stripe_customer_id', customerId)
      console.log(`Subscription cancelled for customer ${customerId}`)
      break
    }
  }

  return NextResponse.json({ received: true })
}
