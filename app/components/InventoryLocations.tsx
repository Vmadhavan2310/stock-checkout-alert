import type { InventoryLocationProps } from "app/types";

export function InventoryLocation({
  locations,
  locationTotal,
}: InventoryLocationProps) {
  const additionalLocationsCount = Math.max(
    locationTotal - locations.length,
    0,
  );
  return (
    <div className="flex flex-col gap-2.5 pt-2">
      <div>
        <h3>Fulfillment locations</h3>
        <p className="text-xs text-[#616161]">
          Inventory is checked automatically by shipping profile and destination{" "}
        </p>
      </div>

      <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-200">
        {locations.map((location) => (
          <li key={location.id} className="flex items-center gap-3 px-3.5 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
              <svg
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-[18px] w-[18px] text-gray-900"
                aria-hidden="true"
              >
                <path d="M2 8l7-5 7 5v8H2zM7 16v-5h4v5" />
              </svg>
            </span>
            <span className="min-w-0 flex-1 truncate text-gray-900">
              {location.name}
            </span>
            <span className={`flex items-center gap-1.5 text-xs  ${location.fulfillsOnlineOrders ? "text-emerald-800" : "text-[#5b6068]"}`}>
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${location.fulfillsOnlineOrders ? "bg-emerald-600 " : "bg-[#5b6068]"}`}
              />
              {location.fulfillsOnlineOrders ? "Online orders" : "No fulfillment"}
            </span>
          </li>
        ))}
        {locations.length === 0 && (
          <li className="px-3.5 py-3 text-sm text-amber-700">
            No locations fulfill online orders yet.
          </li>
        )}
      </ul>
      {additionalLocationsCount > 0 && <s-text>+{additionalLocationsCount} more locations</s-text>}
      <p className="text-sm text-gray-500 underline">
        <s-link href="shopify:admin/settings/locations" target="_blank">
          Manage locations in Shopify Settings
        </s-link>
      </p>
    </div>
  );
}
