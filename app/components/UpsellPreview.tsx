const recommendations = [
  { title: "Canvas tote bag", image: "https://cdn.shopify.com/static/sample-images/garnished.jpeg" },
  { title: "Sleeveless", image: "https://cdn.shopify.com/static/sample-images/bath.jpeg" },
];

export default function UpsellPreview() {
  return (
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
  );
}