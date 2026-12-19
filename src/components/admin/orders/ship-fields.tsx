interface ShipFieldsProps {
  carrier: string;
  trackingNumber: string;
  onCarrier: (value: string) => void;
  onTrackingNumber: (value: string) => void;
}

const INPUT =
  'min-h-11 w-full rounded-lg border-[1.5px] border-ink/30 bg-white px-3 text-base placeholder:text-muted focus:border-ink focus-visible:outline-none';

/** The two optional free-text fields of the ship dialog (there is no carrier integration). */
export function ShipFields({
  carrier,
  trackingNumber,
  onCarrier,
  onTrackingNumber,
}: ShipFieldsProps) {
  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="ship-carrier" className="text-sm font-bold">
          Transporteur <span className="font-normal text-muted">(facultatif)</span>
        </label>
        <input
          id="ship-carrier"
          value={carrier}
          maxLength={60}
          placeholder="Colissimo"
          onChange={(event) => onCarrier(event.target.value)}
          className={INPUT}
        />
        <p className="text-right text-[13px] text-muted">{carrier.length} / 60</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="ship-track" className="text-sm font-bold">
          N° de suivi <span className="font-normal text-muted">(facultatif)</span>
        </label>
        <input
          id="ship-track"
          value={trackingNumber}
          maxLength={100}
          placeholder="6A12345678901"
          onChange={(event) => onTrackingNumber(event.target.value)}
          className={INPUT}
        />
        <p className="text-right text-[13px] text-muted">{trackingNumber.length} / 100</p>
      </div>
    </div>
  );
}
