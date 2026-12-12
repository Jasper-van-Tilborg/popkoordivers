// De pijl voor knoppen en links ("Meer over ons →"). Schaalt mee met de
// tekstgrootte en neemt de tekstkleur over; bij hover op de link of knop
// schuift hij een stukje op (zie .pijl in globals.css).
// Zet er in de tekst een spatie voor: `Meer over ons <Pijl />`.

type Richting = "rechts" | "links" | "schuin";

const vorm: Record<Richting, string> = {
  rechts: "M3 12h17.5M14.5 6l6 6-6 6",
  links:  "M21 12H3.5M9.5 6l-6 6 6 6",
  schuin: "M5.5 18.5 18.5 5.5M8.5 5.5h10v10",
};

export default function Pijl({ richting = "rechts", stil, className }: {
  richting?: Richting;
  /** Niet meebewegen bij hover, bijv. als de houder zelf al beweegt */
  stil?: boolean;
  className?: string;
}) {
  return (
    <svg
      className={`pijl pijl--${richting}${stil ? " pijl--stil" : ""}${className ? ` ${className}` : ""}`}
      width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9}
      strokeLinecap="butt" strokeLinejoin="miter" aria-hidden="true" focusable="false"
    >
      <path d={vorm[richting]} />
    </svg>
  );
}
