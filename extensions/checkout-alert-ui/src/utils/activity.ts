/**
 * Calls back when the buyer changes something in checkout. This is the only
 * activity an extension can see: it runs in a worker, without access to
 * scrolling, typing or tab visibility. Returns an unsubscribe function.
 */
export function onCheckoutActivity(callback: () => void): () => void {
  const unsubscribes = [
    shopify.lines.subscribe(callback),
    shopify.deliveryGroups.subscribe(callback),
    shopify.localization.country.subscribe(callback),
    shopify.discountCodes.subscribe(callback),
    shopify.selectedPaymentOptions.subscribe(callback),
    shopify.buyerJourney.activeStep.subscribe(callback),
  ];
  return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
}
