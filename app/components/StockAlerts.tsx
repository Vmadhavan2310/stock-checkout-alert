import ToggleRow from "./ToggleRow";
export default function StockAlerts() {
  return (
    <s-section>
      <ToggleRow heading title="Stock alerts" description="Warn buyers when items run low or out" icon="https://ik.imagekit.io/hs4gfzmpd/icons/stock-alert-bell.png"/>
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
      <ToggleRow title={'Show exact quantity'} description={'Display "Only 3 left" instead of a generic warning'} />
      <div className="mt-6 mb-2"><s-divider color="strong" /></div>
      <ToggleRow title={'Let buyers remove sold-out items'} description={'Adds a one-tap Remove button'} />
    </s-section>
  );
}