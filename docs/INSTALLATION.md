# Installing Paskulitan on Android

[← Back to README](../README.md)

This guide is for everyone, including people who have never installed an app outside the Play Store. It takes about five minutes.

**What you need**

- An Android phone or tablet running **Android 7.0 or newer** with a **64-bit (ARM64)** processor. Almost every Android phone sold in recent years qualifies, including entry-level models.
- About **150 MB of free storage**: about 52 MB for the download, plus room for the installed app and its data.
- The official Paskulitan download folder on [Google Drive](https://drive.google.com/drive/folders/18E4-ng_LJNSxDiZNTbxokYrXIq_4R9FG?usp=sharing), shared by the developer, Christian Roble.

**What you don't need:** Expo Go, a computer, a USB cable, a GitHub account or a Google Play account. Paskulitan is a regular Android app (an **APK** file) that you install directly on the phone.

> Paskulitan is currently distributed directly as an APK, not through Google Play or any other app store. That is why Android asks for your permission during installation.

---

## Step 1: Download Paskulitan

**Official download folder:** [Paskulitan on Google Drive](https://drive.google.com/drive/folders/18E4-ng_LJNSxDiZNTbxokYrXIq_4R9FG?usp=sharing)

1. On your phone, tap the link above (or the **Download Paskulitan v0.4.1** button in the [README](../README.md#download-the-apk)). It opens the developer's official Google Drive folder named **PASKULITAN**. No Google account or access request is needed.
2. In the folder, find the file **`Paskulitan-v0.4.1.apk`** (about 51.6 MiB).
3. Tap the **⋮** (three dots) next to the file and choose **Download**, or open the file and tap the **Download** arrow at the top.
4. Google Drive may say it **can't scan this file for viruses** because it is large. That's normal for files of this size. Tap **Download anyway** only if you opened the official folder linked above.
5. Wait for the download to finish. Wi-Fi is recommended because the file is about 52 MB.

If Drive opens a preview instead, look for the **Download** icon (an arrow pointing down) at the top of the screen.

> **Only download Paskulitan from the developer's official folder linked above.** Don't install copies sent through chat groups or other websites. They could be modified.

## Step 2: Find the downloaded APK

Use whichever is easiest:

- **From the notification:** swipe down from the top of the screen and tap the finished download.
- **Browser downloads:** in Chrome, tap **⋮ → Downloads**. Other browsers have a similar *Downloads* menu.
- **Files by Google:** open **Files** → **Browse** → **Downloads**.
- **Your phone's own file manager:** open **File Manager** (or **My Files**, or **Files**, depending on the brand) → **Downloads** (sometimes under *Internal storage → Download*).

Look for **`Paskulitan-v0.4.1.apk`** and tap it.

## Step 3: Allow the installation

Because the app doesn't come from the Play Store, Android asks for your permission the first time. Depending on your phone, the screen may say:

- **Install unknown apps**
- **Allow from this source**
- **Install apps from external sources**

What to do:

1. When Android says installing is blocked, tap **Settings** on that message.
2. Turn on **Allow from this source** for the app you are using to open the APK (for example **Chrome**, **Files** or **File Manager**).
3. Press **Back**. You return to the installer.

Grant this permission **only** to the app you used to open the Paskulitan file. You can turn it off again after installing: **Settings → Apps → Special app access → Install unknown apps** (the exact menu names differ by phone brand).

> **Don't** turn off Google Play Protect or other security features. If Play Protect or your phone shows a security warning, stop. Make sure the file came from the official Google Drive folder and that its checksum matches (see [Checking the file](#optional-checking-the-file)). If you aren't sure, ask the developer before going further.

## Step 4: Install

1. The installer asks *"Do you want to install this app?"* and shows the name **Paskulitan** with the parol icon.
2. Tap **Install**.
3. Wait a few seconds until you see **App installed**.
4. Tap **Open**, or find **Paskulitan** in your app drawer.

## Step 5: Start playing

1. Open **Paskulitan**. You see the parol splash screen, then the Home screen with *Maligayang Pasko!*
2. **Choose your language:** tap the **gear icon** (Settings) at the top right → **Wika / Language** → **Filipino**, **English** or **Bisaya**.
3. **Set the sound:** in Settings, turn **sound effects** and **menu music** on or off, pick a song and choose volume levels.
4. Go back to Home and **choose a game** from the list, or tap **Start the Raffle** (*Simulan ang Raffle*).
5. Read the short instructions, set the players and tap **Play!** (*Laro na!*)

For a big room, connect the phone to a **Bluetooth speaker** first. All game sounds and music play through the phone.

See the [User Guide](USER_GUIDE.md) for how each game works.

---

## Updating from an older version

If you already have Paskulitan (for example v0.2 or v0.3):

1. Download the new APK the same way.
2. Open it. Android asks whether you want to **update** the existing app.
3. Tap **Update**. **Don't uninstall first.** Uninstalling deletes your saved parties, guests, winners and settings.

Your saved data stays after an update. In testing, updating to v0.4.1 kept the existing language setting and unfinished game.

**Why updates sometimes fail:** Android installs an update only if it has the **same package name** (`com.paskulitan.app`) **and is signed with the same key** as the installed app. Versions 0.2 through 0.4.1 share the same **test signing key**, so updating between them works. A future official release may be signed with a new key. If that happens, Android shows *"App not installed"* or a *package conflict* message, and the new version has to be installed fresh. Release notes will say so when it applies.

---

## Troubleshooting

| Problem | What to try |
|---|---|
| **I can't find the APK** | Open your browser's **Downloads** list, or **Files → Downloads**. Search for "Paskulitan". If it's missing, the download may not have finished. Download it again on Wi-Fi. |
| **There's no "Install unknown apps" option** | Look under **Settings → Apps → ⋮ / Special access → Install unknown apps**, or **Settings → Security / Privacy**. On some phones the option appears only after you tap the APK. Try opening the APK from a different app (Files by Google instead of the browser). |
| **"App not installed"** | Usually an incomplete download, too little storage, or a signature conflict (see below). Delete the APK, free up space, download again and retry. |
| **"There was a problem parsing the package"** | The file is incomplete or damaged. Download it again from the official link. Check that the file is about 51.6 MiB (54,103,480 bytes). |
| **Not enough storage** | Free at least 150 MB. Delete old videos or unused apps, or clear the cache of large apps. |
| **"App isn't compatible with your phone"** | Paskulitan needs Android 7.0 or newer on a 64-bit (ARM64) device. Very old phones and 32-bit-only phones can't install it. Check **Settings → About phone → Android version**. |
| **"Package conflicts with an existing package" / signature conflict** | The installed copy was signed with a different key (for example a test build from someone else). Keep your existing app if you need its data. To switch, uninstall the old copy (this deletes its saved data), then install the official APK. |
| **Play Protect warns about the app** | Paskulitan isn't on the Play Store, so Play Protect may not recognize it. Don't disable Play Protect. Check the source and checksum. If they match, Play Protect may let you choose **Install anyway**. If anything doesn't match, delete the file. |
| **Music or sounds are too quiet** | Raise the **media volume** with the phone's volume buttons while a game is open. In **Settings**, raise the music and effects levels and check that **sound** isn't muted. For a party, use a Bluetooth speaker. |
| **Live Display won't connect** | The phone and the screen device must be on the **same Wi-Fi**. Some routers and public networks block devices from seeing each other. See [Live Display troubleshooting](LIVE_DISPLAY.md#troubleshooting). |

---

## Optional: checking the file

To make sure your download hasn't been altered, compare its SHA-256 checksum with the official one:

```
Paskulitan-v0.4.1.apk
SHA-256  a0b8dee1406b5b73f7da6789cc5f749e90c69b98eec99c08fbf5e52a6ce2f5c4
Size     54,103,480 bytes
```

On Android, a checksum app from the Play Store can compute this. On a Windows computer, run `certutil -hashfile Paskulitan-v0.4.1.apk SHA256` in Command Prompt. On macOS or Linux, run `shasum -a 256 Paskulitan-v0.4.1.apk`. The letters can be upper or lower case. Every character must match.

---

## Removing Paskulitan

Press and hold the Paskulitan icon → **Uninstall** (or **Settings → Apps → Paskulitan → Uninstall**). This permanently deletes all saved parties, guests, scores and imported music copies on that phone.
