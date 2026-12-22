import { useBlocker } from 'core/router/useBlocker';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ConfirmationDialog from 'ui/ConfirmationDialog';

export function RouterPrompt(props) {
  const {
    when,
    onAccept = () => true,
    onCancel = () => false,
    text = null,
    title = null,
    acceptText = null,
    cancelText = null
  } = props;
  const { t } = useTranslation();
  const [open, setOpen] = useState<boolean>(false);
  const [cancel, setCancel] = useState<boolean>(false);
  const [currentTX, setCurrentTX] = useState(null);

  // Block history transactions
  const blocker = useCallback(tx => {
    setCurrentTX(tx);
    setOpen(true);
  }, []);

  // When condition is met, prevent drawer from being closed and prevent page to be reloaded
  useEffect(() => {}, [when, cancel]);

  // Receive drawer close prevented messages
  useEffect(() => {
    function showDialog(event: CustomEvent) {
      if (when) {
        setCurrentTX(null);
        setOpen(true);
      }
    }
  }, [when]);

  // unblock all on un-mount
  useEffect(() => {
    return () => {
      setCancel(true);
    };
  }, []);

  // Setup route blocker
  useBlocker(blocker, when && !cancel);

  // Unblock and allow transaction if successful
  const routeOnSuccess = useCallback(
    canRoute => {
      if (canRoute) {
        setCancel(true);
        if (currentTX) setTimeout(() => currentTX.retry(), 250);
      }
    },
    [currentTX]
  );

  // Dialog actions
  const handleAccept = useCallback(async () => {
    if (onAccept) {
      routeOnSuccess(await Promise.resolve(onAccept()));
    }
    setOpen(false);
  }, [onAccept, routeOnSuccess]);

  const handleCancel = useCallback(async () => {
    if (onCancel) {
      routeOnSuccess(await Promise.resolve(onCancel()));
    }
    setOpen(false);
  }, [onCancel, routeOnSuccess]);

  return open ? (
    <ConfirmationDialog
      title={title || t('router_prompt_title')}
      open={open}
      handleAccept={handleAccept}
      acceptText={acceptText || t('router_prompt_accept')}
      handleClose={handleCancel}
      cancelText={cancelText || t('router_prompt_cancel')}
      text={text || t('router_prompt_text')}
    />
  ) : null;
}
