# Foodapp | Public showcase

**Status on 21 December 2026: no verified public application URL.** This case study is available now. It does not expose the private application repository or provide production access.

## What you can inspect

| View | Available now |
| --- | --- |
| Browser | This case study. The application link will appear here after the public deployment and a signed-out smoke test are confirmed. |
| Code | [Reusable Flutter localization check](check-flutter-imports.mjs) and [its tests](check-flutter-imports.test.mjs). These are public companion tools, not a copy of the private app. |
| Engineering evidence | During maintenance, the PHP test job passed after aligning the runtime with the lockfile. The Flutter release pipeline and security checks were not fully green. No production-readiness claim follows from the PHP result. |

## A problem worth verifying

Foodapp combines a Flutter interface with a PHP API. A release build attempted to load the localization class from Flutter's retired synthetic package. The current [official Flutter migration guide](https://docs.flutter.dev/release/breaking-changes/flutter-generate-i10n-source) explains why generated code belongs in the application source. The public check below catches imports that still use the retired path.

```bash
node --test showcases/foodapp/check-flutter-imports.test.mjs
node showcases/foodapp/check-flutter-imports.mjs path/to/lib
```

The public companion passed all three Node tests on 21 December 2026. The check reports the file and line, returns a nonzero exit code when a legacy path remains, and never modifies files. It is not a Flutter build or a security scan.

## What unlocks the browser link

1. Confirm a reproducible build and a successful deployment from the intended release.
2. Open the public route signed out, on desktop and a mobile viewport. Verify that the entry page loads and offers a usable next action.
3. Publish the exact URL here and in the profile index with a date and a clear label for staging or production.

[Back to the public showcase index](../README.md) · [Project enquiries](https://www.kevinmarville.com/#devis)
