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
                    variants(first: 1) {
                        edges {
                            node {
                                id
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
  console.log(resp)
  return resp?.data?.productRecommendations.slice(0, 4) ?? [];

}catch{
    return [];
}
}
