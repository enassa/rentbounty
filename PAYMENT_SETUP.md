# Payment Integration Setup Guide

This guide explains how to set up Paystack and Lemon Squeezy payment integrations in the RentScout application.

## Overview

The application supports two payment providers:
- **Paystack**: For mobile money payments (Ghana, Nigeria, Kenya, South Africa)
- **Lemon Squeezy**: For international card payments and digital wallets

## Environment Configuration

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```

2. Fill in your payment provider credentials in `.env`:

### Paystack Setup (Mobile Money & Cards)

1. Sign up at [Paystack Dashboard](https://dashboard.paystack.com/)
2. Get your public key from the API Keys section
3. Add to your `.env` file:
   ```
   VITE_PAYSTACK_PUBLIC_KEY=pk_test_your_test_key_here
   # For production:
   # VITE_PAYSTACK_PUBLIC_KEY=pk_live_your_live_key_here
   ```

**Supported Countries & Payment Methods:**
- Ghana: MTN Mobile Money, AirtelTigo, Telecel Cash, Visa, Mastercard
- Nigeria: Bank transfers, Cards, USSD
- Kenya: M-Pesa, Cards
- South Africa: Cards, Bank transfers

### Lemon Squeezy Setup (International Payments)

1. Sign up at [Lemon Squeezy](https://lemonsqueezy.com/)
2. Create your products/variants for credit packages
3. Get your checkout URLs from the product pages
4. Add to your `.env` file:
   ```
   VITE_LS_OVERLAY_URL_TEST=https://your-store.lemonsqueezy.com/buy/test-variant-id?embed=1
   VITE_LS_OVERLAY_URL_PROD=https://your-store.lemonsqueezy.com/buy/prod-variant-id?embed=1
   ```

**Supported Payment Methods:**
- Credit/Debit Cards (Visa, Mastercard, American Express)
- PayPal
- Apple Pay
- Google Pay
- Bank transfers (EU)

## Credit Packages Configuration

The application comes with pre-configured credit packages:

### Card Payment Packages (USD - International)
- Starter: 50 credits for $10
- Basic: 120 credits for $20
- Popular: 250 credits for $40
- Power: 400 credits for $60
- Mega: 700 credits for $100

### Mobile Money Packages (GHS - Ghana)
- Mini: 25 credits for GHS 5
- Basic: 60 credits for GHS 10
- Standard: 150 credits for GHS 25
- Premium: 300 credits for GHS 45
- Ultimate: 500 credits for GHS 70

You can customize these packages by editing:
- `src/components/payment/BuyCreditsModal.tsx`

## Features

### Payment Modal
- Modern, responsive design
- Step-by-step payment flow
- Real-time payment processing
- Success/failure notifications
- Automatic credit addition to wallet

### Security Features
- Environment-based configuration
- Secure payment references
- Input validation
- Error handling
- Transaction logging

### User Experience
- Payment method selection
- Package comparison
- Processing indicators
- Confirmation messages
- Automatic wallet updates

## Testing

### Paystack Test Cards
```
Successful Card: 4084084084084081
CVV: 408
Expiry: 12/25
PIN: 0000

Failed Card: 4084084084084085
```

### Lemon Squeezy Testing
Use the test checkout URLs and Stripe test cards for testing international payments.

## Production Deployment

1. Update environment variables:
   ```
   MODE=production
   VITE_PAYSTACK_PUBLIC_KEY=pk_live_your_live_key
   VITE_LS_OVERLAY_URL_PROD=https://your-store.lemonsqueezy.com/buy/prod-variant
   ```

2. Verify webhook endpoints (for real-time credit updates)
3. Test with small amounts before going live
4. Monitor transactions in both provider dashboards

## Troubleshooting

### Common Issues

1. **Paystack not loading**: Check if public key is correct and script loads
2. **Lemon Squeezy overlay not opening**: Verify checkout URLs are correct
3. **Credits not added**: Check transaction logs and webhook configuration
4. **Payment methods unavailable**: Verify environment configuration

### Debug Mode

Enable debug logging by setting:
```javascript
localStorage.setItem('debug-payments', 'true');
```

## Support

For payment-related issues:
- Paystack: [Support Center](https://paystack.com/support)
- Lemon Squeezy: [Help Center](https://help.lemonsqueezy.com)

## Security Notes

- Never expose private/secret keys in frontend code
- Use HTTPS in production
- Implement webhook verification for production
- Monitor for suspicious transactions
- Set up fraud detection rules in provider dashboards

## Webhook Integration (Advanced)

For real-time credit updates, set up webhooks:

### Paystack Webhooks
```javascript
// Backend endpoint: /api/webhooks/paystack
app.post('/api/webhooks/paystack', (req, res) => {
  const hash = crypto.createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
    .update(JSON.stringify(req.body))
    .digest('hex');
  
  if (hash === req.headers['x-paystack-signature']) {
    // Process payment confirmation
    // Update user credits in database
  }
  
  res.status(200).send('OK');
});
```

### Lemon Squeezy Webhooks
```javascript
// Backend endpoint: /api/webhooks/lemonsqueezy
app.post('/api/webhooks/lemonsqueezy', (req, res) => {
  const signature = req.headers['x-signature'];
  // Verify webhook signature
  // Process order completion
  // Update user credits in database
  
  res.status(200).send('OK');
});
```