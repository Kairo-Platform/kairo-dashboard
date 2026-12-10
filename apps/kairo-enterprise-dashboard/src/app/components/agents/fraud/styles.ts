import styled from "styled-components";
export const FraudContainer = styled.div`
  display: grid;
  gap: 1.5rem;
  margin-top: 1.5rem;
  min-width: 0;
  fieldset {
    border: 0;
    padding: 0;
    min-width: 0;
  }
  .fraud-card,
  dl {
    overflow-wrap: anywhere;
    min-width: 0;
  }
  .fraud-tabs {
    display: flex;
    list-style: none;
    padding: 0;
    flex-wrap: wrap;
    border-bottom: 1px solid ${({ theme }) => theme.colors.gray_02};
  }
  .fraud-cards,
  .fraud-fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
  .fraud-cards {
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  }
  .fraud-card {
    padding: 1.25rem;
    border: 1px solid ${({ theme }) => theme.colors.gray_02};
    border-radius: 1rem;
    display: grid;
    gap: 0.75rem;
  }
  .fraud-card strong {
    font-size: 1.5rem;
  }
  .fraud-muted {
    color: ${({ theme }) => theme.colors.text_02};
  }
  .fraud-fields > div {
    min-width: 0;
  }
  .fraud-stack {
    display: grid;
    gap: 1rem;
  }
  .fraud-preview {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    padding: 1rem;
    border: 1px solid ${({ theme }) => theme.colors.gray_02};
    border-radius: 0.75rem;
  }
  .fraud-table {
    overflow-x: auto;
  }
  @media (max-width: ${({ theme }) => theme.breakpoint.sm}) {
    .fraud-fields {
      grid-template-columns: 1fr;
    }
  }
`;
