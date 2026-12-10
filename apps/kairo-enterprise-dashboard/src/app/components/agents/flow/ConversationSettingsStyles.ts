import styled from "styled-components";

export const ConversationSettingsContainer = styled.div`
  display: grid;
  grid-template-columns: minmax(14rem, 18rem) minmax(0, 1fr);
  gap: 0;
  align-items: start;

  @media (max-width: ${({ theme }) => theme.breakpoint.xl}) {
    grid-template-columns: 1fr;
  }

  > aside:first-of-type {
    position: sticky;
    top: 1rem;
    align-self: start;
    height: fit-content;
    border-right: 1px solid ${({ theme }) => theme.colors.gray_02};

    @media (max-width: ${({ theme }) => theme.breakpoint.xl}) {
      position: static;
    }
  }

  .FlowConversationSettings__navLabel {
    font-size: 0.9375rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text_02};
    margin-block: 1rem;
  }

  .FlowConversationSettings__nav {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding-right: 1rem;

    @media (max-width: ${({ theme }) => theme.breakpoint.xl}) {
      border-right: none;
      padding-right: 0;
      border-bottom: 1px solid ${({ theme }) => theme.colors.gray_02};
      padding-bottom: 1rem;
      margin-bottom: 1rem;
    }
  }

  .FlowConversationSettings__navRow {
    position: relative;

    &.is-custom .FlowConversationSettings__navItem {
      padding-right: 2.75rem;
    }

    .FlowConversationSettings__deleteConversation {
      position: absolute;
      top: 0.25rem;
      right: 0.25rem;
      opacity: 0;
      pointer-events: none;
    }

    &:hover .FlowConversationSettings__deleteConversation,
    &:focus-within .FlowConversationSettings__deleteConversation {
      opacity: 1;
      pointer-events: auto;
    }

    @media (hover: none) {
      .FlowConversationSettings__deleteConversation {
        opacity: 1;
        pointer-events: auto;
      }
    }
  }

  .FlowConversationSettings__navItem {
    display: flex;
    align-items: center;
    gap: 1rem;
    width: 100%;
    padding: 0.75rem 1rem;
    border: none;
    border-radius: 0.5rem;
    background: transparent;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.15s ease;

    &-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.625rem;
      height: 2.625rem;
      border-radius: 0.5rem;
      background-color: ${({ theme }) => theme.colors.gray_02};
      color: ${({ theme }) => theme.colors.text_01};
      flex-shrink: 0;
    }

    &-title {
      display: block;
      font-size: 0.9375rem;
      font-weight: 500;
      color: ${({ theme }) => theme.colors.text_01};
      line-height: 1.2rem;
    }

    &-description {
      display: block;
      font-size: 0.8125rem;
      font-weight: 500;
      color: ${({ theme }) => theme.colors.text_02};
      line-height: 1.25rem;
    }

    &-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    &:hover {
      background-color: ${({ theme }) => theme.colors.gray_05};
    }

    &.is-active {
      background-color: ${({ theme }) => `${theme.colors.orange}0D`};
      border-left: 3px solid ${({ theme }) => theme.colors.orange};
      border-radius: 0 0.5rem 0.5rem 0;
      padding-left: calc(1rem - 3px);

      .FlowConversationSettings__navItem-icon {
        background-color: ${({ theme }) => `${theme.colors.orange}14`};
        color: ${({ theme }) => theme.colors.orange};
      }

      .FlowConversationSettings__navItem-title {
        color: ${({ theme }) => theme.colors.orangeDark};
      }
    }
  }

  .FlowConversationSettings__addConversation {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    width: 100%;
    margin-top: 0.5rem;
    padding: 0.8125rem 0.625rem;
    border: none;
    border-top: 1.5px solid ${({ theme }) => theme.colors.gray_02};
    background: transparent;
    cursor: pointer;
    font-size: 0.8125rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text_01};
  }

  .FlowConversationSettings__fieldHint {
    margin: 0.25rem 0 0;
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1.25rem;
    letter-spacing: -0.008125rem;
    color: ${({ theme }) => theme.colors.text_02};
  }

  .FlowConversationSettings__modalEditor {
    display: flex;
    flex-direction: column;
    gap: 0;
    border: 1px solid ${({ theme }) => theme.colors.gray_02};
    border-radius: 0.75rem;
    overflow: hidden;
    background-color: ${({ theme }) => theme.colors.ui_07};
  }

  .FlowConversationSettings__modalEnable {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.9375rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text_01};
  }

  .FlowConversationSettings__customSetup {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .FlowConversationSettings__workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(16rem, 27rem);
    min-width: 0;

    &.is-full-width {
      grid-template-columns: 1fr;
    }

    @media (max-width: ${({ theme }) => theme.breakpoint.lg}) {
      grid-template-columns: 1fr;
    }
  }

  .FlowConversationSettings__main {
    padding: 0 1.25rem 2rem;
    min-width: 0;
  }

  .FlowConversationSettings__conversationHeader {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.25rem 0;
  }

  .FlowConversationSettings__conversationTitle {
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1.875rem;
    color: ${({ theme }) => theme.colors.text_01};
  }

  .FlowConversationSettings__conversationDescription {
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1.25rem;
    color: ${({ theme }) => theme.colors.text_02};
  }

  .FlowConversationSettings__tabsWrapper {
    .tab-content {
      margin-top: 1.5rem;
    }
  }

  .FlowConversationSettings__automation {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    max-width: 32.9375rem;
  }

  .FlowConversationSettings__automationCard {
    border: 1px solid ${({ theme }) => theme.colors.gray_02};
    border-radius: 1rem;
    padding: 1.125rem 1rem;
    background-color: ${({ theme }) => theme.colors.ui_07};
    display: flex;
    flex-direction: column;
    gap: 1rem;

    &-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid ${({ theme }) => theme.colors.gray_02};
      font-size: 0.9375rem;
      font-weight: 500;
      color: ${({ theme }) => theme.colors.text_01};
    }

    &-sectionTitle {
      font-size: 0.9375rem;
      font-weight: 500;
      color: ${({ theme }) => theme.colors.text_01};
    }

    &-fields {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    &-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;

      @media (max-width: ${({ theme }) => theme.breakpoint.md}) {
        grid-template-columns: 1fr;
      }
    }
  }

  .FlowConversationSettings__automationHint {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    font-size: 0.8125rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text_02};
  }

  .FlowConversationSettings__sectionHeader {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.25rem;
  }

  .FlowConversationSettings__sectionTitle {
    font-size: 1.125rem;
    font-weight: 500;
    line-height: 1.75rem;
    color: ${({ theme }) => theme.colors.text_01};
  }

  .FlowConversationSettings__ghostButton {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    height: 2rem;
    padding: 0 0.625rem;
    border: 1.5px solid ${({ theme }) => theme.colors.gray_02};
    border-radius: 2.25rem;
    background: ${({ theme }) => theme.colors.ui_07};
    font-size: 0.8125rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text_01};
    cursor: pointer;
  }

  .FlowConversationSettings__messageCard {
    border: 1px solid ${({ theme }) => theme.colors.gray_02};
    border-radius: 1.25rem;
    padding: 1.5rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 2.125rem;
  }

  .FlowConversationSettings__checkboxCard {
    border: 1px solid ${({ theme }) => theme.colors.gray_02};
    border-radius: 1rem;
    padding: 1rem;
    background-color: ${({ theme }) => theme.colors.ui_07};

    &-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding-bottom: 0.75rem;
      margin-bottom: 1rem;
      border-bottom: 1px solid ${({ theme }) => theme.colors.gray_02};
      font-size: 0.9375rem;
      font-weight: 500;
      color: ${({ theme }) => theme.colors.text_01};
    }

    &-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    &-selectAll {
      border: none;
      background: none;
      padding: 0;
      cursor: pointer;
      font-size: 0.8125rem;
      font-weight: 500;
      color: ${({ theme }) => theme.colors.orange};
    }
  }

  .FlowConversationSettings__messageEditor {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .FlowConversationSettings__messageEditorHeader {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
  }

  .FlowConversationSettings__messageEditorTitle {
    font-size: 0.9375rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text_01};
  }

  .FlowConversationSettings__messageEditorDescription {
    font-size: 0.8125rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text_02};
  }

  .FlowConversationSettings__messageEditorBody {
    display: grid;
    grid-template-columns: 7.75rem minmax(0, 1fr);
    border: 1px solid ${({ theme }) => theme.colors.gray_02};
    border-radius: 0.75rem;
    overflow: hidden;
    background: ${({ theme }) => theme.colors.ui_07};

    @media (max-width: ${({ theme }) => theme.breakpoint.md}) {
      grid-template-columns: 1fr;
    }
  }

  .FlowConversationSettings__variables {
    padding: 0.6875rem 1rem 1rem 0.5rem;
    border-right: 1px solid ${({ theme }) => theme.colors.gray_02};

    @media (max-width: ${({ theme }) => theme.breakpoint.md}) {
      border-right: none;
      border-bottom: 1px solid ${({ theme }) => theme.colors.gray_02};
      padding: 1rem;
    }

    &-title {
      font-size: 0.9375rem;
      font-weight: 500;
      color: ${({ theme }) => theme.colors.text_01};
      margin-bottom: 1rem;
    }

    &-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      max-height: 15.5rem;
      overflow: auto;

      &::-webkit-scrollbar:horizontal {
        height: 0;
      }
    }

    &-item {
      border: none;
      background: transparent;
      padding: 0;
      text-align: left;
      cursor: pointer;

      &-token {
        display: block;
        font-size: 0.8125rem;
        font-weight: 500;
        color: ${({ theme }) => theme.colors.primaryColor};
        line-height: 1.125rem;
      }

      &-description {
        display: block;
        font-size: 0.8125rem;
        font-weight: 500;
        color: ${({ theme }) => theme.colors.text_02};
        line-height: 1.125rem;
      }
    }
  }

  .FlowConversationSettings__editorPane {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .FlowConversationSettings__editorToolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.75rem 1rem;
  }

  .FlowConversationSettings__editorTools {
    display: flex;
    align-items: center;
    gap: 1.125rem;
    color: ${({ theme }) => theme.colors.text_01};
  }

  .FlowConversationSettings__editorToolsGroup {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    padding-right: 1.25rem;
    border-right: 1px solid ${({ theme }) => theme.colors.gray_02};
  }

  .FlowConversationSettings__wordCount {
    font-size: 0.8125rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text_02};
    white-space: nowrap;
  }

  .FlowConversationSettings__editorInput {
    position: relative;
    border-top: 1.2px solid ${({ theme }) => theme.colors.gray_04};
    padding: 0.875rem 0.875rem 2rem 0.875rem;

    textarea {
      min-height: 16rem;
      border: none;
      padding: 0;
      resize: vertical;
      box-shadow: none;
    }
  }

  .FlowConversationSettings__emojiButton {
    position: absolute;
    left: 0.6875rem;
    bottom: 0.9375rem;
    border: none;
    background: transparent;
    color: ${({ theme }) => theme.colors.text_02};
    cursor: pointer;
    display: inline-flex;
  }

  .FlowConversationSettings__buttonsSection {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .FlowConversationSettings__buttonsCard {
    border: 1px solid ${({ theme }) => theme.colors.gray_02};
    border-radius: 0.75rem;
    padding: 1.25rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .FlowConversationSettings__buttonRow {
    display: grid;
    grid-template-columns:
      repeat(var(--button-field-count, 3), minmax(0, 1fr))
      auto;
    gap: 1rem;
    align-items: end;

    @media (max-width: ${({ theme }) => theme.breakpoint.md}) {
      grid-template-columns: 1fr;
    }
  }

  .FlowConversationSettings__deleteButton {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.8125rem;
    border: none;
    background: transparent;
    color: ${({ theme }) => theme.colors.text_02};
    cursor: pointer;
  }

  .FlowConversationSettings__fallbackHint {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    margin-top: 0.25rem;
    font-size: 0.8125rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text_02};
  }

  .FlowConversationSettings__preview {
    border-left: 1px solid ${({ theme }) => theme.colors.gray_02};
    padding: 1.4375rem 1.25rem 2rem;
    min-width: 0;
    position: sticky;
    top: 1rem;
    align-self: start;
    height: fit-content;

    @media (max-width: ${({ theme }) => theme.breakpoint.lg}) {
      position: static;
      border-left: none;
      border-top: 1px solid ${({ theme }) => theme.colors.gray_02};
      padding-top: 2rem;
    }
  }

  .FlowConversationSettings__previewHeader {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.5rem;
    font-size: 0.9375rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text_01};
  }

  .FlowConversationSettings__phone {
    background: ${({ theme }) => theme.colors.gray_01};
    border-radius: 1.5rem;
    overflow: hidden;
    box-shadow: 0 4px 49.6px -27px rgba(38, 16, 4, 0.06);
    max-width: 23.4375rem;
    margin: 0 auto;
  }

  .FlowConversationSettings__phoneStatusBar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem 1rem 0.5rem;
    font-size: 0.9375rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.text_01};
  }

  .FlowConversationSettings__phoneStatusIcons {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    color: ${({ theme }) => theme.colors.text_01};
  }

  .FlowConversationSettings__phoneHeader {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.625rem 0.875rem 0.875rem;
    background: ${({ theme }) => theme.colors.gray_02};
    box-shadow: 0 0.33px 0 0 ${({ theme }) => theme.colors.gray_03};
  }

  .FlowConversationSettings__phoneContact {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    min-width: 0;
  }

  .FlowConversationSettings__phoneAvatar {
    flex-shrink: 0;
    display: inline-flex;

    > div {
      width: 2.25rem;
      height: 2.25rem;
    }
  }

  .FlowConversationSettings__phoneName {
    font-size: 1rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.text_01};
    line-height: 1.2;
  }

  .FlowConversationSettings__phoneSubtext {
    font-size: 0.75rem;
    color: ${({ theme }) => theme.colors.text_02};
    line-height: 1rem;
  }

  .FlowConversationSettings__phoneActions {
    display: flex;
    align-items: center;
    gap: 1rem;
    color: ${({ theme }) => theme.colors.blue};
  }

  .FlowConversationSettings__phoneBody {
    min-height: 30rem;
    padding: 1rem 0.875rem 1.5rem;
    background-color: ${({ theme }) => theme.colors.gray_05};
  }

  .FlowConversationSettings__phoneDate {
    width: fit-content;
    margin: 0 auto 1rem;
    padding: 0.25rem 0.75rem;
    border-radius: 0.5rem;
    background: ${({ theme }) => theme.colors.gray_02};
    box-shadow: 0 0.4px 0 0 ${({ theme }) => theme.colors.gray_03};
    font-size: 0.75rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.text_02};
  }

  .FlowConversationSettings__phoneBubble {
    max-width: 80%;
    margin-right: auto;
    padding: 0;
    border-radius: 0.75rem;
    background: ${({ theme }) => theme.colors.ui_07};
    font-size: 0.9375rem;
    line-height: 1.35;
    color: ${({ theme }) => theme.colors.text_01};
    overflow: hidden;
    box-shadow: 0 1px 1px ${({ theme }) => theme.colors.gray_03};
  }

  .FlowConversationSettings__phoneBubbleText {
    padding: 0.625rem 0.75rem;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .FlowConversationSettings__phoneBubbleActions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border-top: 1px solid ${({ theme }) => theme.colors.gray_02};

    &--single {
      grid-template-columns: 1fr;
    }

    &--odd > :last-child {
      grid-column: 1 / -1;
    }
  }

  .FlowConversationSettings__phoneBubbleAction {
    padding: 0.625rem 0.5rem;
    font-size: 0.8125rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.primary};
    text-align: center;
    border-right: 1px solid ${({ theme }) => theme.colors.gray_02};
    border-bottom: 1px solid ${({ theme }) => theme.colors.gray_02};

    &:nth-child(even) {
      border-right: none;
    }
  }

  .FlowConversationSettings__phoneBubbleActions--single
    .FlowConversationSettings__phoneBubbleAction,
  .FlowConversationSettings__phoneBubbleActions--odd
    > .FlowConversationSettings__phoneBubbleAction:last-child {
    border-right: none;
  }

  .FlowConversationSettings__phoneBubbleActions
    > .FlowConversationSettings__phoneBubbleAction:last-child {
    border-bottom: none;
  }

  .FlowConversationSettings__phoneBubbleActions:not(
      .FlowConversationSettings__phoneBubbleActions--odd
    ):not(.FlowConversationSettings__phoneBubbleActions--single)
    > .FlowConversationSettings__phoneBubbleAction:nth-last-child(-n + 2) {
    border-bottom: none;
  }

  .FlowConversationSettings__phoneBubbleMeta {
    margin-top: 0.25rem;
    font-size: 0.6875rem;
    color: ${({ theme }) => theme.colors.text_03};
    text-align: left;
  }

  .FlowConversationSettings__phoneComposer {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.875rem;
    background: ${({ theme }) => theme.colors.gray_02};
    box-shadow: 0 -0.33px 0 0 ${({ theme }) => theme.colors.gray_03};
  }

  .FlowConversationSettings__phoneInput {
    flex: 1;
    height: 2rem;
    border: 0.5px solid ${({ theme }) => theme.colors.gray_04};
    border-radius: 1rem;
    background: ${({ theme }) => theme.colors.ui_07};
    opacity: 0.45;
  }

  .FlowConversationSettings__phoneHomeIndicator {
    height: 2.125rem;
    display: flex;
    align-items: center;
    justify-content: center;

    span {
      width: 8.375rem;
      height: 0.3125rem;
      border-radius: 6.25rem;
      background: ${({ theme }) => theme.colors.text_01};
    }
  }

  .FlowConversationSettings__headerActions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .FlowConversationSettings__toolbarButton {
    border: none;
    background: transparent;
    color: inherit;
    cursor: pointer;
    display: inline-flex;
    padding: 0;
  }

  .FlowConversationSettings__emojiPopover {
    position: absolute;
    left: 0.5rem;
    bottom: 2.5rem;
    z-index: 5;
    display: grid;
    grid-template-columns: repeat(5, 1.75rem);
    gap: 0.25rem;
    padding: 0.5rem;
    border-radius: 0.75rem;
    border: 1px solid ${({ theme }) => theme.colors.gray_02};
    background: ${({ theme }) => theme.colors.ui_07};
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  }

  .FlowConversationSettings__emojiOption {
    border: none;
    background: transparent;
    cursor: pointer;
    font-size: 1.125rem;
    line-height: 1.75rem;
    border-radius: 0.375rem;

    &:hover {
      background: ${({ theme }) => theme.colors.gray_01};
    }
  }

  .FlowConversationSettings__messages {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .FlowConversationSettings__variablesSearch {
    margin-bottom: 1rem;

    .SearchInput__control {
      padding: 0.5rem 0.75rem;
    }
  }

  .FlowConversationSettings__noOptions {
    color: ${({ theme }) => theme.colors.text_02};
  }
`;
