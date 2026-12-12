import { authenticate } from "app/shopify.server";
import { LoaderFunctionArgs } from "react-router";
import "../app.css";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export default function Index() {
  return (
    <>
      <s-page inlineSize="large">
        <section className="app-banner flex flex-col justify-between bg-[#12161c] text-white px-8 pt-8 pb-24 items-start gap-4 md:flex-row md:items-end">
          <div className="app-banner__content flex flex-col gap-4 basis-1/2">
            <h6 className="text-[#a3f0c4] bg-[#1f3a2e] rounded-full w-auto p-2 font-semibold w-max text-xs">
              <span className="inline-block h-[10px] w-[10px] rounded-[5px] mr-[5px] bg-[#a3f0c4] animate-pulse" />
              Live on your checkout
            </h6>
            <h1 className="text-4xl text-white font-['Space Grotesk'] font-bold">
              Turn sold-out into <span className="text-[#a3f0c4]">sold</span>
            </h1>
            <p className="text-lg font-normal">
              {" "}
              Warn buyers about low stock, catch empty items before they pay,
              and recommend a replacement in one tap.
            </p>
          </div>
          <div className="app-banner__action basis-1/2 flex justify-end items-end">
            <button className="bg-[#a3f0c4] text-[#0b2e20] px-4 py-2 font-['Space Grotesk'] max-content font-medium rounded-md text-lg">
              Save Changes
            </button>
          </div>
        </section>
        <section className="relative bottom-[3rem]">
          <s-grid
            gridTemplateColumns="minmax(0, 1fr) minmax(0, 1fr)"
            gap="large-500"
            paddingBlock="base"
            paddingInline="large-500"
          >
            <s-stack gap="large">
              <s-section>
                <div className="flex justify-between">
                  <div className="flex flex-col">
                    <h2 className="text-xl font-bold font-['Space Grotesk']">
                      Stock alerts
                    </h2>
                    <h4>Warn buyers when items run low or out</h4>
                  </div>
                  <div>
                    <s-switch />
                  </div>
                </div>
                <div className="flex gap-4 my-4">
                  <div className="basis-1/2">
                    <h4 className="mb-2">Low stock at or below</h4>
                    <s-number-field value="5" />
                  </div>
                  <div className="basis-1/2">
                    <h4 className="mb-2">Check stock every</h4>
                    <s-select>
                      <s-option>3 Seconds</s-option>
                      <s-option>5 Seconds</s-option>
                      <s-option>10 Seconds</s-option>
                    </s-select>
                  </div>
                </div>
                <div className="mt-6 mb-2">
                  <s-divider color="strong"></s-divider>
                </div>
                <div className="flex justify-between">
                  <div>
                    <h4>Show exact quantity</h4>
                    <h4>Display "Only 3 left" instead of a generic warning</h4>
                  </div>
                  <s-switch />
                </div>
                <div className="mt-6 mb-2">
                  <s-divider color="strong"></s-divider>
                </div>{" "}
                <div className="flex justify-between">
                  <div>
                    <h4>Let buyers remove sold-out items</h4>
                    <h4>Adds a one-tap Remove button</h4>
                  </div>
                  <s-switch />
                </div>
              </s-section>
              <s-section>
                <div className="flex justify-between">
                  <div className="flex flex-col">
                    <h2 className="text-xl font-bold font-['Space Grotesk']">
                      Smart upsell
                    </h2>
                    <h4>Suggest alternatives when an item sells out</h4>
                  </div>
                  <div>
                    <s-switch />
                  </div>
                </div>
                <div className="flex gap-4 my-4 justify-between">
                  <div className="basis-2/3">
                    <h4 className="mb-2">Section title</h4>
                    <s-text-field value="You might also like" />
                  </div>
                  <div className="basis-1/3">
                    <h4 className="mb-2">Products shown</h4>
                    <s-select>
                      <s-option>2</s-option>
                      <s-option>4</s-option>
                      <s-option>6</s-option>
                      <s-option>8</s-option>
                    </s-select>
                  </div>
                </div>
                <div className="mt-6 mb-2">
                  <s-divider color="strong"></s-divider>
                </div>{" "}
                <div className="flex justify-between my-2">
                  <div>
                    <h4>Hide unavailable products</h4>
                    <h4>Never recommend something that is also sold out</h4>
                  </div>
                  <s-switch />
                </div>
                <div className="mt-6 mb-2">
                  <s-divider color="strong"></s-divider>
                </div>{" "}
                <div className="flex justify-between my-2">
                  <div>
                    <h4>Remove a product once it's added</h4>
                    <h4>Keeps the slider fresh after each add</h4>
                  </div>
                  <s-switch />
                </div>
              </s-section>
              <s-section>
                <s-stack
                  direction="inline"
                  justifyContent="space-between"
                  paddingBlockEnd="base"
                >
                  <h2 className="text-xl font-bold font-['Space Grotesk']">
                    Recent activity
                  </h2>
                  <s-link>View All</s-link>
                </s-stack>
                <ul className="m-0 p-0 font-['Inter',sans-serif]">
                  <li className="relative flex items-center gap-4 py-[14px] pl-6 pr-0 list-none">
                    <span className="absolute left-0 top-1/2 -mt-[6px] h-[12px] w-[12px] rounded-full bg-[rgb(11,122,85)] z-[1]"></span>
                    <span className="absolute left-[5px] top-[20px] -bottom-[24px] w-[2px] bg-[rgb(228,223,209)]"></span>
                    <span className="w-[72px] flex-none text-xs font-normal text-[rgb(91,96,104)]">
                      2 min ago
                    </span>
                    <span className="flex-1 text-xs font-medium text-[rgb(18,22,28)]">
                      Low stock alert shown for “Hydrating Toner”
                    </span>
                  </li>

                  <li className="relative flex items-center gap-4 py-[14px] pl-6 pr-0 list-none">
                    <span className="absolute left-0 top-1/2 -mt-[6px] h-[12px] w-[12px] rounded-full bg-[rgb(11,122,85)] z-[1]"></span>
                    <span className="absolute left-[5px] top-[20px] -bottom-[24px] w-[2px] bg-[rgb(228,223,209)]"></span>
                    <span className="w-[72px] flex-none text-xs font-normal text-[rgb(91,96,104)]">
                      6 min ago
                    </span>
                    <span className="flex-1 text-xs font-medium text-[rgb(18,22,28)]">
                      Upsell recommendation clicked for “Face Moisturizer”
                    </span>
                  </li>
                  <li className="relative flex items-center gap-4 py-[14px] pl-6 pr-0 list-none">
                    <span className="absolute left-0 top-1/2 -mt-[6px] h-[12px] w-[12px] rounded-full bg-[rgb(185,180,166)] z-[1]"></span>
                    <span className="w-[72px] flex-none text-xs font-normal text-[rgb(91,96,104)]">
                      12 min ago
                    </span>
                    <span className="flex-1 text-xs font-medium text-[rgb(18,22,28)]">
                      Low stock alert shown for “Vitamin C Serum”
                    </span>
                  </li>
                </ul>
              </s-section>
            </s-stack>
            <s-section>
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Nobis
              recusandae modi doloremque officiis fuga. Repellendus magnam nemo
            </s-section>
          </s-grid>
        </section>
      </s-page>
    </>
  );
}
