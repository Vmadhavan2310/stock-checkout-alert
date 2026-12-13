import { authenticate } from "app/shopify.server";
import { LoaderFunctionArgs } from "react-router";
import "../app.css";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

const activity = [
  { time: "2 min ago", text: "Low stock alert shown for “Hydrating Toner”" },
  { time: "6 min ago", text: "Upsell recommendation clicked for “Face Moisturizer”" },
  { time: "12 min ago", text: "Low stock alert shown for “Vitamin C Serum”" },
];

const recommendations = [
  { title: "Canvas tote bag", image: "https://cdn.shopify.com/static/sample-images/garnished.jpeg" },
  { title: "Sleeveless", image: "https://cdn.shopify.com/static/sample-images/bath.jpeg" },
];

export default function Index() {
  return (
    <s-page inlineSize="large">
      {/* ───── Banner ───── */}
      <section className="app-banner flex flex-col items-start justify-between gap-6 bg-[#12161c] px-4 pt-6 pb-20 text-white sm:px-8 sm:pt-8 sm:pb-24 md:flex-row md:items-end">
        <div className="app-banner__content flex min-w-0 flex-col gap-4 md:basis-2/3 lg:basis-1/2">
          <h6 className="w-max rounded-full bg-[#1f3a2e] p-2 text-xs font-semibold text-[#a3f0c4]">
            <span className="mr-[5px] inline-block h-[10px] w-[10px] animate-pulse rounded-full bg-[#a3f0c4]" />
            Live on your checkout
          </h6>
          <h1 className="font-['Space_Grotesk'] text-3xl font-bold text-white sm:text-4xl">
            Turn sold-out into <span className="text-[#a3f0c4]">sold</span>
          </h1>
          <p className="text-base font-normal sm:text-lg">
            Warn buyers about low stock, catch empty items before they pay, and
            recommend a replacement in one tap.
          </p>
        </div>
        <div className="app-banner__action flex md:w-auto md:justify-end">
          <button className="w-full rounded-md bg-[#a3f0c4] px-4 py-2 font-['Space_Grotesk'] text-lg font-medium text-[#0b2e20] md:w-max">
            Save Changes
          </button>
        </div>
      </section>

      <section className="relative -mt-12 grid grid-cols-1 items-start gap-6 px-3 pb-6 sm:px-6 lg:grid-cols-2">
        {/* ───── Settings column ───── */}
        <div className="min-w-0">
          <s-stack gap="large">
            {/* Stock alerts */}
            <s-section>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="font-['Space_Grotesk'] text-xl font-bold">Stock alerts</h2>
                  <h4>Warn buyers when items run low or out</h4>
                </div>
                <s-switch accessibilityLabel="Stock alerts" />
              </div>
              <div className="my-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <h4 className="mb-2">Low stock at or below</h4>
                  <s-number-field label="Low stock at or below" labelAccessibilityVisibility="exclusive" value="5" />
                </div>
                <div>
                  <h4 className="mb-2">Check stock every</h4>
                  <s-select label="Check stock every" labelAccessibilityVisibility="exclusive">
                    <s-option value="3">3 Seconds</s-option>
                    <s-option value="5">5 Seconds</s-option>
                    <s-option value="10">10 Seconds</s-option>
                  </s-select>
                </div>
              </div>
              <div className="mt-6 mb-2"><s-divider color="strong" /></div>
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h4>Show exact quantity</h4>
                  <h4>Display "Only 3 left" instead of a generic warning</h4>
                </div>
                <s-switch accessibilityLabel="Show exact quantity" />
              </div>
              <div className="mt-6 mb-2"><s-divider color="strong" /></div>
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h4>Let buyers remove sold-out items</h4>
                  <h4>Adds a one-tap Remove button</h4>
                </div>
                <s-switch accessibilityLabel="Let buyers remove sold-out items" />
              </div>
            </s-section>

            {/* Smart upsell */}
            <s-section>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="font-['Space_Grotesk'] text-xl font-bold">Smart upsell</h2>
                  <h4>Suggest alternatives when an item sells out</h4>
                </div>
                <s-switch accessibilityLabel="Smart upsell" />
              </div>
              <div className="my-2 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <h4 className="mb-2">Section title</h4>
                  <s-text-field label="Section title" labelAccessibilityVisibility="exclusive" value="You might also like" />
                </div>
                <div>
                  <h4 className="mb-2">Products shown</h4>
                  <s-select label="Products shown" labelAccessibilityVisibility="exclusive">
                    <s-option value="2">2</s-option>
                    <s-option value="4">4</s-option>
                    <s-option value="6">6</s-option>
                    <s-option value="8">8</s-option>
                  </s-select>
                </div>
              </div>
              <div className="mt-6 mb-2"><s-divider color="strong" /></div>
              <div className="my-2 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h4>Hide unavailable products</h4>
                  <h4>Never recommend something that is also sold out</h4>
                </div>
                <s-switch accessibilityLabel="Hide unavailable products" />
              </div>
              <div className="mt-6 mb-2"><s-divider color="strong" /></div>
              <div className="my-2 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h4>Remove a product once it's added</h4>
                  <h4>Keeps the slider fresh after each add</h4>
                </div>
                <s-switch accessibilityLabel="Remove a product once it's added" />
              </div>
            </s-section>

            {/* Recent activity */}
            <s-section>
              <div className="flex items-center justify-between gap-4 pb-4">
                <h2 className="font-['Space_Grotesk'] text-xl font-bold">Recent activity</h2>
                <s-link>View All</s-link>
              </div>
              <ul className="m-0 p-0 font-['Inter',sans-serif]">
                {activity.map((item, index) => {
                  const isLast = index === activity.length - 1;
                  return (
                    <li key={item.text} className="relative flex list-none items-center gap-3 py-[14px] pl-6 sm:gap-4">
                      <span className={`absolute left-0 top-1/2 z-[1] -mt-[6px] h-[12px] w-[12px] rounded-full ${isLast ? "bg-[#b9b4a6]" : "bg-[#0b7a55]"}`} />
                      {!isLast && (
                        <span className="absolute -bottom-[50%] left-[5px] top-1/2 w-[2px] bg-[#e4dfd1]" />
                      )}
                      <span className="w-[72px] flex-none text-xs text-[#5b6068]">{item.time}</span>
                      <span className="min-w-0 flex-1 text-xs font-medium text-[#12161c]">{item.text}</span>
                    </li>
                  );
                })}
              </ul>
            </s-section>
          </s-stack>
        </div>

        {/* ───── Preview column ───── */}
        <div className="min-w-0">
          <s-section>
            <div className="mx-auto w-full max-w-[460px] bg-[#e7e2d4] p-3 font-[raleway] text-[#111111] sm:p-6">
              <h6 className="w-max text-xs font-semibold">
                <span className="mr-[5px] inline-block h-[10px] w-[10px] rounded-full bg-[#1f3a2e]" />
                Live checkout preview
              </h6>
              <div className="my-4 flex flex-col gap-4">
                <div className="bg-white">
                  <s-box padding="base" borderRadius="base" borderStyle="solid">
                    <s-grid gridTemplateColumns="auto minmax(0, 1fr) auto" gap="base">
                      <s-thumbnail alt="Canvas tote bag" src="https://cdn.shopify.com/static/sample-images/garnished.jpeg" />
                      <s-stack>
                        <s-heading>Canvas tote bag</s-heading>
                        <s-text>Only 3 left in stock</s-text>
                      </s-stack>
                      <s-text>$32.00</s-text>
                    </s-grid>
                  </s-box>
                </div>
                <div className="bg-white">
                  <s-box padding="base" borderRadius="base" borderStyle="solid">
                    <s-grid gridTemplateColumns="auto minmax(0, 1fr) auto" gap="base">
                      <s-thumbnail alt="Teapot" src="https://cdn.shopify.com/static/sample-images/teapot.jpg" />
                      <s-stack>
                        <s-heading>Teapot</s-heading>
                        <s-stack direction="inline" gap="base" alignItems="center">
                          <s-text>Item out of stock</s-text>
                          <s-button variant="primary">Remove</s-button>
                        </s-stack>
                      </s-stack>
                      <s-text>$32.00</s-text>
                    </s-grid>
                  </s-box>
                </div>
              </div>
            </div>

            {/* Upsell preview */}
            <div className="mx-auto my-4 w-full max-w-[460px] bg-[#12161c] p-3 text-white sm:p-6">
              <h3 className="text-base font-bold text-white">You might also like</h3>
              <div className="mt-4 flex flex-col gap-4">
                {recommendations.map((product) => (
                  <div key={product.title} className="bg-[#1d232c]">
                    <s-box padding="base" borderRadius="base" borderStyle="solid">
                      <s-grid gridTemplateColumns="auto minmax(0, 1fr) auto" gap="base" alignItems="center">
                        <s-thumbnail alt={product.title} src={product.image} />
                        <h4 className="font-bold text-white">{product.title}</h4>
                        <button className="rounded-sm bg-[#a3f0c4] px-4 py-2 font-bold text-[#0b2e20]">Add</button>
                      </s-grid>
                    </s-box>
                  </div>
                ))}
              </div>
            </div>
          </s-section>
        </div>
      </section>
    </s-page>
  );
}