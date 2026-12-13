import { authenticate } from "app/shopify.server";
import { LoaderFunctionArgs } from "react-router";
import "../app.css";
import Banner from "../components/Banner";
import StockAlerts from "../components/StockAlerts";
import SmartUpsell from "../components/SmartUpsell";
import RecentActivity from "../components/RecentActivity";
import CheckoutPreview from "../components/CheckoutPreview";
import UpsellPreview from "../components/UpsellPreview";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export default function Index() {
  return (
    <s-page inlineSize="large">
      <Banner />
      <section className="relative -mt-12 grid grid-cols-1 items-start gap-6 px-3 pb-6 sm:px-6 lg:grid-cols-2">
        <div className="min-w-0">
          <s-stack gap="large">
            <StockAlerts />
            <SmartUpsell />
            <RecentActivity />
          </s-stack>
        </div>
        <div className="min-w-0">
          <s-section>
            <CheckoutPreview />
            <UpsellPreview />
          </s-section>
        </div>
      </section>
    </s-page>
  );
}