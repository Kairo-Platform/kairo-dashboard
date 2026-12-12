"use client";

import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Icon } from "@iconify/react";
import styled from "styled-components";
import { Button, ButtonClass, Flex } from "@kairo/ui";
import { DatePickerInput, SearchInput, SelectInput } from "@kairo/ui/inputs";
import { formatDate } from "@kairo/lib/utils";
import { showErrorNotification } from "@kairo/utils";
import { SEARCH_DEBOUNCE_MS } from "@/lib/constants/SEARCH_DEBOUNCE_MS";
import { fraudLabel, type FraudSchema } from "@/services/Fraud";

const Container = styled.div`
  position: relative;
  min-width: 0;
  flex: 1;
  && .fraud-filter-button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 3rem;
    height: 3rem;
    padding: 0;
  }
  .fraud-filter-popover {
    position: absolute;
    top: 3.5rem;
    left: 0;
    z-index: 3;
    width: min(30rem, calc(100vw - 4rem));
    background: ${({ theme }) => theme.colors.ui_07};
    border: 1px solid ${({ theme }) => theme.colors.gray_02};
    box-shadow: 0 4px 24px ${({ theme }) => `${theme.colors.text_01}14`};
    border-radius: 1rem;
    padding: 1.5rem;
    display: grid;
    gap: 1.5rem;
    h3 {
      font-size: 1.1rem;
      font-weight: 600;
    }
  }
  .fraud-filter-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
    > div {
      min-width: 0;
    }
    @media (max-width: ${({ theme }) => theme.breakpoint.sm}) {
      grid-template-columns: 1fr;
    }
  }
`;

const keys = [
  "startDate",
  "endDate",
  "channel",
  "status",
  "rule",
  "severity",
  "direction",
];

export function FraudTableFilters({
  section,
  catalog,
}: {
  section: string;
  catalog: FraudSchema | null;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const container = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(keys.map((key) => [key, params.get(key) ?? ""])),
  );
  const set = (key: string, value: string) =>
    setValues((current) => ({ ...current, [key]: value }));
  const filtered = keys.some((key) => params.has(key));

  useEffect(() => {
    if (search === (params.get("search") ?? "")) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (search.trim()) next.set("search", search.trim());
      else next.delete("search");
      next.delete("page");
      router.replace(`?${next}`);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search, params, router]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      const target = event.target;
      if (
        !(target instanceof Element) ||
        container.current?.contains(target) ||
        target.closest(".fraud-date-popup")
      )
        return;
      setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const apply = (clear = false) => {
    if (
      !clear &&
      values.startDate &&
      values.endDate &&
      values.startDate > values.endDate
    ) {
      showErrorNotification({
        message: "End date must be on or after start date.",
      });
      return;
    }
    const next = new URLSearchParams(params);
    keys.forEach((key) => {
      if (!clear && values[key]) next.set(key, values[key]);
      else next.delete(key);
    });
    next.delete("page");
    router.replace(`?${next}`);
    if (clear) setValues(Object.fromEntries(keys.map((key) => [key, ""])));
    setOpen(false);
  };
  const select = (
    key: string,
    label: string,
    options: { value: string; label: string }[],
  ) => (
    <SelectInput
      label={label}
      placeholder={
        key === "status"
          ? "All statuses"
          : key === "severity"
            ? "All severities"
            : `All ${label.toLowerCase()}s`
      }
      value={values[key] ?? ""}
      options={[{ value: "", label: "All" }, ...options]}
      onChange={(event: ChangeEvent<HTMLSelectElement>) =>
        set(key, event.target.value)
      }
    />
  );
  return (
    <Container ref={container}>
      <Flex align="center" gap="1rem" wrap="wrap">
        <SearchInput
          aria-label="Search fraud records"
          placeholder={
            section === "cases"
              ? "Search cases..."
              : section === "notifications"
                ? "Search name, email or phone..."
                : "Search accounts..."
          }
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onClear={() => setSearch("")}
        />
        <div>
          <Button
            className="fraud-filter-button"
            classes={[
              filtered
                ? ButtonClass.OUTLINED
                : ButtonClass.OUTLINED_GREY_TO_PRIMARY,
              ButtonClass.ICON_ONLY,
            ]}
            aria-label="Filter records"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Icon icon="mynaui:filter-solid" width={24} height={24} />
          </Button>
        </div>
      </Flex>
      {open && (
        <div
          className="fraud-filter-popover"
          role="dialog"
          aria-label="Filter fraud records"
        >
          <Flex justify="space-between" align="center">
            <h3>Filter by:</h3>
            <div>
              <Button
                classes={[ButtonClass.ICON_ONLY]}
                aria-label="Close filters"
                onClick={() => setOpen(false)}
              >
                <Icon icon="ic:round-close" width={20} />
              </Button>
            </div>
          </Flex>
          <div className="fraud-filter-grid">
            {["cases", "notifications"].includes(section) ? (
              <>
                {["startDate", "endDate"].map((key) => (
                  <DatePickerInput
                    key={key}
                    label={key === "startDate" ? "Start date" : "End date"}
                    popupClassName="fraud-date-popup"
                    placeholder="Select date"
                    value={
                      values[key]
                        ? new Date(`${values[key]}T00:00:00`)
                        : undefined
                    }
                    onChange={(date: Date | null) =>
                      set(
                        key,
                        date ? String(formatDate(date, "YYYY-MM-DD")) : "",
                      )
                    }
                  />
                ))}
                {select(
                  "channel",
                  "Channel",
                  section === "notifications"
                    ? (catalog?.notificationChannels ?? []).map((value) => ({
                        value,
                        label:
                          value === "WHATSAPP" ? "WhatsApp" : fraudLabel(value),
                      }))
                    : [
                        { value: "WHATSAPP", label: "WhatsApp" },
                        { value: "INSTAGRAM", label: "Instagram" },
                        { value: "FACEBOOK", label: "Facebook Messenger" },
                      ],
                )}
                {select(
                  "status",
                  "Status",
                  (section === "notifications"
                    ? (catalog?.notificationStatuses ?? [])
                    : (catalog?.caseStatuses ?? [])
                  ).map((value) => ({
                    value,
                    label: fraudLabel(value),
                  })),
                )}
                {section === "cases" && (
                  <>
                    {select("rule", "Rule", [
                      {
                        value: "BLACKLIST_INBOUND",
                        label: "Inbound blacklist",
                      },
                      {
                        value: "BLACKLIST_OUTBOUND",
                        label: "Outbound blacklist",
                      },
                      ...(catalog?.rules ?? []).map((rule) => ({
                        value: rule.id,
                        label: rule.label,
                      })),
                    ])}
                    {select("severity", "Severity", [
                      { value: "HIGH", label: "High" },
                      { value: "MEDIUM", label: "Medium" },
                    ])}
                  </>
                )}
              </>
            ) : (
              select(
                "direction",
                "Direction",
                (catalog?.directions ?? []).map((value) => ({
                  value,
                  label: fraudLabel(value),
                })),
              )
            )}
          </div>
          <Flex justify="flex-end" gap="0.75rem">
            <div>
              <Button
                style={{ minWidth: "5rem", height: "2rem" }}
                classes={[ButtonClass.OUTLINED_GREY_TO_PRIMARY]}
                onClick={() => apply(true)}
              >
                Clear filter
              </Button>
            </div>
            <div>
              <Button
                classes={[ButtonClass.SOLID]}
                style={{ minWidth: "5rem", height: "2rem" }}
                onClick={() => apply()}
              >
                Apply filter
              </Button>
            </div>
          </Flex>
        </div>
      )}
    </Container>
  );
}
