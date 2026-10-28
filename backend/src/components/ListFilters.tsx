import type { Option } from "@edutech/shared/types";
import { Input, Select, buttonClass } from "@edutech/shared/ui";
import Link from "next/link";

/** GET filter bar reused by every list page of the panel (works without JavaScript). */
export function ListFilters({ basePath, statuses, current, search }: { basePath: string; statuses?: Option[]; current: Record<string, string | undefined>; search?: string }) {
  return (
    <form method="get" className="mb-4 flex flex-wrap gap-2">
      {search && <Input name="search" defaultValue={current.search} placeholder={search} maxLength={100} className="max-w-xs" aria-label="Search" />}
      {statuses && (
        <Select name="status" defaultValue={current.status ?? ""} className="max-w-48" aria-label="Status">
          <option value="">All statuses</option>
          {statuses.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      )}
      <button type="submit" className={buttonClass("outline")}>Filter</button>
      <Link href={basePath} className={buttonClass("ghost")}>Reset</Link>
    </form>
  );
}

/** Keeps only allowed values from the query string. */
export function pick(value: string | undefined, allowed: Option[] | undefined): string | undefined {
  return allowed?.some((o) => o.value === value) ? value : undefined;
}
