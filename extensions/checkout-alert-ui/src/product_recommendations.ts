export async function fetchProductRecommendations(query: any, productList: any) {
try {
  const resp = await query(
    `
          query Recommendations($productId: ID!) {
              productRecommendations(productId: $productId, intent: RELATED) {
                  id
                  title
                    images(first: 1) {
                        edges {
                            node {
                            url
                            }
                        }
                    }
                }
          }`,
        {
        variables: {
            productId: productList[0],
        },
        },
  );
  return resp?.data?.productRecommendations.slice(0, 4) ?? [];

}catch{
    return [];
}
}
