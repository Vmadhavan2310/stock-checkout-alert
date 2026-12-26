import '@shopify/ui-extensions';

//@ts-ignore
declare module './src/index.js' {
  interface SearchFaqsInput {
    [k: string]: unknown;
  }

  interface SearchFaqsOutput {
    /**
     * All FAQs for the app
     */
    FAQ: {
      /**
       * The merchant question
       */
      question: string;
      /**
       * The approved answer
       */
      answer: string;
      [k: string]: unknown;
    }[];
    [k: string]: unknown;
  }

  interface ShopifyTools {
    /**
     * Get the frequently asked questions and answers about the Tarchon Checkout Stock Alerts app: what it does, low-stock and sold-out alerts, inventory checks, replacement suggestions, setup, settings, status badge, troubleshooting and support. Returns every FAQ; takes no input.
     */
    register(
      name: 'searchFaqs',
      handler: (
        input: SearchFaqsInput,
      ) => SearchFaqsOutput | Promise<SearchFaqsOutput>,
    ): () => void;
  }

  const shopify: import('@shopify/ui-extensions/admin').WithGeneratedTools<
    import('@shopify/ui-extensions/admin.app.tools.data').Api,
    ShopifyTools
  >;
  const globalThis: { shopify: typeof shopify };
}

//@ts-ignore
declare module './utils/faq.ts' {
  const shopify: import('@shopify/ui-extensions/admin.app.tools.data').Api;
  const globalThis: { shopify: typeof shopify };
}
