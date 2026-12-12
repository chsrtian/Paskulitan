# Live Display: show the game on a bigger screen

[← Back to README](../README.md)

Paskulitan offers two ways to let your guests watch:

| | **Wi-Fi Live Display** | **Android screen mirroring** |
|---|---|---|
| What guests see | A dedicated **audience view**: timer, question, scores, results | An exact copy of the **host's phone screen** |
| Secrets (Henyo word, unopened bayong, answers) | **Hidden** | **Visible** if they are on the phone screen |
| Guests can control the game | No, read-only | No, but they see every host control |
| Needs | Same private Wi-Fi + a web browser | A phone and receiver that support casting |
| Built by | Paskulitan | Your phone maker and TV maker |

**Use Wi-Fi Live Display for most parties.** Use mirroring only when the receiving screen has no browser and the hidden information doesn't matter.

---

## Wi-Fi Live Display

The phone stays the **host controller**. Any device with a modern web browser on the same Wi-Fi becomes the **audience screen**.

<p align="center">
  <img src="screenshots/live-display-sheet.png" width="230" alt="The Live Display sheet on the phone" />
  &nbsp;&nbsp;
  <img src="screenshots/live-display-bayong.png" width="460" alt="The audience view in a browser during Pamasko o Bayong" />
</p>

### Step by step

1. **Join the same Wi-Fi.** Connect the host phone and the receiving device to the **same private Wi-Fi network** (home router, office network or the phone's own hotspot, see [below](#no-wi-fi-router)).
2. **Open Paskulitan** on the host phone.
3. **Open Live Display.** Tap the **TV icon** at the top of Home, or the small TV button on a game screen.
4. **Start sharing.** Tap **Start on Wi-Fi** (*Ibahagi sa Wi-Fi*). The sheet shows *Waiting for receiver*, plus:
   - a local address such as `http://192.168.x.x:port`
   - a **QR code**
   - a **6-digit PIN**
5. **Connect the receiver.** Either:
   - **scan the QR code** with a phone or tablet camera and open the link. It connects directly, without typing the PIN; or
   - **type the exact address** into the browser of a laptop, TV or tablet, enter the **PIN** and press **▶ Live**.
6. **Wait for "Connected."** The phone's Live Display button turns green and shows how many screens are watching (up to 6 at once).
7. **Play.** Start or continue any game. The audience screen follows automatically: countdowns, questions, revealed answers, scores, *SAYAW! / TIGIL!*, chairs left, raffle results and final winners. Use the browser's **fullscreen** button (top-right corner) for a clean TV picture.
8. **Stop sharing** with **Stop sharing** (*Itigil ang pagbabahagi*) when you're done. **New URL and PIN** starts over with fresh credentials, which disconnects everyone.

### Good to know

- **Sharing stops when Paskulitan leaves the screen.** If you switch apps, lock the phone or take a call, sharing ends. Start it again and reconnect (fresh address and PIN).
- **Visuals only.** Music and sound effects play **only on the host phone**. For a big room, connect the phone to a **Bluetooth speaker** or a sound system.
- **What stays hidden:** the Pinoy Henyo word (unless the host taps **Show secret word this turn**), the contents of unopened bayong bags, and Game Show answers not yet revealed. The audience page never receives game controls.
- **Pair once per session.** A receiver can connect only with the QR link or the correct PIN. After repeated wrong PINs, pairing is briefly locked.
- No internet is needed. Traffic stays on your local network.

### Devices that can be the audience screen

Wi-Fi Live Display needs only a **web browser** that can reach the phone over Wi-Fi. It has been tested with Microsoft Edge on a laptop. It can also work on:

- laptops and desktop computers (Chrome, Edge, Firefox)
- tablets and other smartphones
- **smart TVs with a built-in browser**, if the browser supports modern web pages
- **projectors**, through a connected laptop, TV box or other receiving device

Smart TV browsers vary a lot, and some are too old or restricted. **Compatibility with every smart TV or projector isn't guaranteed.** Test your setup before the party. If the TV's browser doesn't work, connect a laptop to the TV with HDMI and open the address there.

### No Wi-Fi router?

Many phones can create a **mobile hotspot**. Turn on the hotspot on one device and connect the other device to it, so both are on the same small private network. Paskulitan doesn't use mobile data for Live Display. Whether hotspot mode works depends on the phone.

---

## Android screen mirroring

In the Live Display sheet, **Android screen mirroring** (*Pag-mirror ng Android*) opens your phone's **Cast** / **Screen mirroring** / **Smart View** settings, depending on the brand. From there, connect to a compatible TV or adapter.

- Support depends **entirely on your phone and the receiving device**. Paskulitan can't guarantee it works with a particular TV.
- Mirroring shows **everything on the host screen**, including host controls, hidden Henyo words, Bayong gifts in host setup and answer keys. Avoid it for games with secrets, or keep secret screens away while mirroring.
- If the Cast settings don't open, find **Cast** or **Screen mirroring** in your phone's quick settings panel.

---

## Privacy and networking

- Wi-Fi Live Display uses **plain HTTP on your local network. It isn't encrypted.** Someone else on the same network could in principle see what the audience screen shows (game titles, player names, scores).
- Use a **trusted private network**: your home, office or your own hotspot. **Avoid public or café Wi-Fi.**
- The phone accepts connections only from local network addresses, doesn't send game controls to the browser, and stops serving when sharing ends or the app leaves the screen.
- Don't try to expose Live Display to the internet through port forwarding or tunnels. It isn't designed for that.

---

## Troubleshooting

| Problem | What to try |
|---|---|
| **"No local Wi-Fi address" / "Connect to Wi-Fi first"** | The phone isn't on Wi-Fi. Connect to Wi-Fi (or turn on the phone's hotspot) and tap **Start on Wi-Fi** again. |
| **The browser can't open the address** | Make sure both devices are on the **same** Wi-Fi network name, not a guest network on one and the main network on the other. Type the address exactly, including `http://` and the `:port` number. |
| **"Check PIN / connection"** | Retype the 6-digit PIN shown on the phone *now*. A new session has a new PIN. After several wrong tries, wait a minute and try again. |
| **The receiver keeps waiting / stops updating** | Check that Paskulitan is still open and on screen on the phone. If the phone went to the background, sharing stopped: start it again and reconnect. Reload the browser page. |
| **Router client isolation** | Some routers, hotel and public networks block devices from talking to each other ("AP isolation", "client isolation", "guest mode"). Use a different network, turn isolation off in the router settings (if it's your router), or use the phone's hotspot. |
| **The TV browser shows a blank or broken page** | The TV's browser may be too old. Try a laptop, tablet or TV box connected to the TV, or use screen mirroring for games without secrets. |
| **Connection lost** (*Naputol*) | Weak Wi-Fi or a device going to sleep. The receiver reconnects automatically while sharing is still on. Move closer to the router and keep the receiving device awake. |
| **"Check local network access"** | The phone refused to start the local server. Close and reopen Paskulitan, then try again. Restarting Wi-Fi can help. |
| **No sound on the TV** | Expected. Audio plays on the phone. Use a Bluetooth speaker connected to the phone. |
