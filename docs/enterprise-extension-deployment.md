# Internal browser extension deployment

## Build and sign

Run the packaging script with the permanent HTTPS URL used by the company:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\package-enterprise-extension.ps1 `
  -BaseUrl "https://software.company.example/jira-assistant"
```

The first run creates `.enterprise-secrets/jira-assistant-enterprise.pem`. Back up this file in the corporate secret manager. Never commit or email it. Every update must use this same key to retain the extension ID.

Generated files are written to `enterprise-release/<version>/`. Publish the contents of each browser directory at the matching stable URL:

- `<base-url>/chrome/jira-assistant.crx`
- `<base-url>/chrome/update.xml`
- `<base-url>/edge/jira-assistant.crx`
- `<base-url>/edge/update.xml`
- `<base-url>/opera/jira-assistant.crx`
- `<base-url>/opera/update.xml`

The server must return `application/x-chrome-extension` for `.crx` and `application/xml` or `text/xml` for `.xml`.

## Managed installation

Use `chrome-policy.txt` and `edge-policy.txt` through Group Policy, Intune, or the organization's preferred device-management system. Choose an unused list entry in `ExtensionInstallForcelist`; never overwrite an existing corporate extension policy.

Self-hosted Edge installation on Windows requires Active Directory domain-joined or hybrid-joined devices. Chrome requires Active Directory, Microsoft Entra ID, or Chrome Enterprise Core enrollment for force-installing extensions outside the Chrome Web Store.

Opera can load the generated CRX, but it does not provide an equivalent supported enterprise force-install policy. Install it manually from `opera:extensions` or publish it through Opera Add-ons.

## Release an update

1. Increase the version in `package.json` and each browser manifest.
2. Run tests and the packaging script with the same base URL and PEM file.
3. Replace the CRX and XML files on the internal server.
4. Validate policy status at `chrome://policy` and `edge://policy`.
5. Validate the installed version at `chrome://extensions` and `edge://extensions`.
