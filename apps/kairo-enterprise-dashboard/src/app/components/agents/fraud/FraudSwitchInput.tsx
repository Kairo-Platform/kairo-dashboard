"use client";

import type { ComponentProps } from "react";
import styled from "styled-components";
import { SwitchInput, SwitchInputSize } from "@kairo/ui/inputs";

export function FraudSwitchInput({
  label,
  ...props
}: ComponentProps<typeof SwitchInput>) {
  return (
    <ToggleRow className="fraud-toggle-row">
      <span aria-hidden="true">{label}</span>
      <SwitchInput size={SwitchInputSize.SMALL} label={label} {...props} />
    </ToggleRow>
  );
}

const ToggleRow = styled.div`
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid ${({ theme }) => theme.colors.gray_02};
  border-radius: 1rem;
  background-color: ${({ theme }) => theme.colors.ui_07};
  font-size: 0.9375rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text_01};

  > span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  > div {
    flex-shrink: 0;
  }
  // Keep the shared switch's accessible label without displaying it twice.
  .input__label {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }
`;
