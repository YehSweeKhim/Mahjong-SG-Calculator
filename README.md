<div align="center">

<img src=".github/readme/banner.svg" width="100%" alt="">

# Singapore Mahjong Calculator: Tap Your Tiles, See What Everyone Pays

### Add up the points for your hand, see what each player pays, and learn new ways to win from the built-in guide.

<a href="https://mahjongsgcalculator.sweekhim.me/"><img src=".github/readme/open-the-app.svg" alt="Open the app" width="172"></a>

<table>
  <tr>
    <td><img src=".github/readme/demo.gif" alt="Animation: tiles are tapped into the hand, the payout card updates, switching to Self-draw gives 4 tai and $24.00, and See who pays shows each player's share" width="250"></td>
    <td><img src=".github/readme/guide.webp" alt="The Guide, with the Dragon Pong card open: tiles, how to get it, and links to related hands" width="250"></td>
    <td><img src=".github/readme/settings.webp" alt="Table settings: stakes, tai limit, and what each player pays at every tai" width="250"></td>
  </tr>
  <tr>
    <td align="center">Tap your tiles, see the payout</td>
    <td align="center">Every way to win, explained</td>
    <td align="center">Set your table's stakes</td>
  </tr>
</table>

[What it does](#what-it-does) · [How to use it](#how-to-use-it) · [Use it on your phone](#use-it-on-your-phone) · [FAQ](#faq) · [Run it yourself](#run-it-yourself) · [Feedback](#feedback)

</div>

## What it does

After a hand of Singapore Mahjong, the table has to count the winner's tai (the points a hand scores), apply the limit you agreed, add the instant payouts for gangs, animals and flowers, and work out how much each player pays. The calculator does this for you, and shows how it got the number. It keeps no running score: each hand stands alone.

- **Build hand:** tap your tiles, and the app finds the highest-scoring way to read them. It tells you when the tiles are not yet a win, and why.
- **Quick tai:** if your table has already agreed the tai, pick the number and the instant payouts instead.
- **Payout card:** shows what you collect, who pays what, and how the tai add up. Each tai line links to the Guide.
- **Guide:** 26 cards on ways to win (18 winning hands, 5 bonus tai and 3 instant payouts), plus a short How to play. English names come with their Chinese names. A card can load its example hand into the calculator.
- **Table settings:** six stakes presets from 10¢ / 20¢ to $2 / $4, or your own amounts, and a tai limit of 5, 6, 8, 10 or 13. House rules you can switch on or off: Shooter pay, Seven Pairs, Men Qing, a wind pair in Ping Hu, Exposed Gang paid by the discarder, and An Yao doubling.

## How to use it

1. Tap the stakes button in the top corner to open Table settings, and choose your stakes, tai limit and house rules. You only do this once, because they are remembered.
2. On Calculate, set your seat and the round's wind on the compass, then tap the tiles of your winning hand under Build hand.
3. Choose **By discard** or **Self-draw**, depending on how you won.
4. Read the red payout card for what you collect, and tap **See who pays** to see each player's share and how the tai add up.

For example, at 50¢ / $1 stakes with a 5 tai limit, two dragon Pongs, a self-draw and Men Qing make 4 tai. The card shows $24.00: each of the other three players pays you $8.00.

> [!TIP]
> Tap **Why?** beside any tai line to open the Guide card that explains it.

## Use it on your phone

Open the app in your phone's browser. Most phone browsers let you add it to your home screen from the share or menu button, so it opens like an app.

## FAQ

<details>
<summary>Which rules does it follow?</summary>

Singapore Mahjong only. Tables differ on a few rules, so Table settings has a switch for each one the app supports, and the Guide says what each switch changes.

</details>

<details>
<summary>Where are my settings saved?</summary>

The app has no server and no accounts. Your stakes and house rules are saved on your device only.

</details>

## Run it yourself

You need [Node.js](https://nodejs.org), to run the app on your computer. The version is in `.nvmrc`.

1. Install the packages:

   ```
   npm install
   ```

2. Start the app:

   ```
   npm run dev
   ```

3. Open the address it prints, usually `http://localhost:5173`.

It is built with React, TypeScript, Vite and Tailwind CSS. To run the tests, use `npm test`. [SPEC.md](SPEC.md) describes how the code is organised and where to change things.

## Feedback

Found a wrong payout or a rule that is unclear? [Open an issue](https://github.com/YehSweeKhim/Mahjong-SG-Calculator/issues).
