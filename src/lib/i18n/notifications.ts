import { toast as originalToast } from "sonner";
import { isLocale } from "./locale";
import { translate } from "./translate";

function localized(message: string) {
  if (typeof window === "undefined") return message;
  const locale = window.localStorage.getItem("flowlary-locale");
  return isLocale(locale) ? translate(message, locale) : message;
}

export const toast = {
  success: (message: string, options?: Parameters<typeof originalToast.success>[1]) =>
    originalToast.success(localized(message), options),
  error: (message: string, options?: Parameters<typeof originalToast.error>[1]) =>
    originalToast.error(localized(message), options),
  warning: (message: string, options?: Parameters<typeof originalToast.warning>[1]) =>
    originalToast.warning(localized(message), options),
};
