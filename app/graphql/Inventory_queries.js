export const SHOPID = `
    query CurrentShopId {
        shop {
            id
        }
    }
`;

export const FETCHMARKETSHIPPING = `
    query FetchMarketShipping {
        shop {
            id
            features {
                marketDrivenShipping
            }
        }
    }
`

export const LOCATIONFETCH = `
    query ShippingLocations {
        locations(first: 5) {
            nodes {
                name
                id
                fulfillsOnlineOrders
            }
        }
        locationsCount {
            count
        }
        shop {
            id
            name
            currencyCode
            plan {
                publicDisplayName
                partnerDevelopment
                shopifyPlus
            }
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
            metafield(namespace: "$app", key: "checkout_config") {
                jsonValue
            }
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



//Market Driven Queries

export const INVENTOYCONTEXT = `
    query InventoryContext($id: ID!, $after: String) {
        shop {
            id
            metafield(namespace: "$app", key: "checkout_config") {
                jsonValue
            }
        }
        inventoryItem(id: $id) {
            id
            tracked
            variants(first: 10) {
                nodes {
                    id
                    inventoryPolicy
                    product {
                        id
                        collections(first: 250) {
                            nodes {
                                id
                            }
                            pageInfo {
                                hasNextPage
                            }
                        }
                    }
                }
                pageInfo {
                    hasNextPage
                }
            }
            inventoryLevels(first: 100, after: $after) {
                nodes {
                    location {
                        id
                        isActive
                        fulfillsOnlineOrders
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
`;

export const MARKETCONTEXT = `
    query MarketRegions($after: String) {
        markets(first: 20, after: $after) {
            nodes {
                id
                name
                status
                type
                conditions {
                    regionsCondition {
                        applicationLevel
                        regions(first: 250) {
                            nodes {
                                id
                                ... on MarketRegionCountry {
                                    code
                                }
                            }
                            pageInfo {
                                hasNextPage
                            }
                        }
                    }
                }
            }
            pageInfo {
                hasNextPage
                endCursor
            }
        }
    }
`;

// Rate groups are read one by one: merging them (includedCollections /
// includedLocations) would lose which collection ships from which location.
const RATEGROUPCONDITIONS = `
    conditions {
        collections(first: 50) {
            nodes {
                id
            }
            pageInfo {
                hasNextPage
            }
        }
        originLocations(first: 50) {
            nodes {
                id
            }
            pageInfo {
                hasNextPage
            }
        }
    }
`;

const RATEGROUPS = `
    rateGroups(first: 10) {
        nodes {
            ${RATEGROUPCONDITIONS}
        }
        pageInfo {
            hasNextPage
        }
    }
`;

export const MARKETSHIPPINGOPTIONS = `
    query MarketShippingOptions($id: ID!, $after: String) {
        market(id: $id) {
            id
            delivery {
                shipping {
                    isEnabled
                    optionDefinitions(first: 10, after: $after, active: true) {
                        nodes {
                            __typename
                            id
                            isActive
                            ... on DeliveryFlatRateOptionDefinition {
                                name
                                ${RATEGROUPS}
                            }
                            ... on DeliveryValueBasedOptionDefinition {
                                name
                                ${RATEGROUPS}
                            }
                            ... on DeliveryWeightBasedOptionDefinition {
                                name
                                ${RATEGROUPS}
                            }
                            ... on DeliveryCarrierCalculatedOptionDefinition {
                                rateGroups(first: 10) {
                                    nodes {
                                        carrierService {
                                            name
                                        }
                                        ${RATEGROUPCONDITIONS}
                                    }
                                    pageInfo {
                                        hasNextPage
                                    }
                                }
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
    }
`;

export const VARIANTSYNCSTATE = `
    query VariantSyncState($variantId: ID!) {
        shop {
            id
            metafield(namespace: "$app", key: "checkout_config") {
                jsonValue
            }
        }
        productVariant(id: $variantId) {
            inventoryPolicy
            inventoryItem {
                id
                tracked
            }
        }
    }
`;
