"use client";
import { Icon } from "@iconify/react";
import { InitialsAvatar } from "@kairo/ui";

export function ConversationMessagePreview({
  message,
  buttons = [],
}: {
  message: string;
  buttons?: { id: string; label: string }[];
}) {
  return (
    <aside className="FlowConversationSettings__preview">
      <div className="FlowConversationSettings__previewHeader">
        <span>Live preview</span>
        <Icon
          icon="fluent:window-column-one-fourth-left-20-regular"
          width={20}
          height={20}
        />
      </div>

      <div className="FlowConversationSettings__phone">
        <div className="FlowConversationSettings__phoneStatusBar">
          <span>9:41</span>
          <div className="FlowConversationSettings__phoneStatusIcons">
            <Icon icon="mdi:signal-cellular-3" width={16} height={16} />
            <Icon icon="mdi:wifi" width={16} height={16} />
            <Icon icon="mdi:battery" width={18} height={18} />
          </div>
        </div>

        <div className="FlowConversationSettings__phoneHeader">
          <div className="FlowConversationSettings__phoneContact">
            <Icon icon="mdi:chevron-left" width={20} height={20} />
            <span className="FlowConversationSettings__phoneAvatar">
              <InitialsAvatar
                name="Kairo"
                avatarUrl="/kairo-assets/kairo-icon-white.svg"
              />
            </span>
            <div>
              <p className="FlowConversationSettings__phoneName">Kairo</p>
              <p className="FlowConversationSettings__phoneSubtext">
                tap here for contact info
              </p>
            </div>
          </div>
          <div className="FlowConversationSettings__phoneActions">
            <Icon icon="mdi:video-outline" width={20} height={20} />
            <Icon icon="mdi:phone-outline" width={20} height={20} />
          </div>
        </div>

        <div className="FlowConversationSettings__phoneBody">
          <div className="FlowConversationSettings__phoneDate">Today</div>
          {message.trim() ? (
            <div>
              <div className="FlowConversationSettings__phoneBubble">
                <div className="FlowConversationSettings__phoneBubbleText">
                  {message}
                </div>
                {buttons.length > 0 && (
                  <div
                    className={`FlowConversationSettings__phoneBubbleActions${
                      buttons.length === 1
                        ? " FlowConversationSettings__phoneBubbleActions--single"
                        : ""
                    }${
                      buttons.length > 1 && buttons.length % 2 === 1
                        ? " FlowConversationSettings__phoneBubbleActions--odd"
                        : ""
                    }`}
                  >
                    {buttons.map((button) => (
                      <div
                        key={button.id}
                        className="FlowConversationSettings__phoneBubbleAction"
                      >
                        {button.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="FlowConversationSettings__phoneBubbleMeta">
                17:47
              </div>
            </div>
          ) : null}
        </div>

        <div className="FlowConversationSettings__phoneComposer">
          <Icon icon="mdi:plus" width={18} height={18} />
          <div className="FlowConversationSettings__phoneInput" />
          <Icon icon="mdi:sticker-emoji" width={18} height={18} />
          <Icon icon="mdi:camera-outline" width={20} height={20} />
          <Icon icon="mdi:microphone-outline" width={20} height={20} />
        </div>

        <div className="FlowConversationSettings__phoneHomeIndicator">
          <span />
        </div>
      </div>
    </aside>
  );
}
