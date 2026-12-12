import type { Lab } from "@/lib/labs/schema";
import { LABS_D1 } from "./lab-d1";
import { LABS_D2 } from "./lab-d2";
import { LABS_D3 } from "./lab-d3";
import { LABS_D4 } from "./lab-d4";
import { LABS_D5 } from "./lab-d5";

/** Every lab, in id order. */
export const LABS: Lab[] = [...LABS_D1, ...LABS_D2, ...LABS_D3, ...LABS_D4, ...LABS_D5];
