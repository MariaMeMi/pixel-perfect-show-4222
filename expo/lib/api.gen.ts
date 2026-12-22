// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface CheckProductInput {
  barcode?: string;
  image?: string;
  skinType?: "oily" | "dry" | "combination" | "normal" | "sensitive";
}
export interface CheckProductOutput {
  productName: string;
  brand: string;
  summary: string;
  total: number;
  flaggedCount: number;
  ingredients: {
    name: string;
    flag: "none" | "moderate" | "high" | "__unknown__";
    reason: string;
  }[];
  source: "barcode" | "label" | "__unknown__";
}
export function checkProduct(input: CheckProductInput = {}): Promise<CheckProductOutput> {
  return api.post<CheckProductOutput>(`/api/public/product-check`, input).then((data) => _knownEnums(data, {"props":{"ingredients":{"items":{"props":{"flag":{"enum":["none","moderate","high"]}}}},"source":{"enum":["barcode","label"]}}}) as CheckProductOutput);
}

export interface DeleteAccountOutput {
  ok: boolean;
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`);
}

export interface ScanSkinInput {
  consent: true;
  image: string;
  skinType?: "oily" | "dry" | "combination" | "normal" | "sensitive";
  /**
   * @maxItems 6
   */
  goals?: ("hydration" | "glow" | "evenTone" | "calm" | "breakouts" | "firmness")[];
}
export interface ScanSkinOutput {
  score: number;
  summary: string;
  areas: {
    key: string;
    label: string;
    score: number;
    note: string;
  }[];
  tips: string[];
}
export function scanSkin(input: ScanSkinInput): Promise<ScanSkinOutput> {
  return api.post<ScanSkinOutput>(`/api/public/skin-scan`, input);
}

export interface SearchLibraryProductsInput {
  q?: string;
  offset?: number;
}
export interface SearchLibraryProductsOutput {
  products: {
    id: string;
    name: string;
    brand: string;
    type: "cleanser" | "toner" | "serum" | "treatment" | "moisturiser" | "spf" | "oil" | "__unknown__";
    checked: boolean;
  }[];
  nextOffset: number | null;
}
export function searchLibraryProducts(input: SearchLibraryProductsInput = {}): Promise<SearchLibraryProductsOutput> {
  return api.get<SearchLibraryProductsOutput>(`/api/public/catalog-products` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"products":{"items":{"props":{"type":{"enum":["cleanser","toner","serum","treatment","moisturiser","spf","oil"]}}}}}}) as SearchLibraryProductsOutput);
}

export interface SuggestRoutineInput {
  skinType: "oily" | "dry" | "combination" | "normal" | "sensitive";
  /**
   * @maxItems 6
   */
  goals: ("hydration" | "glow" | "evenTone" | "calm" | "breakouts" | "firmness")[];
  budget: "under25" | "under50" | "under100" | "any";
}
export interface SuggestRoutineOutput {
  morning: {
    id: string;
    name: string;
    brand: string;
    type: "cleanser" | "toner" | "serum" | "treatment" | "moisturiser" | "spf" | "oil" | "__unknown__";
    checked: boolean;
  }[];
  evening: {
    id: string;
    name: string;
    brand: string;
    type: "cleanser" | "toner" | "serum" | "treatment" | "moisturiser" | "spf" | "oil" | "__unknown__";
    checked: boolean;
  }[];
}
export function suggestRoutine(input: SuggestRoutineInput): Promise<SuggestRoutineOutput> {
  return api.get<SuggestRoutineOutput>(`/api/public/routine-suggestion` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"morning":{"items":{"props":{"type":{"enum":["cleanser","toner","serum","treatment","moisturiser","spf","oil"]}}}},"evening":{"items":{"props":{"type":{"enum":["cleanser","toner","serum","treatment","moisturiser","spf","oil"]}}}}}}) as SuggestRoutineOutput);
}
