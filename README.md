# Rihla: cheap flights website 

A complete travel search website with these pages:
- **Home:** search box, plus "Cheapest flights from Muscat" deals, how it works and FAQ
- **Results:** fares listed on your own site, sorted Best, Cheapest or Fastest. It has filters
  (stops, price, departure time, airline), a 7-day price strip and a fare detail popup.
- **Hotels:** hotel search that compares Booking.com, Agoda, Hotels.com, Kayak and Google
- **About and Privacy** pages, plus a footer

Until you add your price key, the site shows **sample prices** with a yellow label, so you can
preview the design. After you add the key, it shows real fares.

## Rename it or add your details

In `site/index.html`:
- Search for `Rihla` and replace it if you want a different name (header, footer, About page, titles).
- On the About page, replace "your email address" and "your number" with your contact details.

## Step 1: Get your free price key (Travelpayouts)

1. Sign up at **travelpayouts.com**.
2. Join the **Aviasales** program in your dashboard.
3. Copy your **API token** (Tools → API) and your **marker** (partner ID).
   With the marker, you earn a commission when people book.

## Step 2: Put the folder on GitHub

1. Create a free account at **github.com**, then create a new repository.
2. Choose **Add file → Upload files** and drag in everything in this folder, keeping the folders as they are.

## Step 3: Publish on Netlify (free)

1. Sign up at **netlify.com** with your GitHub account.
2. Choose **Add new site → Import an existing project**, then pick your repository.
3. Add these environment variables:

| Name | Value |
|---|---|
| `TP_TOKEN` | your API token (required) |
| `TP_MARKER` | your marker (to earn commission) |
| `TP_MARKET` | optional, for example `ae` for Gulf pricing |

4. Click **Deploy**. Your site goes live at `yourname.netlify.app`. To add your own domain, open **Domain settings**.

> Netlify "Drop" (drag-and-drop) doesn't run the price functions, so use the GitHub method.

## What's in the folder

| Path | Purpose |
|---|---|
| `site/index.html` | The whole website |
| `netlify/functions/flights.mjs` | Fares for a route and dates |
| `netlify/functions/calendar.mjs` | Cheapest price per day (the price strip) |
| `netlify/functions/deals.mjs` | Cheapest destinations from an airport (home page) |
| `netlify/lib/shared.mjs` | Shared helpers: airline names, booking links, currencies |

## Good to know

- **People book on the seller's site.** "Continue to book" opens the airline or agent with that fare.
  To sell tickets on your own site, you'd need a booking service such as Duffel and the travel-agency
  licences that apply in Oman.
- **Prices are recent, not live.** They come from fares other travellers found recently (usually within the
  last 48 hours). The seller shows the final price.
- **Hotels** compare the big hotel sites rather than listing individual hotels, because live hotel prices
  need a separate hotel data partner.
- **Prices show in Omani rial (OMR)** by default, rounded to the nearest rial. Visitors can switch to USD, EUR, GBP or AED.
  OMR prices are converted from US dollars at the fixed peg rate (1 OMR = 2.6008 USD).
- Your price key stays on the server, so visitors never see it.
