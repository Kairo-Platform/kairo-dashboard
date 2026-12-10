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
  dl {
    overflow-wrap: anywhere;
    min-width: 0;
  }
  .fraud-navigation-tabs > .tab-content {
    display: none;
  }
  .fraud-fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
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
  .fraud-modal-actions {
    display: flex;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 0.75rem;
    width: 100%;
    margin-top: 0.5rem;
    > button {
      width: auto;
      flex: 0 0 auto;
    }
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

export const FraudModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding-top: 1.5rem;
  && .btn {
    height: 3rem;
    min-height: 3rem;
  }
`;
