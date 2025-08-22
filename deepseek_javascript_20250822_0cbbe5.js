import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2022-11-15',
});

// إنشاء جلسة دفع
export const createCheckoutSession = async (course, user) => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: course.title,
              description: course.description.substring(0, 200),
              images: [course.image],
            },
            unit_amount: Math.round(course.price * 100),
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXTAUTH_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/courses/${course.id}`,
      client_reference_id: user.id,
      metadata: {
        courseId: course.id,
        userId: user.id,
      },
    });

    return session;
  } catch (error) {
    console.error('Error creating checkout session:', error);
    throw new Error('Failed to create checkout session');
  }
};

// معالجة ويبهوك Stripe
export const handleStripeWebhook = async (payload, sig) => {
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(
      payload,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    throw new Error('Invalid signature');
  }

  // معالجة حدث اكتمال الدفع
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    
    // هنا يمكنك إضافة المستخدم للكورس في قاعدة البيانات
    await addUserToCourse(
      session.metadata.courseId,
      session.metadata.userId
    );
  }

  return { success: true };
};