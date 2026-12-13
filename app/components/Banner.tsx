export default function Banner() {
  return (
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
  );
}