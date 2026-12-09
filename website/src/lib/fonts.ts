import { Archivo, JetBrains_Mono, Public_Sans } from "next/font/google";

// Display: Archivo with its width axis (headings set semi-expanded, like site signage).
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
// Body: Public Sans, plain and very readable.
const publicSans = Public_Sans({ variable: "--font-public-sans", subsets: ["latin"] });
// Numbers and references only (booking dates, times).
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "500"] });

export const fontVariables = `${archivo.variable} ${publicSans.variable} ${jetbrains.variable}`;
