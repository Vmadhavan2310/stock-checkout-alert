import faqs from "../utils/faq"

export default async function extension() {
  shopify.tools.register('searchFaqs', () => {
    return {
      FAQ: faqs
    }
  })
}
