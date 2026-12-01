import StoreSettings from "./StoreSettings";
import SocialSettings from "./SocialSettings";
import AccountSettings from "./AccountSettings";
import PushNotificationSettings from "./PushNotificationSettings";
import PaymentSettings from "./PaymentSettings";

const COMPONENTS = {
  store: StoreSettings,
  social: SocialSettings,
  payments: PaymentSettings,
  account: AccountSettings,
  notifications: PushNotificationSettings,
};

export default function SettingsContent({
  activeSection,
  settings,
  update,
  onPasswordSave,
}) {
  const ActiveComponent = COMPONENTS[activeSection];

  if (!ActiveComponent) return null;

  return (
    <div className="min-w-0">
      <ActiveComponent
        settings={settings}
        update={update}
        onPasswordSave={onPasswordSave}
      />
    </div>
  );
}
