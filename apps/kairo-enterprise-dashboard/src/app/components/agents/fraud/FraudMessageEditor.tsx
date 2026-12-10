"use client";

import { useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { FormInput, SearchInput } from "@kairo/ui/inputs";
import { FlowMessageInput } from "../flow/FlowMessageInput";
import { wrapWhatsAppMarkdown } from "../flow/helpers";

const descriptions: Record<string, string> = {
  first_name: "Customer’s first name",
  customer_reason: "Customer-facing reason",
  case_reference: "Investigation reference",
};

export function FraudMessageEditor({
  value,
  variables,
  onChange,
  disabled,
}: {
  value: { title: string; message: string };
  variables: string[];
  onChange: (patch: Partial<{ title: string; message: string }>) => void;
  disabled: boolean;
}) {
  const input = useRef<HTMLTextAreaElement>(null);
  const [search, setSearch] = useState("");
  const tokens = variables.map((name) => ({
    token: `{{${name}}}`,
    description: descriptions[name] ?? name.replaceAll("_", " "),
  }));
  const select = (start: number, end = start) =>
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(start, end);
    });
  const insert = (token: string) => {
    const start = input.current?.selectionStart ?? value.message.length;
    const end = input.current?.selectionEnd ?? start;
    onChange({
      message: value.message.slice(0, start) + token + value.message.slice(end),
    });
    select(start + token.length);
  };
  const format = (wrapper: "*" | "_" | "~" | "```") => {
    const result = wrapWhatsAppMarkdown(
      value.message,
      input.current?.selectionStart ?? 0,
      input.current?.selectionEnd ?? 0,
      wrapper,
    );
    onChange({ message: result.value });
    select(result.cursorStart, result.cursorEnd);
  };
  return (
    <fieldset disabled={disabled} className="fraud-stack">
      <FormInput
        aria-label="Title"
        label="Title"
        placeholder="Enter the notification title"
        maxLength={100}
        value={value.title}
        onChange={(event) => onChange({ title: event.target.value })}
      />
      <div className="FlowConversationSettings__messageEditor">
        <div className="FlowConversationSettings__messageEditorHeader">
          <div>
            <p className="FlowConversationSettings__messageEditorTitle">
              Message editor
            </p>
            <p className="FlowConversationSettings__messageEditorDescription">
              Use {"{{variables}}"} and WhatsApp markdown (*bold*, _italic_,
              ~strike~, monospace).
            </p>
          </div>
        </div>
        <div className="FlowConversationSettings__messageEditorBody">
          <div className="FlowConversationSettings__variables">
            <p className="FlowConversationSettings__variables-title">
              Insert variable
            </p>
            <SearchInput
              aria-label="Search variables"
              placeholder="Search variables..."
              className="FlowConversationSettings__variablesSearch"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onClear={() => setSearch("")}
            />
            <div className="FlowConversationSettings__variables-list">
              {tokens
                .filter((token) =>
                  `${token.token} ${token.description}`
                    .toLowerCase()
                    .includes(search.toLowerCase()),
                )
                .map((token) => (
                  <button
                    key={token.token}
                    type="button"
                    className="FlowConversationSettings__variables-item"
                    onClick={() => insert(token.token)}
                  >
                    <span className="FlowConversationSettings__variables-item-token">
                      {token.token}
                    </span>
                    <span className="FlowConversationSettings__variables-item-description">
                      {token.description}
                    </span>
                  </button>
                ))}
            </div>
          </div>
          <div className="FlowConversationSettings__editorPane">
            <div className="FlowConversationSettings__editorToolbar">
              <div className="FlowConversationSettings__editorToolsGroup">
                {(
                  [
                    ["*", "Bold", "octicon:bold-16"],
                    ["_", "Italic", "tabler:italic"],
                    [
                      "~",
                      "Strikethrough",
                      "material-symbols:format-strikethrough",
                    ],
                    ["```", "Monospace", "material-symbols:code"],
                  ] as const
                ).map(([wrapper, label, icon]) => (
                  <button
                    key={label}
                    type="button"
                    className="FlowConversationSettings__toolbarButton"
                    aria-label={label}
                    onClick={() => format(wrapper)}
                  >
                    <Icon icon={icon} width={16} />
                  </button>
                ))}
              </div>
              <span className="FlowConversationSettings__wordCount">
                {value.message.length}/2000 characters
              </span>
            </div>
            <div className="FlowConversationSettings__editorInput">
              <FlowMessageInput
                ref={input}
                name="fraud-message"
                value={value.message}
                variables={tokens}
                onChange={(message) => onChange({ message: message })}
              />
            </div>
          </div>
        </div>
      </div>
    </fieldset>
  );
}
