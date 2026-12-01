import { DEMO_INSTALLED_APPS } from "./constants";

export default function AppIcon({ app, children }) {
  return (
    <span className="app-icon" data-color={DEMO_INSTALLED_APPS.indexOf(app) % 4} aria-hidden="true">
      {app[0]}
      {children}
    </span>
  );
}
