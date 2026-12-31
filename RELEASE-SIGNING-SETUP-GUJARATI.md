# Android permanent signing — Maru Ghar

The saved JKS signing keystore was decoded and checked with the matching saved
alias/password pair. The temporary verification copies were removed afterwards.
No signing secret was added to GitHub source or exposed in this document.

## Add the existing saved values to GitHub Actions

In the repository
`patelhiral1217-ops/Maru-Ghar`, open:

**Settings → Secrets and variables → Actions → New repository secret**

Create these three repository secrets, using the exact contents of the
corresponding existing files in ChatGPT Library:

| GitHub secret name | Existing saved file |
|---|---|
| `MARU_KEYSTORE_BASE64` | `MARU_KEYSTORE_BASE64.txt` |
| `MARU_KEYSTORE_PASSWORD` | `MARU_KEYSTORE_PASSWORD.txt` |
| `MARU_KEY_ALIAS` | `MARU_KEY_ALIAS.txt` |

Use the original files listed above as one matching set. Do not use a duplicate
file with `(1)` in its name unless its password and alias have been verified
against the same JKS file.

## Verify the permanent build

After saving the secrets, rerun **Build Maru Ghar Android APK** on the current
branch. The workflow should then:

1. Sign the APK with the saved permanent keystore.
2. Sign the AAB with the same key.
3. Verify both signatures and publish checksums.
4. Upload the artifacts as `maru-ghar-android-release`.

The workflow intentionally creates clearly labelled TEST-only artifacts when
these three secrets are absent. Do not use a TEST-only APK as a permanent
upgrade path or Play Store release.

**Security:** never paste the keystore, password or base64 contents into chat,
commit them to GitHub, or add them to a website asset.
