import React from "react";
import { Flex } from "../Flex";
import { Button, ButtonClass, ButtonSize } from "../Button";
import { Modal, ModalSize } from "./Modal";

export interface ConfirmationModalProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  actionsAlign?: React.CSSProperties["justifyContent"];
  children?: React.ReactNode;
  style?: React.CSSProperties;
  cancelButtonClasses?: Array<(typeof ButtonClass)[keyof typeof ButtonClass]>;
  confirmButtonClasses?: Array<(typeof ButtonClass)[keyof typeof ButtonClass]>;
  cancelButtonText?: React.ReactNode;
  confirmButtonText?: React.ReactNode;
  onClose?: () => void;
  onCancel?: () => Promise<any> | void;
  onConfirm?: () => Promise<any> | void;
  confirming?: boolean;
  closeOnConfirm?: boolean;
  cancelOnClose?: boolean;
  asForm?: boolean;
  modalSize?: string;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  title = "Confirm Action",
  subtitle,
  actionsAlign = "center",
  children,
  style,
  cancelButtonClasses = [ButtonClass.SOLID_GREY],
  confirmButtonClasses = [ButtonClass.SOLID],
  cancelButtonText = "Cancel",
  confirmButtonText = "Confirm",
  onClose = () => null,
  onCancel = async () => null,
  onConfirm = async () => null,
  confirming,
  closeOnConfirm = true,
  cancelOnClose = true,
  asForm = false,
  modalSize = ModalSize.SMALL,
}) => {
  const [stateConfirming, setStateConfirming] = React.useState(false);
  const formId = React.useId();
  const Heading = () => (
    <Flex justify="center" style={{ marginLeft: "2rem" }}>
      <h4>
        <b>{title}</b>
      </h4>
    </Flex>
  );

  const cancelAndClose = async () => {
    await onCancel();
    onClose();
  };
  const close = async () => {
    if (cancelOnClose) await onCancel();
    onClose();
  };

  const confirm = async (e?: React.SyntheticEvent) => {
    if (e && asForm) e.preventDefault();

    try {
      setStateConfirming(true);
      await onConfirm();
      setStateConfirming(false);
      if (closeOnConfirm) onClose();
    } catch {
      setStateConfirming(false);
    }
  };

  const loading = confirming || stateConfirming;
  const Footer = () => (
    <Flex
      wrap="wrap"
      justify={actionsAlign}
      align="center"
      style={{ width: "100%", paddingTop: "1.5rem" }}
    >
      <Button
        classes={cancelButtonClasses}
        size={ButtonSize.WIDTH_140}
        style={{ height: "3rem" }}
        onClick={cancelAndClose}
      >
        {cancelButtonText}
      </Button>
      <Button
        classes={confirmButtonClasses}
        type={asForm ? "submit" : "button"}
        form={asForm ? formId : undefined}
        loading={loading}
        disabled={loading}
        onClick={asForm ? undefined : confirm}
        style={{ minWidth: ButtonSize.WIDTH_140, height: "3rem" }}
      >
        {confirmButtonText}
      </Button>
    </Flex>
  );

  return (
    <Modal
      Heading={Heading}
      title={subtitle ? title : undefined}
      subtitle={subtitle}
      size={modalSize}
      style={style}
      onClose={close}
      Footer={Footer}
    >
      {asForm ? (
        <form id={formId} onSubmit={confirm}>
          <Flex direction="column" gap="1.5rem">
            {children}
          </Flex>
        </form>
      ) : (
        <Flex direction="column" gap="1.5rem">
          {children}
        </Flex>
      )}
    </Modal>
  );
};

export default ConfirmationModal;
