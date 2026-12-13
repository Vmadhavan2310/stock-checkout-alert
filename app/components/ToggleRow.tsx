type ToggleRowProps = {
  title: string;
  description: string;
  heading?: boolean;
};

export default function ToggleRow({ title, description, heading }: ToggleRowProps) {
  return (
    <div className={`flex justify-between gap-4 ${heading ? "items-start" : "items-center"}`}>
      <div className="min-w-0">
        {heading ? (
          <h2 className="font-['Space_Grotesk'] text-xl font-bold">{title}</h2>
        ) : (
          <h4>{title}</h4>
        )}
        <h4>{description}</h4>
      </div>
      <s-switch accessibilityLabel={title} />
    </div>
  );
}