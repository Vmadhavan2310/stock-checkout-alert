type DeliveryGroups = typeof shopify.deliveryGroups.value;

export type SelectedDelivery = {
  /** Checkout exposes no shipping option ID, only the name shown to buyers */
  optionName?: string;
  type?: string;
};

/** The delivery option chosen for this cart line: a cart can ship in groups. */
export function getSelectedDelivery(
  groups: DeliveryGroups | undefined,
  lineId: string,
): SelectedDelivery {
  for (const group of groups ?? []) {
    const handle = group.selectedDeliveryOption?.handle;
    if (!handle || !group.targetedCartLines.some(({ id }) => id === lineId)) {
      continue;
    }

    const option = group.deliveryOptions.find((o) => o.handle === handle);
    if (option) return { optionName: option.title, type: option.type };
  }
  return {};
}
