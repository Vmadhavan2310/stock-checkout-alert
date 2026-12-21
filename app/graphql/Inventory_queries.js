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
        products(first: 5 ) {
            nodes {
                id
                title
                priceRangeV2 {
                    minVariantPrice {
                        amount
                    }
                }
                featuredMedia {
                    preview {
                        image {
                            url(transform: {maxWidth: 400})
                            altText
                        }
                    }
                }
                variants(first: 1) {
                    nodes {
                        id
                        price
                        title
                    }
                }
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


export const GETSHOPLOCATIONANDVARIANTDETAILS = `
    query getShopLocationAndVariantDetails($inventory_item_id: ID!, $location_id: ID!) {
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
        location(id: $location_id) {
            id
            name
        }
        inventoryItem(id: $inventory_item_id) {
            variant {
                id
                title
                inventoryPolicy
                product {
                    id
                    title
                }
                deliveryProfile {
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
                inventoryItem {
                    id
                    tracked
                    inventoryLevels(first: 100) {
                        nodes {
                            location {
                                id
                            }
                            quantities(names: ["available"]) {
                                name
                                quantity
                            }
                        }
                    }
                }
            }
        }
    }
`;


export const VARIANTPROFILESTOCK = `
    query VariantProfileStock($variantId: ID!) {
        shop {
            id
        }
        productVariant(id: $variantId) {
            id
            inventoryPolicy
               product {
                id
            }
            deliveryProfile {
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
                            pageInfo {
                                hasNextPage
                                endCursor
                            }
                        }
                    }
                }
            }
            inventoryItem {
                id
                tracked
                inventoryLevels(first: 100) {
                    nodes {
                        location {
                            id
                        }
                        quantities(names: ["available"]) {
                                name
                                quantity
                            }
                        }
                        pageInfo {
                            hasNextPage
                            endCursor
                        }
                    }
                }
        }
    }
`;

const test = `

query VariantShipping($variantId: ID!) {
  productVariant(id: $variantId) {
    id
    inventoryItem {
      id
      tracked
      inventoryLevels(first: 100) {
        nodes {
          location {
            id
            name
            isActive
            fulfillsOnlineOrders
          }
          quantities(names: ["available"]) {
            name
            quantity
          }
        }
      }
    }

    product {
      id
      collections(first: 50) {
        nodes {
          id
          title
        }
      }
    }
  }
}`