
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

export const LOCATIONFETCH = `
    query ShippingLocations {
        deliveryProfiles(first: 50) {
            nodes {
                id
                name
                profileLocationGroups {
                    locationGroup {
                        locations(first: 100) {
                            nodes {
                            id
                            name
                            isActive
                            fulfillsOnlineOrders
                            }
                        }
                    }
                }
            }
        }
        shop {
            id
            name
            currencyCode
            metafield(namespace: "$app", key: "checkout_config") {
                namespace
                key
                jsonValue
            }
        }
    }
`;

export const SETCONFIGMETAFIELD = `
    mutation SaveCheckoutConfig($ownerId: ID!, $value: String!) {
        metafieldsSet(
            metafields: [{
                ownerId: $ownerId
                key: "checkout_config"
                type: "json"
                value: $value
            }]
        ) {
            metafields {
                id
                jsonValue
            }
            userErrors {
                field
                message
                code
            }
        }
    }
`;