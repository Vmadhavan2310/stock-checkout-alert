import ToggleRow from "./ToggleRow";

export default function SmartUpsell() {
  return (
    <s-section>
      <ToggleRow heading title="Smart upsell" description="Suggest alternatives when an item sells out" />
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
      <div className="my-2"><ToggleRow title={'Hide unavailable products'} description={'Never recommend something that is also sold out'} /></div>
      <div className="mt-6 mb-2"><s-divider color="strong" /></div>
      <div className="my-2"><ToggleRow title={"Remove a product once it's added"} description={'Keeps the slider fresh after each add'} /></div>
    </s-section>
  );
}