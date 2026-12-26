const faqs = [
  // About the app
  {
    question: "What does Tarchon Checkout Stock Alerts do?",
    answer:
      "It warns buyers in checkout when an item is low in stock or sold out, and can suggest replacement products for sold-out items.",
  },
  {
    question: "Which stores can use it?",
    answer: "Shopify Plus stores.",
  },
  {
    question: "Where does it appear?",
    answer: "In checkout. It does not work in the cart drawer.",
  },

  // Stock detection
  {
    question: "Does the buyer need to refresh the page?",
    answer: "No. The sold-out product is picked up automatically.",
  },
  {
    question: "What does the status badge in the app mean?",
    answer:
      "\"Not tracking yet\" means the app block hasn't been added under the cart line items in checkout. \"Paused\" means the block is added but stock alerts are turned off. \"Live on your checkout\" means the block is added and stock alerts are on.",
  },
  {
    question: "How do low-stock alerts work?",
    answer:
      "When an item's stock is at or below your threshold, buyers see a low-stock message under that item in checkout. In the stock alerts settings you can set the threshold (1 to 100), edit the message, and choose whether to show the exact quantity.",
  },
  {
    question: "How does the app check inventory quantity?",
    answer:
      "It depends on your store's shipping setup. If your store uses market-driven shipping, stock is tracked based on your markets. If it doesn't yet, the app uses your delivery profiles.",
  },
  {
    question: "Will the delivery profile method keep working?",
    answer:
      "It is a temporary path. Shopify has deprecated delivery profiles for merchant-managed shipping and plans to move all stores to market-driven shipping by July 2027. The date may change.",
  },
  {
    question: "Do I need to choose the method myself?",
    answer: "No. The app detects which setup your store uses.",
  },

  // Replacement suggestions
  {
    question: "What can be suggested as a replacement?",
    answer:
      "Related products, complementary products, or products you choose manually.",
  },
  {
    question: "Can I choose the replacement products myself?",
    answer: "Yes. Use manual product selection in the smart upsell settings.",
  },
  {
    question: "Why isn't another size or color of the same product suggested?",
    answer:
      "A buyer who picked a specific size may not be able to switch, so the app suggests different products instead.",
  },

  // Setup and settings
  {
    question: "What can I configure?",
    answer: "Stock alerts, smart upsell and layout options.",
  },
  {
    question: "Can I see how it looks before buyers do?",
    answer: "Yes. The app has a checkout preview.",
  },
  {
    question: "Where can I see what the app has been doing?",
    answer: "Check the recent activity section in the app.",
  },
  {
    question: "How do I add it to my checkout?",
    answer:
      "In Shopify admin, go to Settings > Checkout and open the checkout editor. Add the app block under the cart line items; this one is required and activates the app. To suggest replacement products too, add the second block below the order summary totals. Then save, and turn on stock alerts in the app.",
  },
  {
    question: "Do I need both blocks?",
    answer:
      "No. Only the block under the cart line items is required; it activates the app and shows stock alerts. Add the second block if you also want to suggest replacement products.",
  },
  {
    question: "What do the two app blocks do?",
    answer:
      "The block under the cart line items activates the app and shows low-stock and sold-out alerts. The block below the order summary is optional and shows replacement products.",
  },
  {
    question: "What does the second block do?",
    answer:
      "It handles upselling. It lists related, complementary or manually chosen products as replacements for the sold-out product.",
  },
  {
    question: "Why don't I see the second block in checkout?",
    answer:
      "By default it only appears when an item in checkout is sold out. If you use manually chosen products, you can set \"When to show\" to \"Always\". It also stays hidden if smart upsell is turned off or there are no products to suggest.",
  },

  // Troubleshooting
  {
    question: "The alert isn't showing. What should I check?",
    answer:
      "1) Your store is on Shopify Plus. 2) The app block is added under the cart line items and saved in the checkout editor. 3) The status badge says \"Live on your checkout\". 4) The product is sold out, or at or below your low-stock threshold. 5) Shopify tracks the product's inventory, and it isn't set to continue selling when out of stock.",
  },
  {
    question: "The status says \"Not tracking yet\". What now?",
    answer:
      "In Shopify admin, go to Settings > Checkout, open the checkout editor, add the app block under the cart line items, and save. Then return to the app; the badge updates.",
  },
  {
    question: "The status says \"Paused\". What now?",
    answer:
      "Open the app, turn on stock alerts, and save.",
  },
  {
    question:
      "Does the app detect stock changes without the buyer refreshing the page?",
    answer:
      "Yes. The app tracks inventory automatically and updates the live stock status, with no page refresh or action needed from the buyer.",
  },
  {
    question: "How does automatic stock detection work?",
    answer:
      "When your inventory changes, Shopify notifies the app. The app rechecks stock for that product, based on your markets or delivery profiles. If an item in a buyer's checkout is sold out, the app shows an alert without a page refresh. If smart upsell is on and the second block is added, it also suggests replacements.",
  },
  // Support
  {
    question: "Who develops the app?",
    answer: "Tarchon Ecommerce (Tarchon).",
  },
  {
    question: "How do I contact support?",
    answer: "Email support@tarchon.app.",
  },
  {
    question: "Where can I find out more?",
    answer: "Visit tarchon.app.",
  },
  {
    question: "What should I include in a support email?",
    answer:
      "Your store's .myshopify.com address, what you expected, what happened, and a screenshot if you can.",
  },
];

export default faqs;
