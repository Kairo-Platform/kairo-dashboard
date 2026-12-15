import styled from "styled-components";
import { ConversationSettingsContainer } from "../flow/ConversationSettingsStyles";

const SettingsLayout = styled(ConversationSettingsContainer)`
  min-width: 0;
  width: 100%;

  > aside,
  .FlowConversationSettings__nav,
  .FlowConversationSettings__navItem-text {
    min-width: 0;
  }

  .FlowConversationSettings__navItem-title,
  .FlowConversationSettings__navItem-description {
    overflow-wrap: anywhere;
  }
`;

export const FraudGeneralSettingsLayout = styled(SettingsLayout)`
  grid-template-columns: minmax(14rem, 18rem) minmax(0, 1fr);
  gap: 3rem;

  > aside:first-of-type {
    position: sticky;
    border-right: none;
  }

  .FlowConversationSettings__navLabel {
    margin: 0 0 1rem;
  }
  .FlowConversationSettings__nav {
    border-right: 1px solid ${({ theme }) => theme.colors.gray_02};
    border-bottom: none;
    padding: 0 1rem 0 0;
    margin-bottom: 0;
  }

  .fraud-general-panel.fraud-general-panel--onboarding {
    max-width: 36.75rem;
  }

  .fraud-general-panel {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    min-width: 0;
    width: 100%;
    max-width: 32.5rem;
    justify-self: center;

    header {
      min-width: 0;
      padding-bottom: 0.5rem;
    }
    h3 {
      font-size: 1.5rem;
      font-weight: 500;
      line-height: 2rem;
      margin-bottom: 0.5rem;
    }
    header p {
      font-size: 0.8125rem;
      line-height: 1.25rem;
      color: ${({ theme }) => theme.colors.text_02};
    }
    input {
      width: 100%;
      min-width: 0;
    }
  }

  @media (max-width: ${({ theme }) => theme.breakpoint.lg}) {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
    > aside:first-of-type {
      position: static;
    }
    .FlowConversationSettings__nav {
      border-right: none;
      border-bottom: 1px solid ${({ theme }) => theme.colors.gray_02};
      padding: 0 0 1rem;
    }
  }
`;

export const FraudConversationSettingsLayout = styled(SettingsLayout)`
  align-items: stretch;

  > aside:first-of-type {
    position: static;
    align-self: stretch;
    height: auto;
  }

  @media (max-width: ${({ theme }) => theme.breakpoint.xl}) {
    > aside:first-of-type {
      border-right: none;
    }
  }
`;

export const FraudConversationWorkspace = styled.div`
  container: fraud-conversation / inline-size;
  min-width: 0;
  width: 100%;

  .FlowConversationSettings__workspace {
    grid-template-columns: minmax(0, 1fr) minmax(16rem, min(34%, 27rem));
  }
  .FlowConversationSettings__preview {
    position: static;
    align-self: stretch;
    height: auto;
  }
  .FlowConversationSettings__main {
    container: fraud-message / inline-size;
  }
  .FlowConversationSettings__main > .fraud-stack {
    margin-top: 1.5rem;
  }
  .FlowConversationSettings__messageEditorBody {
    grid-template-columns: 10rem minmax(0, 1fr);
  }
  .FlowConversationSettings__variables-item-token,
  .FlowConversationSettings__variables-item-description {
    overflow-wrap: anywhere;
  }
  .FlowConversationSettings__editorToolbar {
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .FlowConversationSettings__editorToolsGroup {
    gap: 1rem;
    padding-right: 0;
    border-right: none;
  }
  .FlowConversationSettings__toolbarButton {
    flex-shrink: 0;
  }
  .FlowConversationSettings__wordCount {
    white-space: normal;
  }
  .FlowConversationSettings__editorInput textarea {
    width: 100%;
    min-width: 0;
  }

  @container fraud-conversation (max-width: 48rem) {
    .FlowConversationSettings__workspace {
      grid-template-columns: minmax(0, 1fr);
    }
    .FlowConversationSettings__preview {
      position: static;
      width: 100%;
      max-width: 27rem;
      justify-self: center;
      border-left: none;
      border-top: 1px solid ${({ theme }) => theme.colors.gray_02};
      padding-top: 1.5rem;
    }
  }

  @container fraud-message (max-width: 30rem) {
    .FlowConversationSettings__messageEditorBody {
      grid-template-columns: minmax(0, 1fr);
    }
    .FlowConversationSettings__variables {
      border-right: none;
      border-bottom: 1px solid ${({ theme }) => theme.colors.gray_02};
      padding: 1rem;
    }
    .FlowConversationSettings__variables-list {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
      max-height: 12rem;
    }
  }

  @media (max-width: ${({ theme }) => theme.breakpoint.md}) {
    .FlowConversationSettings__main {
      padding: 0 0 1.5rem;
    }
    .FlowConversationSettings__preview {
      padding: 1.5rem 0 0;
    }
    .FlowConversationSettings__conversationHeader {
      padding: 0 0 1.5rem;
    }
  }
`;
