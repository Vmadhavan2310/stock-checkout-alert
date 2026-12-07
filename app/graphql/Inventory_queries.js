
export const FETCHVARIANT = `
    query fetchVariantDetails($inventory_item_id: ID!, $location_id: ID!) {
        inventoryItem(id: $inventory_item_id) {
            variant {
                id
                title
            product {
                id
                title
                }
            }
        }
        location(id: $location_id) {
            id
            name
        }
    }
`;