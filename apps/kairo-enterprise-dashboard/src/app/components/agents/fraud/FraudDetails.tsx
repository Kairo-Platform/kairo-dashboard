"use client";

import styled from "styled-components";

export const FraudDetailsContent = styled.div`
  display: grid;
  gap: 1.5rem;
  padding-block: 0.5rem 2rem;
  min-width: 0;

  h3 {
    margin-bottom: 1rem;
  }
  dl {
    margin: 0;
  }
  .fraud-detail-field {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    gap: 0.75rem;
    padding-block: 0.875rem;
    border-bottom: 1px solid ${({ theme }) => theme.colors.gray_03};
    overflow-wrap: anywhere;
  }
  dt {
    color: ${({ theme }) => theme.colors.text_03};
  }
  dd {
    margin: 0;
    color: ${({ theme }) => theme.colors.text_01};
    white-space: pre-wrap;
  }
  @media (max-width: ${({ theme }) => theme.breakpoint.sm}) {
    .fraud-detail-field {
      grid-template-columns: minmax(0, 1fr);
      gap: 0.375rem;
    }
  }
`;

export function FraudDetailFields({ fields }: { fields: [string, string][] }) {
  return (
    <dl>
      {fields.map(([key, value], index) => (
        <div className="fraud-detail-field" key={`${key}-${index}`}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
