import { arabicOn } from './Bi'
const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const arabicDigits = (n: number) => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d])
/** Antique-atlas plate caption: "PLATE IV · لوحة ٤" */
export default function PlateLabel({ n }: { n: number }) {
  return <p aria-hidden className="mb-1 flex items-center justify-center gap-2 text-[.68rem] uppercase tracking-[.32em] text-lilacDeep"><span className="h-px w-6 bg-gold/60" />Plate {roman[n - 1]}{arabicOn() && <> · <span lang="ar" className="ar tracking-normal">لوحة {arabicDigits(n)}</span></>}<span className="h-px w-6 bg-gold/60" /></p>
}
