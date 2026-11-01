import { loadStripe } from "@stripe/stripe-js";

console.log(
    "StripeKey:",
    import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY?.slice(0, 8)    
);

export const stripePromise = loadStripe(
    import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
);