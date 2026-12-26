import type { LoaderFunctionArgs } from "react-router";
import { redirect } from "react-router";

import styles from "./styles.module.css";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);

  if (url.searchParams.get("shop")) {
    // Keep every param: Shopify auth needs host, embedded and id_token too
    throw redirect(`/app?${url.searchParams.toString()}`);
  }

  return null;
};

export default function App() {
  return (
    <main className={styles.index}>
      <section className={styles.content}>
        <h1 className={styles.heading}>Tarchon Checkout Stock Alerts</h1>
        <p className={styles.text}>
          Help shoppers make informed purchase decisions at checkout and
          surface relevant alternatives when inventory is low or unavailable.
        </p>
        <ul className={styles.list} aria-label="App features">
          <li>
            <strong>Stock alerts</strong>
            <span>
              Show low-stock and out-of-stock notices on cart items using your
              Shopify inventory.
            </span>
          </li>
          <li>
            <strong>Smart upsells</strong>
            <span>
              Suggest related, complementary, or manually selected products
              while customers are checking out.
            </span>
          </li>
          <li>
            <strong>Merchant controls</strong>
            <span>
              Configure inventory thresholds, alert messages, checkout layouts,
              and product recommendations from Shopify Admin.
            </span>
          </li>
        </ul>
      </section>
    </main>
  );
}